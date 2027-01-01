import Link from "next/link";
import { Logo } from "@/components/logo";
import { getViewer } from "@/lib/supabase/server";
import { getEnvironment, localize } from "@/lib/universities";
import { SocialIcon } from "@/components/social-icon";
import { company, container, photoCredits, selectionOpen, selectionPath, site } from "@/lib/site";
import { cn } from "@/lib/utils";

const columns = [
  {
    title: "Platform",
    links: [
      { href: "/vakken", label: "Alle vakken" },
      { href: selectionPath, label: "Decentrale selectie Leiden oefenen" },
      { href: "/dashboard", label: "Mijn dashboard" },
      { href: "/registreren", label: "Account aanmaken", guestOnly: true },
    ],
  },
  {
    title: "MijnMedivo",
    links: [
      { href: "/over-ons", label: "Over ons" },
      { href: "/veelgestelde-vragen", label: "Veelgestelde vragen" },
      { href: "/contact", label: "Contact" },
      { href: "/voorwaarden", label: "Algemene voorwaarden" },
      { href: "/privacy", label: "Privacyverklaring" },
      { href: "/disclaimer", label: "Disclaimer" },
    ],
  },
];

export async function SiteFooter() {
  const [viewer, { all, current }] = await Promise.all([getViewer(), getEnvironment()]);
  const credits = [...photoCredits, ...all.flatMap((u) => (u.image?.credit ? [{ file: u.image.src, ...u.image.credit }] : []))];
  const signedIn = Boolean(viewer), showSelection = (selectionOpen || viewer?.role === "admin") && (!current || current.key === "leiden");
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className={cn(container, "grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]")}>
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-ink">{localize(site.description, current)}</p>
          <ul className="mt-5 flex gap-2.5" aria-label="MijnMedivo op sociale media">
            {site.socials.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="flex size-10 items-center justify-center rounded-full border border-line text-muted-ink transition-colors hover:border-navy/30 hover:text-navy"
                >
                  <SocialIcon network={s.network} className="size-[1.1rem]" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-semibold text-navy">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.filter((l) => !(signedIn && "guestOnly" in l && l.guestOnly) && (showSelection || l.href !== selectionPath)).map((l) => (
                <li key={l.href}>
                  <Link href={l.href === "/vakken" ? (current?.path ?? l.href) : l.href} className="text-sm text-muted-ink hover:text-navy">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className={cn(container, "space-y-2 py-6 text-xs leading-relaxed text-muted-ink")}>
          <p>{localize(site.disclaimer, current)}</p>
          <details className="group">
            <summary className="w-fit cursor-pointer list-none underline-offset-2 hover:text-navy hover:underline [&::-webkit-details-marker]:hidden">
              Bronnen van de foto&apos;s
            </summary>
            <p className="mt-2">
              Foto&apos;s via Unsplash en Wikimedia Commons:{" "}
              {credits.map((c, i) => (
                <span key={c.file}>
                  <a href={c.url} className="underline-offset-2 hover:underline" rel="noopener noreferrer" target="_blank">
                    {lowerFirst(c.what)} door {c.author}
                    {"license" in c && c.license ? ` (${c.license})` : ""}
                  </a>
                  {i < credits.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
          </details>
          <p>
            © {new Date().getFullYear()} {company.name} · KvK {company.kvk} ·{" "}
            <a href={`mailto:${site.email}`} className="underline-offset-2 hover:underline">{site.email}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** "Medicatie" becomes "medicatie" mid-sentence, but abbreviations such as "MRI-beelden" stay as they are. */
function lowerFirst(text: string) {
  return /^[A-Z][A-Z]/.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1);
}
