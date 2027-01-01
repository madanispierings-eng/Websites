"use client";

import { usePathname } from "next/navigation";
import { Check, ChevronDown, GraduationCap } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { UniversityForm, useChooseUniversity } from "@/components/university-form";
import { activeUniversity, type Environment } from "@/lib/environment";
import { cn } from "@/lib/utils";

/** Header menu to move to the environment of another university. */
export function UniversitySwitcher({ env, className }: { env: Environment; className?: string }) {
  const choose = useChooseUniversity();
  const active = activeUniversity(env, usePathname());
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={cn("h-10 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-navy transition-colors hover:bg-sky data-[state=open]:bg-sky", className)}
        aria-label={active ? `Universiteit: ${active.name}. Wijzigen` : "Kies je universiteit"}
      >
        <GraduationCap className="size-[1.1rem] text-blue" aria-hidden="true" />
        {active?.label ?? "Kies je universiteit"}
        <ChevronDown className="size-4 text-navy/50" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-80 rounded-xl border border-line bg-white p-1.5 shadow-[var(--shadow-lift)]">
          <DropdownMenu.Label className="px-3 pb-1.5 pt-2 text-xs font-medium text-muted-ink">Universiteit</DropdownMenu.Label>
          {env.list.map((u) => (
            <DropdownMenu.Item
              key={u.key}
              onSelect={() => {
                const data = new FormData();
                data.set("universiteit", u.key);
                void choose(data);
              }}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-navy outline-none data-[highlighted]:bg-sky"
            >
              <span className="flex-1">{u.name}</span>
              {u.key === active?.key ? <Check className="size-4 text-blue" aria-label="Gekozen" /> : null}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** The same choice as a plain list, for the mobile menu. */
export function UniversityList({ env, onChoose }: { env: Environment; onChoose: () => void }) {
  const active = activeUniversity(env, usePathname());
  return (
    <UniversityForm onSubmit={onChoose} className="border-t border-line p-3">
      <p className="px-3 pb-1 pt-2 text-xs font-medium text-muted-ink">Universiteit</p>
      {env.list.map((u) => (
        <button key={u.key} name="universiteit" value={u.key} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-base font-medium text-navy hover:bg-sky">
          <span className="flex-1">{u.name}</span>
          {u.key === active?.key ? <Check className="size-4 text-blue" aria-label="Gekozen" /> : null}
        </button>
      ))}
    </UniversityForm>
  );
}
