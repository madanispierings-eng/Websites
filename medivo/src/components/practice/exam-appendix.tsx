"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * The exam appendix (formulas, reference values, ECG criteria) that students may consult during the exam.
 * Wide screens: a panel next to the question, so the student keeps the question in view.
 * Small screens: the PDF opens in a new tab (mobile browsers do not show an embedded PDF reliably).
 */
export function ExamAppendix({ url }: { url: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="sm" className="hidden h-9 lg:inline-flex" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="tentamenbijlage">
          <FileText className="size-4" aria-hidden="true" /> Tentamenbijlage
        </Button>
        <Button asChild variant="outline" size="sm" className="h-9 lg:hidden">
          <a href={url} target="_blank" rel="noopener noreferrer">
            <FileText className="size-4" aria-hidden="true" /> Tentamenbijlage
          </a>
        </Button>
      </div>

      {open ? (
        <aside
          id="tentamenbijlage"
          aria-label="Tentamenbijlage"
          className="fixed inset-y-0 right-0 z-50 hidden w-[min(46rem,48vw)] flex-col border-l border-line bg-white shadow-[var(--shadow-lift)] lg:flex"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="font-semibold text-navy">Tentamenbijlage</p>
            <div className="flex items-center gap-1">
              <Button asChild variant="ghost" size="sm" className="h-9">
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" aria-hidden="true" /> Nieuw tabblad
                </a>
              </Button>
              <Button type="button" variant="ghost" size="sm" className="h-9" onClick={() => setOpen(false)} aria-label="Bijlage sluiten">
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
          <iframe src={`${url}#view=FitH`} title="Tentamenbijlage" className="min-h-0 flex-1 bg-canvas" />
        </aside>
      ) : null}
    </>
  );
}
