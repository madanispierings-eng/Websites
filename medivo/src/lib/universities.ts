import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createClient, getViewer } from "@/lib/supabase/server";

/**
 * The universities on the platform. A student picks one and then sees only that environment.
 * Which ones somebody may see is decided by the database (universities.status): a hidden one is readable for admins only.
 * The texts and photographs are kept here; this file is never sent to the browser.
 */
export type University = {
  /** Short key, used in the address and the cookie. */
  key: string;
  /** Slug in the database. */
  slug: string;
  name: string;
  /** Short name for the menu: "Rotterdam", "UvA". */
  label: string;
  /** In running text: "Geneeskunde Rotterdam". */
  place: string;
  /** With its article, as in "niet verbonden aan … of het LUMC". */
  hospital: string;
  /** The course overview of this environment. Leiden keeps the address it has in the search engines. */
  path: string;
  /** The medical centre or faculty itself; null until there is a photograph we may use. */
  image: { src: string; alt: string; credit?: { what: string; author: string; url: string; license?: string } } | null;
};

const universities: University[] = [
  {
    key: "leiden", slug: "universiteit-leiden", name: "Universiteit Leiden", label: "Leiden", place: "Leiden", hospital: "het LUMC", path: "/vakken",
    image: { src: "/images/lumc-poortgebouw.webp", alt: "Het Poortgebouw van het LUMC in Leiden" },
  },
  {
    key: "rotterdam", slug: "erasmus-universiteit-rotterdam", name: "Erasmus Universiteit Rotterdam", label: "Rotterdam", place: "Rotterdam", hospital: "het Erasmus MC", path: "/geneeskunde/rotterdam",
    image: {
      src: "/images/erasmus-mc.webp", alt: "Het Erasmus MC in Rotterdam met de witte toren van de faculteit",
      credit: { what: "Erasmus MC in Rotterdam", author: "Sten", url: "https://commons.wikimedia.org/w/index.php?curid=123601351", license: "CC BY-SA 4.0, Wikimedia Commons, bijgesneden" },
    },
  },
  {
    key: "uva", slug: "universiteit-van-amsterdam", name: "Universiteit van Amsterdam", label: "UvA", place: "UvA", hospital: "het Amsterdam UMC", path: "/geneeskunde/uva",
    image: {
      src: "/images/uva-roeterseiland.webp", alt: "De Roeterseilandcampus van de Universiteit van Amsterdam",
      credit: { what: "Roeterseilandcampus van de UvA", author: "Fons Heijnsbroek", url: "https://unsplash.com/photos/a-building-next-to-a-body-of-water-8LFngUN4_Sw" },
    },
  },
  {
    key: "groningen", slug: "rijksuniversiteit-groningen", name: "Rijksuniversiteit Groningen", label: "Groningen", place: "Groningen", hospital: "het UMCG", path: "/geneeskunde/groningen",
    image: {
      src: "/images/groningen-academiegebouw.webp", alt: "Het Academiegebouw van de Rijksuniversiteit Groningen",
      credit: { what: "Academiegebouw in Groningen", author: "Ferdi Tuinman", url: "https://unsplash.com/photos/academy-building-of-university-of-groningen-G_Txo_QnHso" },
    },
  },
  {
    key: "utrecht", slug: "universiteit-utrecht", name: "Universiteit Utrecht", label: "Utrecht", place: "Utrecht", hospital: "het UMC Utrecht", path: "/geneeskunde/utrecht",
    image: {
      src: "/images/utrecht-academiegebouw.webp", alt: "Het Academiegebouw van de Universiteit Utrecht",
      credit: { what: "Academiegebouw in Utrecht", author: "Aiva Aiva", url: "https://unsplash.com/photos/a-large-building-with-many-windows-and-people-walking-around-Zk1vQuNnDIk" },
    },
  },
  {
    key: "nijmegen", slug: "radboud-universiteit", name: "Radboud Universiteit", label: "Nijmegen", place: "Nijmegen", hospital: "het Radboudumc", path: "/geneeskunde/nijmegen",
    image: {
      src: "/images/nijmegen-erasmusgebouw.webp", alt: "Het Erasmusgebouw op de campus van de Radboud Universiteit in Nijmegen",
      credit: { what: "Erasmusgebouw van de Radboud Universiteit", author: "Roger Veringmeier", url: "https://commons.wikimedia.org/w/index.php?curid=69773004", license: "CC BY-SA 4.0, Wikimedia Commons, bijgesneden en iets lichter gemaakt" },
    },
  },
  {
    key: "maastricht", slug: "universiteit-maastricht", name: "Universiteit Maastricht", label: "Maastricht", place: "Maastricht", hospital: "het Maastricht UMC+", path: "/geneeskunde/maastricht",
    image: null,
  },
];
export const leiden = universities[0];

export function universityBySlug(slug: string): University {
  return universities.find((u) => u.slug === slug) ?? leiden;
}

export type VisibleUniversity = University & { id: string | null; hidden: boolean };

/** The universities this visitor may see; an archived one is on hold and shown to nobody. */
export const getUniversities = cache(async (): Promise<VisibleUniversity[]> => {
  const fallback = [{ ...leiden, id: null, hidden: false }];
  const supabase = await createClient();
  if (!supabase) return fallback;
  const { data } = await supabase.from("universities").select("id, slug, status").neq("status", "archived");
  const found = universities.flatMap((u) => {
    const row = data?.find((r) => r.slug === u.slug);
    return row ? [{ ...u, id: row.id as string, hidden: row.status !== "published" }] : [];
  });
  return found.length ? found : fallback;
});

export const universityCookie = "universiteit";

/**
 * The environment this visitor is in. `current` is null as long as there is something to choose and nothing was chosen;
 * with one visible university there is no choice and the site works as it always did.
 */
export const getEnvironment = cache(async () => {
  const all = await getUniversities();
  if (all.length === 1) return { all, current: all[0], choice: false };
  const chosen = (await cookies()).get(universityCookie)?.value;
  let current = all.find((u) => u.key === chosen) ?? null;
  if (!current) {
    // Same choice on another device: it is kept with the account too.
    const viewer = await getViewer(), supabase = await createClient();
    if (viewer && supabase) {
      const { data } = await supabase.from("profiles").select("university_id").eq("id", viewer.user.id).maybeSingle();
      current = all.find((u) => u.id && u.id === data?.university_id) ?? null;
    }
  }
  return { all, current, choice: true };
});

/** Texts are written for Leiden; this names the right university, or none when nothing was chosen yet. */
export function localize(text: string, u: University | null) {
  if (u?.key === leiden.key) return text;
  if (!u)
    return text
      .replaceAll(" aan de Universiteit Leiden", "")
      .replaceAll("de Universiteit Leiden of het LUMC", "een universiteit of universitair medisch centrum")
      .replaceAll("de universiteit of het LUMC", "de universiteit of het ziekenhuis");
  return text.replaceAll("Universiteit Leiden", u.name).replaceAll("het LUMC", u.hospital);
}
