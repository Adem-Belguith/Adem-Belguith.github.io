"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useGatedInView as useInView } from "@/animations/gate";

/**
 * What a Listing Is Worth in one drawing: one real Paris listing's value,
 * built up in euros from the Paris baseline, then its range and asking price.
 * Numbers are from the project's results (github.com/Adem-Belguith/airbnb-listing-value,
 * results/example_breakdown.csv): a 2-guest entire flat in the Marais,
 * valued for one standard stay of 2 nights booked 4 weeks ahead.
 */
const MIN = 140;
const MAX = 340; // axis, in € a night

const BASE = 249;
const steps = [
  { label: "The place: small, for 2 guests", delta: -76 },
  { label: "Location: the Marais", delta: 40 },
  { label: "Guest reviews: strong", delta: 12 },
  { label: "Host", delta: 11 },
  { label: "Main photo: about average", delta: -1 },
];
// each step runs from the running total before it to the one after
const rows = steps.map((s, i) => {
  const from = BASE + steps.slice(0, i).reduce((a, b) => a + b.delta, 0);
  return { ...s, from, to: from + s.delta };
});
const VALUE = 235;
const RANGE = [174, 316] as const;
const ASKING = 299;

const x = (v: number) => `${((v - MIN) / (MAX - MIN)) * 100}%`;
const w = (a: number, b: number) => `${(Math.abs(b - a) / (MAX - MIN)) * 100}%`;
const signed = (d: number) => (d > 0 ? `+€${d}` : `−€${-d}`);

export function ValueSteps() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const show = inView || reduced;
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <figure>
      <div ref={ref} className="space-y-6 border border-ink/80 p-5 sm:p-8">
        <p className="label text-signal">One listing, built up in euros a night</p>

        <div className="relative space-y-3">
          {/* baseline guide */}
          <span aria-hidden className="absolute inset-y-0 w-px bg-ink/25" style={{ left: x(BASE) }} />
          <div>
            <div className="flex justify-between gap-3">
              <span className="label text-graphite">Paris baseline</span>
              <span className="label">€{BASE}</span>
            </div>
            <div className="relative mt-1 h-2.5">
              <span className="absolute top-0 h-full w-0.5 bg-ink" style={{ left: x(BASE) }} />
            </div>
          </div>

          {rows.map((r, i) => (
            <div key={r.label}>
              <div className="flex justify-between gap-3">
                <span className="label text-graphite">{r.label}</span>
                <span className="label">{signed(r.delta)}</span>
              </div>
              <div className="relative mt-1 h-2.5">
                <motion.span
                  className={`absolute top-0 h-full ${r.delta > 0 ? "bg-signal" : "bg-ink/40"} ${r.delta > 0 ? "origin-left" : "origin-right"}`}
                  style={{ left: x(Math.min(r.from, r.to)), width: w(r.from, r.to), minWidth: 2 }}
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={show ? { scaleX: 1 } : undefined}
                  transition={{ duration: 0.9, ease, delay: 0.3 + i * 0.18 }}
                />
              </div>
            </div>
          ))}

          <motion.div
            className="border-t border-ink/25 pt-3"
            initial={reduced ? false : { opacity: 0 }}
            animate={show ? { opacity: 1 } : undefined}
            transition={{ duration: 0.8, ease, delay: 0.3 + rows.length * 0.18 }}
          >
            <div className="flex justify-between gap-3">
              <span className="label text-signal">Value · 80% range €{RANGE[0]}–{RANGE[1]}</span>
              <span className="label text-signal">€{VALUE}</span>
            </div>
            <div className="relative mt-2 h-4">
              <span className="absolute top-1/2 h-px -translate-y-1/2 bg-ink/60" style={{ left: x(RANGE[0]), width: w(RANGE[0], RANGE[1]) }} />
              <span className="absolute top-0.5 h-3 w-px bg-ink/60" style={{ left: x(RANGE[0]) }} />
              <span className="absolute top-0.5 h-3 w-px bg-ink/60" style={{ left: x(RANGE[1]) }} />
              <span className="absolute top-0 h-4 w-1 -translate-x-1/2 bg-signal" style={{ left: x(VALUE) }} />
            </div>
            <div className="mt-3 flex justify-between gap-3">
              <span className="label text-graphite">Asking price · 28% above value</span>
              <span className="label">€{ASKING}</span>
            </div>
            <div className="relative mt-1 h-3">
              <span aria-hidden className="label absolute -top-0.5 -translate-x-1/2 leading-none" style={{ left: x(ASKING) }}>
                ▼
              </span>
            </div>
          </motion.div>
        </div>

        <div className="flex justify-between border-t border-ink/25 pt-2">
          {[MIN, 240, MAX].map((t) => (
            <span key={t} className="label text-graphite">
              €{t}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="label mt-3 text-graphite">
        fig. A-306 — a 2-guest flat in the Marais, valued for one standard stay (2 nights, booked 4 weeks ahead)
      </figcaption>
    </figure>
  );
}
