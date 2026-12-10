"use client";

import { useState } from "react";
import { useFormAction } from "@/components/forms/use-form-action";
import { Field, FormMessage, SubmitButton } from "@/components/forms/fields";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { MyReview } from "@/lib/data/reviews";
import { saveReview, type ReviewState } from "@/app/vakken/[slug]/review-actions";
import { cn } from "@/lib/utils";

/** An optional review of a bought course: a grade, a few words and whether we may show it on the site. */
export function CourseReview({ courseId, courseSlug, courseTitle, review }: { courseId: string; courseSlug: string; courseTitle: string; review: MyReview | null }) {
  const [state, onSubmit, pending] = useFormAction<ReviewState>(saveReview, {});
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState<number | null>(review?.rating ?? null);
  const saved = Boolean(review) || Boolean(state.success);

  return (
    <section aria-labelledby="review-titel" className="rounded-xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
      <h2 id="review-titel" className="text-lg font-semibold text-navy">Jouw review</h2>
      {!open ? (
        <>
          <p className="mt-0.5 text-sm text-muted-ink">
            {saved
              ? `Bedankt! Je gaf ${courseTitle} een ${rating}.`
              : `Wat vind je van MijnMedivo voor ${courseTitle}? Je review helpt ons en andere studenten.`}
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-4 rounded-md border border-line px-3.5 py-2 text-sm font-medium text-navy transition-colors hover:bg-canvas"
          >
            {saved ? "Review aanpassen" : "Schrijf een review"}
          </button>
        </>
      ) : state.success ? (
        <div className="mt-4 grid gap-3">
          <FormMessage success={state.success} />
          <button type="button" onClick={() => setOpen(false)} className="justify-self-start text-sm font-medium text-blue hover:underline">Sluiten</button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-4 grid gap-5" noValidate>
          <FormMessage error={state.error} />
          <input type="hidden" name="courseId" value={courseId} />
          <input type="hidden" name="courseSlug" value={courseSlug} />
          <input type="hidden" name="courseTitle" value={courseTitle} />
          <fieldset className="grid gap-2">
            <legend className="text-sm font-medium text-navy">Welk cijfer geef je?</legend>
            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <label
                  key={n}
                  className={cn(
                    "grid h-10 cursor-pointer place-items-center rounded-md border text-sm font-semibold tabular-nums transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-blue",
                    rating === n ? "border-navy bg-navy text-white" : "border-line text-navy hover:bg-canvas",
                  )}
                >
                  <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
                  {n}
                </label>
              ))}
            </div>
            {state.fieldErrors?.rating ? <p className="text-sm text-danger">{state.fieldErrors.rating}</p> : null}
          </fieldset>
          <div className="grid gap-1.5">
            <Label htmlFor="review-body" className="text-sm font-medium text-navy">Wat vond je ervan? <span className="font-normal text-muted-ink">(optioneel)</span></Label>
            <Textarea id="review-body" name="body" rows={4} maxLength={2000} defaultValue={review?.body ?? ""} className="min-h-28 bg-white text-base sm:text-sm" />
            {state.fieldErrors?.body ? <p className="text-sm text-danger">{state.fieldErrors.body}</p> : null}
          </div>
          <Field name="displayName" label="Naam bij je review (optioneel)" hint="Bijvoorbeeld: Sanne, jaar 2. Leeg laten mag." maxLength={60} defaultValue={review?.displayName ?? ""} error={state.fieldErrors?.displayName} />
          <label className="flex items-start gap-2.5 text-sm text-navy">
            <input type="checkbox" name="mayPublish" defaultChecked={review?.mayPublish ?? false} className="mt-0.5 size-4 accent-navy" />
            MijnMedivo mag deze review op de website laten zien.
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton pending={pending} className="w-auto px-6">Review opslaan</SubmitButton>
            <button type="button" onClick={() => setOpen(false)} className="text-sm font-medium text-muted-ink hover:text-navy">Annuleren</button>
          </div>
        </form>
      )}
    </section>
  );
}
