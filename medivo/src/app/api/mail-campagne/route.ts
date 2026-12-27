import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { campaigns } from "@/lib/email/campaigns";
import { site } from "@/lib/site";

// Sends a one-off mail (see lib/email/campaigns.ts) to every account with a confirmed e-mail address.
// Started with a one-time token whose hash is stored in public.email_campaigns (service role only).
// { test: true } sends one copy immediately, to `testTo` or else the site's own mailbox. Each account gets at most one
// mail per campaign, so calling it twice is safe.
export const maxDuration = 60;

const DEMO_USER = "79340068-923d-4ded-95cf-42afd5389605";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sha256 = (s: string) => createHash("sha256").update(s).digest();

export async function POST(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!url || !key || !resendKey) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const body = (await request.json().catch(() => null)) as { campaign?: string; token?: string; test?: boolean; testTo?: string } | null;
  const campaign = body?.campaign ? campaigns[body.campaign] : undefined;
  if (!body?.campaign || !campaign || typeof body.token !== "string") return NextResponse.json({ error: "bad request" }, { status: 400 });

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: row } = await db.from("email_campaigns").select("slug, token_hash, scheduled_at").eq("slug", body.campaign).maybeSingle();
  const expected = row ? Buffer.from(row.token_hash as string, "hex") : null;
  const given = sha256(body.token);
  if (!row || !expected || expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const send = async (to: string, name: string | null, scheduledAt: string | null) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `${site.name} <groeten@mijnmedivo.nl>`,
        to: [to],
        reply_to: site.email,
        subject: campaign.subject,
        text: campaign.text(name),
        html: campaign.html(name),
        ...(scheduledAt ? { scheduled_at: scheduledAt } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    });
    const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    return res.ok ? { ok: true as const, id: json.id ?? null } : { ok: false as const, error: `${res.status} ${json.message ?? ""}`.trim() };
  };

  if (body.test) {
    const { data: admin } = await db.from("profiles").select("full_name").eq("role", "admin").limit(1).maybeSingle();
    const to = typeof body.testTo === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.testTo) ? body.testTo : site.email;
    const r = await send(to, ((admin?.full_name as string | null) ?? "").trim().split(/\s+/)[0] || null, null);
    return NextResponse.json({ test: true, ...r });
  }

  const { data: users, error } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const [{ data: profiles }, { data: done }] = await Promise.all([
    db.from("profiles").select("id, full_name"),
    db.from("email_campaign_sends").select("user_id").eq("campaign", body.campaign),
  ]);
  const names = new Map((profiles ?? []).map((p) => [p.id as string, ((p.full_name as string | null) ?? "").trim().split(/\s+/)[0] || null]));
  const sent = new Set((done ?? []).map((d) => d.user_id as string));
  const recipients = users.users.filter((u) => u.email && u.email_confirmed_at && u.id !== DEMO_USER && !sent.has(u.id));

  await db.from("email_campaigns").update({ started_at: new Date().toISOString() }).eq("slug", body.campaign);
  let ok = 0;
  const failed: string[] = [];
  for (const u of recipients) {
    const r = await send(u.email!, names.get(u.id) ?? null, (row.scheduled_at as string | null) ?? null);
    if (r.ok) {
      ok++;
      await db.from("email_campaign_sends").insert({ campaign: body.campaign, user_id: u.id, resend_id: r.id });
    } else failed.push(r.error);
    await sleep(600); // Resend allows about 2 requests per second.
  }
  return NextResponse.json({ recipients: recipients.length, ok, failed: failed.length, errors: failed.slice(0, 3), skipped: sent.size, scheduledAt: row.scheduled_at });
}
