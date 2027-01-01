"use client";

import { useRouter } from "next/navigation";
import { chooseUniversity } from "@/app/universiteit-actions";

/** Remembers the choice and opens that university. An ordinary navigation, so the page starts at the top (a redirect from the action keeps the old scroll position). */
export function useChooseUniversity() {
  const router = useRouter();
  return async (data: FormData) => router.push(await chooseUniversity(data));
}

export function UniversityForm({ children, ...props }: Omit<React.ComponentProps<"form">, "action">) {
  return <form action={useChooseUniversity()} {...props}>{children}</form>;
}
