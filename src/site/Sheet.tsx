import type { ReactNode } from "react";
import { Reveal } from "@/animations/Reveal";

/** Sheet header: drawing number, sheet title, and a short note, ruled like a drawing set. */
export function SheetHead({ sheet, title, note }: { sheet: string; title: string; note?: string }) {
  return (
    <Reveal className="grid grid-cols-12 items-end gap-x-4 border-t border-ink/70 pt-3">
      <p className="label col-span-4 text-signal md:col-span-2">Sheet {sheet}</p>
      <h2 className="label col-span-8 md:col-span-4">{title}</h2>
      {note && <p className="label col-span-12 mt-2 text-graphite md:col-span-6 md:mt-0 md:text-right">{note}</p>}
    </Reveal>
  );
}

/** A plate with printer's crop marks at each corner. */
export function Frame({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
  const mark = "pointer-events-none absolute size-3 border-signal";
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden className={`${mark} -left-1.5 -top-1.5 border-l border-t`} />
      <span aria-hidden className={`${mark} -right-1.5 -top-1.5 border-r border-t`} />
      <span aria-hidden className={`${mark} -bottom-1.5 -left-1.5 border-b border-l`} />
      <span aria-hidden className={`${mark} -bottom-1.5 -right-1.5 border-b border-r`} />
      {label && <span className="label absolute -top-6 left-0 text-graphite">{label}</span>}
      {children}
    </div>
  );
}

// Literal class names so Tailwind can see them.
const lgCols: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

/** Architectural title block: a ruled row of labelled cells. */
export function TitleBlock({ cells, className = "" }: { cells: { k: string; v: ReactNode }[]; className?: string }) {
  return (
    <dl className={`grid grid-cols-2 border-l border-t border-ink/40 sm:grid-cols-3 ${lgCols[Math.min(cells.length, 6)]} ${className}`}>
      {cells.map((c) => (
        <div key={c.k} className="border-b border-r border-ink/40 px-3 py-2">
          <dt className="label text-[0.62rem] text-graphite">{c.k}</dt>
          <dd className="label mt-1 text-ink">{c.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Faint 12-column drafting grid behind the whole sheet. */
export function DraftingGrid() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="mx-auto grid h-full max-w-[1600px] grid-cols-4 gap-x-4 px-5 md:grid-cols-12 md:px-10">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className={`border-x border-ink/[0.045] ${i >= 4 ? "hidden md:block" : ""}`} />
        ))}
      </div>
    </div>
  );
}
