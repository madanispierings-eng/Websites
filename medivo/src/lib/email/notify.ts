import "server-only";
import { site } from "@/lib/site";

type ContactNotice = { name: string; email: string; subject: string; message: string; signedIn: boolean };

/**
 * Sends a copy of a new contact message to the site's mailbox through Resend (RESEND_API_KEY).
 * Replying to the mail goes straight to the student. Never throws: the message is already stored
 * and shown under /admin/berichten, so a failed notice must not fail the form.
 */
export async function notifyContactMessage(m: ContactNotice): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.mijnmedivo.nl";
  const text = [
    `Nieuw bericht via het contactformulier${m.signedIn ? " (ingelogd account)" : ""}.`,
    "",
    `Naam: ${m.name}`,
    `E-mail: ${m.email}`,
    `Onderwerp: ${m.subject}`,
    "",
    m.message,
    "",
    "—",
    `Beantwoord deze mail om de student direct te mailen. Alle berichten: ${siteUrl}/admin/berichten`,
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // A separate sender address: mail "from" the mailbox to itself, sent by another server, looks spoofed to iCloud.
        from: `${site.name} contactformulier <meldingen@mijnmedivo.nl>`,
        to: [site.email],
        reply_to: m.email,
        subject: `Contact: ${m.subject}`.slice(0, 200),
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("contact notice failed", res.status, await res.text().catch(() => ""));
  } catch (err) {
    console.error("contact notice failed", err);
  }
}

/** Sends a short notice to the site's own mailbox (new account, new purchase). Never throws. */
export async function notifyOwner(subject: string, lines: string[]): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.mijnmedivo.nl";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `${site.name} meldingen <meldingen@mijnmedivo.nl>`,
        to: [site.email],
        subject: subject.slice(0, 200),
        text: [...lines, "", "—", `Overzicht: ${siteUrl}/admin`].join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("owner notice failed", res.status, await res.text().catch(() => ""));
  } catch (err) {
    console.error("owner notice failed", err);
  }
}
