import "server-only";
import { site } from "@/lib/site";

/** The content of a one-off mail to account holders. `name` is the first name, or null when unknown. */
export type Campaign = { subject: string; text: (name: string | null) => string; html: (name: string | null) => string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.mijnmedivo.nl";

function letter(paragraphs: string[], name: string | null): { text: string; html: string } {
  const greeting = name ? `Hoi ${name},` : "Hoi,";
  const footer = `Je krijgt deze mail omdat je een account hebt op ${site.name}. Liever geen mails meer van ons? Antwoord dan even op deze mail.`;
  const text = [greeting, "", ...paragraphs.flatMap((p) => [p, ""]), "Groeten,", `Het team van ${site.name}`, siteUrl.replace(/^https?:\/\//, ""), "", footer].join("\n");
  const p = (s: string) => `<p style="margin:0 0 16px">${esc(s)}</p>`;
  const html = `<!doctype html><html lang="nl"><body style="margin:0;background:#f5f7fb;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#0f2747">
<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;font-size:16px;line-height:1.6">
<p style="margin:0 0 24px;font-size:20px;font-weight:700;color:#0f2747">${esc(site.name)}</p>
${p(greeting)}${paragraphs.map(p).join("")}
<p style="margin:24px 0 0">Groeten,<br>Het team van ${esc(site.name)}<br><a href="${siteUrl}" style="color:#1d5fbf">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a></p>
</div>
<p style="max-width:520px;margin:16px auto 0;font-size:12px;line-height:1.5;color:#6b7a90;text-align:center">${esc(footer)}</p>
</body></html>`;
  return { text, html };
}

const newYear = [
  "Het jaar zit erop. Bedankt dat je dit jaar met MijnMedivo hebt gestudeerd, of in ieder geval een kijkje bent komen nemen.",
  "We wensen je een fijne jaarwisseling en een gezond, gelukkig en succesvol 2027. Veel succes met je tentamens, en geniet ook van de vrije dagen.",
];

export const campaigns: Record<string, Campaign> = {
  "jaarwisseling-2027": {
    subject: "Fijne jaarwisseling en een gelukkig 2027!",
    text: (name) => letter(newYear, name).text,
    html: (name) => letter(newYear, name).html,
  },
};
