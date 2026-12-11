"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * AgriNovaIQ, drawn: a stack of scanned documents on the left, a scan line
 * reading them, clean rows on the right. Below: manual entry before/after.
 * Abstract shapes only: no real document content is depicted.
 */
export function DocsToTable() {
  const reduced = useReducedMotion();
  return (
    <figure>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 border border-ink/80 p-5 sm:p-8">
        {/* Documents */}
        <div className="relative mx-auto aspect-[3/4] w-full max-w-[170px]" aria-hidden>
          {[8, 4, 0].map((r, i) => (
            <div
              key={i}
              className="absolute inset-0 border border-ink/70 bg-paper p-3"
              style={{ transform: `rotate(${r - 4}deg) translate(${(2 - i) * 6}px, ${(2 - i) * -6}px)` }}
            >
              {Array.from({ length: 9 }).map((_, l) => (
                <div
                  key={l}
                  className="mb-2 h-[3px] bg-ink/25"
                  style={{ width: `${55 + ((l * 37 + i * 13) % 40)}%` }}
                />
              ))}
            </div>
          ))}
          <div className="absolute inset-0 overflow-hidden">
            <div className="scan absolute inset-x-0 h-px bg-signal shadow-[0_0_12px_2px_var(--color-signal)]" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 text-ink/45" aria-hidden>
          <span className="label text-graphite">OCR · ETL</span>
          <span className="flow-line block h-px w-10 sm:w-16" />
        </div>

        {/* Rows */}
        <div className="mx-auto w-full max-w-[200px]" aria-hidden>
          {Array.from({ length: 8 }).map((_, r) => (
            <motion.div
              key={r}
              className="grid grid-cols-[1fr_2fr_1fr] gap-1.5 border-b border-ink/30 py-1.5"
              initial={reduced ? false : { opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + r * 0.07, duration: 0.5 }}
            >
              <span className="h-[5px] bg-ink/60" />
              <span className="h-[5px] bg-ink/25" />
              <span className={`h-[5px] ${r === 2 || r === 5 ? "bg-signal" : "bg-ink/40"}`} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Manual entry, before / after */}
      <div className="mt-6 space-y-2">
        <div className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
          <span className="label text-graphite">Before</span>
          <span className="h-3 w-full bg-ink/25" />
        </div>
        <div className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
          <span className="label text-graphite">After</span>
          <motion.span
            className="h-3 origin-left bg-signal"
            style={{ width: "30%" }}
            initial={reduced ? false : { scaleX: 1 / 0.3 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          />
        </div>
      </div>
      <figcaption className="label mt-3 text-graphite">
        fig. A-301 — manual data entry, before and after automation (−70%)
      </figcaption>
    </figure>
  );
}
