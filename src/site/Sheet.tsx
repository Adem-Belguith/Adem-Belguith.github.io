import type { ReactNode } from "react";
import { Reveal } from "@/animations/Reveal";
import { Rule, Scramble } from "@/animations/Scroll";

/** Sheet header: drawing number, sheet title, and a short note, ruled like a drawing set. */
export function SheetHead({ sheet, title, note }: { sheet: string; title: string; note?: string }) {
  return (
    <div className="relative grid grid-cols-12 items-end gap-x-4 pt-3">
      <Rule />
      <Reveal className="col-span-4 md:col-span-2">
        <p className="label text-signal">
          Sheet <Scramble text={sheet} />
        </p>
      </Reveal>
      <Reveal className="col-span-8 md:col-span-4" delay={0.08}>
        <h2 className="label">{title}</h2>
      </Reveal>
      {note && (
        <Reveal className="col-span-12 mt-2 md:col-span-6 md:mt-0" delay={0.16}>
          <p className="label text-graphite md:text-right">{note}</p>
        </Reveal>
      )}
    </div>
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
