"use client";

import { Gift, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { InviteFriends } from "@/components/invite-friends";

/** Pill for the course banner; opens the student's invitation link in a dialog. */
export function InviteButton({ className, ...invitation }: { className?: string; url: string; balance: string | null; invited: number }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className={`inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 text-sm font-semibold text-navy shadow-[var(--shadow-card)] transition-colors hover:bg-sky ${className ?? ""}`}>
        <Gift className="size-4 text-blue" aria-hidden="true" />
        Samen €5 korting
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(42rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 shadow-lg sm:p-8">
          <Dialog.Title className="mb-3 pr-10 text-xl font-bold text-navy">Nodig een vriend uit</Dialog.Title>
          <InviteFriends {...invitation} />
          <Dialog.Close aria-label="Sluiten" className="absolute right-4 top-4 grid size-10 place-items-center rounded-full text-navy hover:bg-canvas">
            <X className="size-5" aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
