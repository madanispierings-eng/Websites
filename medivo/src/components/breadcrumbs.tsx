import Link from "next/link";
import { ChevronRight, House } from "lucide-react";
import { siteUrl } from "@/lib/env";
import { BackButton } from "./back-button";

export function Breadcrumbs({ items, back = false }: { items: { href?: string; label: string }[]; back?: boolean }) {
  const fallback = [...items].reverse().find((i) => i.href)?.href ?? "/";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ href: "/", label: "Home" }, ...items].map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.label, ...(i.href ? { item: `${siteUrl}${i.href}` } : {}) })),
  };
  return (
    <nav aria-label="Kruimelpad" className="flex items-center gap-3 text-xs text-muted-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {back ? <BackButton fallback={fallback} /> : null}
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="inline-flex rounded hover:text-navy" aria-label="Home">
            <House className="size-3.5" aria-hidden="true" />
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <ChevronRight className="size-3" aria-hidden="true" />
            {item.href && i < items.length - 1 ? (
              <Link href={item.href} className="hover:text-navy hover:underline">{item.label}</Link>
            ) : (
              <span aria-current="page" className="font-medium text-navy">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
