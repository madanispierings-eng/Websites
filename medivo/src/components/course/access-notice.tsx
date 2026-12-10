import Image from "next/image";
import Link from "next/link";
import { getCourseOverview, getCoursePreview } from "@/lib/data/learning";
import { buyHref as buyLink, coursePrice } from "@/lib/site";
import { cn } from "@/lib/utils";
import { courseCards, isForSale, sectionPitch } from "./course-sections";

/**
 * Shown when a part of a course exists but the viewer has not bought the course (or is signed out).
 * It tells what this part contains, shows everything this particular course offers, and the price.
 */
export async function AccessNotice({
  course,
  signedIn,
  next,
}: {
  course: { id: string; title: string; slug: string };
  signedIn: boolean;
  next: string;
}) {
  const [overview, preview] = await Promise.all([getCourseOverview(course.id), getCoursePreview(course.id)]);
  const cards = courseCards(overview);
  const sectionKey = next.split("/").filter(Boolean).pop() ?? "samenvatting";
  const current = cards.find((c) => c.key === sectionKey);
  const price = coursePrice(course.slug);
  const buyHref = buyLink(course.slug, signedIn);

  return (
    <section
      aria-labelledby="koop-titel"
      className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-card)] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]"
    >
      <div className="p-6 pb-0 sm:p-8 sm:pb-0 lg:col-start-1 lg:row-start-1 lg:p-10 lg:pb-0">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-ink">Onderdeel van {course.title}</p>
        <h2 id="koop-titel" className="mt-2 text-2xl font-bold tracking-[-0.02em] text-navy sm:text-[1.75rem]">
          {current?.title ?? "Dit onderdeel"} is beschikbaar na aankoop van het vak
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-ink">{sectionPitch(sectionKey)}</p>
      </div>

      <div className="order-last p-6 pt-8 sm:p-8 lg:order-none lg:col-start-1 lg:row-start-2 lg:p-10 lg:pt-8">
        <h3 className="text-sm font-semibold text-navy">Alles wat je krijgt bij {course.title}</h3>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {cards.map((c) => (
            <li key={c.key}>
              <Link
                href={`/vakken/${course.slug}/${c.key}`}
                aria-current={c.key === sectionKey ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-2.5 pr-3 transition-colors",
                  c.key === sectionKey ? "border-accent-blue/50 bg-sky/50" : "border-line hover:bg-canvas",
                )}
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-sky">
                  <Image src={c.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.95rem] font-semibold leading-snug text-navy">{c.title}</span>
                  <span className="block text-xs text-muted-ink">{c.n > 0 ? c.countLabel(c.n) : "Wordt aangevuld"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <aside className="mx-6 mt-6 flex flex-col rounded-xl border border-line bg-canvas p-6 sm:mx-8 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:m-0 lg:rounded-none lg:border-0 lg:border-l lg:p-10">
        <p className="text-sm font-medium text-muted-ink">{course.title}</p>
        {price.original ? (
          <p className="mt-3 inline-flex w-fit rounded-full bg-navy px-2.5 py-0.5 text-xs font-semibold text-white">Lanceerkorting {price.percent}%{price.untilLabel ? ` t/m ${price.untilLabel}` : ""}</p>
        ) : null}
        <p className="mt-2 flex items-baseline gap-2 text-navy">
          <span className="text-4xl font-bold tracking-[-0.02em]">{price.price}</span>
          {price.original ? <span className="text-base text-muted-ink line-through">{price.original}</span> : null}
        </p>
        <p className="mt-1 text-sm text-muted-ink">Eenmalig, toegang tot alle onderdelen van dit vak.</p>
        {isForSale(overview, course.slug) ? (
          <Link
            href={buyHref}
            className="mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-navy px-6 font-semibold text-white transition-colors hover:bg-navy/90"
          >
            Koop {course.title}
          </Link>
        ) : (
          <p className="mt-6 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-navy">Binnenkort te koop</p>
        )}
        {preview ? (
          <Link
            href={`/vakken/${course.slug}/gratis-kijkje`}
            className="mt-3 inline-flex h-12 items-center justify-center rounded-lg border border-line bg-white px-6 font-semibold text-navy transition-colors hover:bg-sky/50"
          >
            Neem een gratis kijkje
          </Link>
        ) : null}
        {!signedIn ? (
          <p className="mt-auto pt-6 text-sm text-muted-ink">
            Heb je dit vak al gekocht?{" "}
            <Link href={`/inloggen?volgende=${encodeURIComponent(next)}`} className="font-semibold text-blue hover:underline">
              Inloggen
            </Link>
          </p>
        ) : null}
      </aside>
    </section>
  );
}
