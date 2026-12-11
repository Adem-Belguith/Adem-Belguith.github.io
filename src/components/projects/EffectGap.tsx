"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useGatedInView as useInView } from "@/animations/gate";

/**
 * Cause or Coincidence in one drawing: the naive gap against the effect left
 * after comparing like with like (with its 95% interval), then the same effect
 * split by shuffle. Values in percentage points of listen-through, from the
 * project's notebook (50,000 real Spotify sessions, doubly robust estimates).
 */
const MAX = 14; // axis end, in points

const groups = [
  {
    heading: "Personalised playlist vs everything else",
    bars: [
      { label: "Naive comparison", value: 8.0, color: "bg-ink/30" },
      { label: "Like for like", value: 6.6, low: 5.1, high: 7.9, color: "bg-signal" },
    ],
  },
  {
    heading: "Where it works best",
    bars: [
      { label: "Shuffle on", value: 10.4, low: 7.7, high: 13.1, color: "bg-signal" },
      { label: "Shuffle off", value: 4.7, low: 3.0, high: 6.5, color: "bg-signal/55" },
    ],
  },
];

const pct = (v: number) => `${(v / MAX) * 100}%`;

export function EffectGap() {
  const reduced = useReducedMotion();
  const bars = useRef<HTMLDivElement>(null);
  const inView = useInView(bars, { once: true, margin: "0px 0px -10% 0px" });
  let n = 0;
  return (
    <figure>
      <div ref={bars} className="space-y-8 border border-ink/80 p-5 sm:p-8">
        {groups.map((g) => (
          <div key={g.heading}>
            <p className="label text-signal">{g.heading}</p>
            <div className="mt-3 space-y-3">
              {g.bars.map((b) => {
                const i = n++;
                return (
                  <div key={b.label}>
                    <div className="flex justify-between">
                      <span className="label text-graphite">{b.label}</span>
                      <span className="label">+{b.value.toFixed(1)} pts</span>
                    </div>
                    <div className="relative mt-1 h-2.5 bg-ink/8">
                      <motion.div
                        className={`h-full origin-left ${b.color}`}
                        style={{ width: pct(b.value) }}
                        initial={reduced ? false : { scaleX: 0 }}
                        animate={inView || reduced ? { scaleX: 1 } : undefined}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 + i * 0.2 }}
                      />
                      {b.low !== undefined && b.high !== undefined && (
                        <span
                          aria-hidden
                          className="absolute -top-1 h-[1.125rem] border-x border-ink"
                          style={{ left: pct(b.low), width: `calc(${pct(b.high)} - ${pct(b.low)})` }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div className="flex justify-between border-t border-ink/25 pt-2">
          {[0, 7, 14].map((t) => (
            <span key={t} className="label text-graphite">
              {t === 0 ? "0" : `+${t}`}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="label mt-3 text-graphite">
        fig. A-304 — extra share of songs listened through, in points, with brackets showing the 95% interval
      </figcaption>
    </figure>
  );
}
