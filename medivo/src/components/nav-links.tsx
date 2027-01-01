"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { UniversityList } from "@/components/university-switcher";
import { activeUniversity, type Environment } from "@/lib/environment";
import { selectionPath, site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The main menu: "Home" and "Vakken" stay within your university (the logo leads to the main screen), followed by the selection (Leiden only) for those who may see it. */
function menu(selection: boolean, env: Environment | null, pathname: string) {
  const active = env ? activeUniversity(env, pathname) : null;
  const showSelection = selection && (!active || active.key === "leiden");
  return site.nav.flatMap((item) => {
    if (item.href === "/" && active) return [{ ...item, href: `/universiteit/${active.key}` }];
    if (item.href !== "/vakken") return [item];
    const courses = { ...item, href: active?.path ?? item.href, inCourse: pathname.startsWith("/vakken/") };
    return showSelection ? [courses, { href: selectionPath, label: "Selectie" }] : [courses];
  });
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ className, selection, env }: { className?: string; selection: boolean; env: Environment | null }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Hoofdmenu" className={className}>
      <ul className="flex items-center gap-1">
        {menu(selection, env, pathname).map((item) => {
          const active = isActive(pathname, item.href) || ("inCourse" in item && item.inCourse);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-md px-3 py-2 text-[0.9rem] font-medium text-navy/80 transition-colors hover:bg-sky hover:text-navy",
                  active && "bg-sky text-navy",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function MobileNav({ signedIn, isAdmin, selection, env }: { signedIn: boolean; isAdmin: boolean; selection: boolean; env: Environment | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className={cn("text-navy", selection ? "min-[1200px]:hidden" : "lg:hidden")} aria-label="Menu openen">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(22rem,88vw)] gap-0 p-0">
        <SheetHeader className="border-b border-line p-5">
          <SheetTitle className="flex items-center text-navy">
            <Image src="/mijnmedivo-logo.png" alt="MijnMedivo" width={1121} height={192} className="h-7 w-auto" />
          </SheetTitle>
          <SheetDescription className="sr-only">Navigatie</SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobiel menu" className="flex flex-col p-3">
          {menu(selection, env, pathname).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-3 text-base font-medium text-navy",
                isActive(pathname, item.href) && "bg-sky",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {env ? <UniversityList env={env} onChoose={() => setOpen(false)} /> : null}
        <div className="mt-auto grid gap-2 border-t border-line p-5">
          {signedIn ? (
            <Button asChild className="h-11" onClick={() => setOpen(false)}>
              <Link href={isAdmin ? "/admin" : "/dashboard"}>{isAdmin ? "Beheer" : "Mijn dashboard"}</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="outline" className="h-11" onClick={() => setOpen(false)}>
                <Link href="/inloggen">Inloggen</Link>
              </Button>
              <Button asChild className="h-11" onClick={() => setOpen(false)}>
                <Link href="/registreren">Registreren</Link>
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
