"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useGatedInView as useInView } from "@/animations/gate";

/**
 * The Power of the Picture in one drawing: one film, a different picture for
 * each viewer, then what that is worth. Play rates are from the project's
 * notebook (github.com/Adem-Belguith/artwork-personalization): simulated
 * viewers with real MovieLens tastes and real film images read by CLIP,
 * moderate image effect, mean of 3 runs.
 */
const viewers = [
  { who: "Romance fan", sees: "the two leads together" },
  { who: "Action fan", sees: "the chase" },
  { who: "Comedy fan", sees: "the funniest moment" },
];

const MAX = 12; // axis end, in % play rate

const groups = [
  {
    heading: "Play rate once learned",
    bars: [
      { label: "Random image", value: 7.0, color: "bg-ink/30" },
      { label: "One best image per film", value: 8.1, color: "bg-signal/55" },
      { label: "Picture chosen per viewer", value: 9.0, color: "bg-signal" },
    ],
  },
  {
    heading: "On films never shown before",
    bars: [
      { label: "One best image per film", value: 7.0, color: "bg-signal/55", note: "same as random" },
      { label: "Picture chosen per viewer", value: 8.7, color: "bg-signal" },
    ],
  },
];

const pct = (v: number) => `${(v / MAX) * 100}%`;

export function PicturePicks() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const show = inView || reduced;
  let n = 0;
  return (
    <figure>
      <div ref={ref} className="space-y-8 border border-ink/80 p-5 sm:p-8">
        <div>
          <p className="label text-signal">Same film, a different picture</p>
          <ul className="mt-3 space-y-2">
            {viewers.map((v, i) => (
              <motion.li
                key={v.who}
                className="grid grid-cols-[6.5rem_1.5rem_1fr] items-center sm:grid-cols-[8rem_2rem_1fr]"
                initial={reduced ? false : { opacity: 0, x: -8 }}
                animate={show ? { opacity: 1, x: 0 } : undefined}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 + i * 0.15 }}
              >
                <span className="label text-graphite">{v.who}</span>
                <span aria-hidden className="label text-graphite">→</span>
                <span className="border border-ink/50 px-3 py-2 text-sm">
                  <span aria-hidden className="mr-2 inline-block h-2 w-3 border border-ink/60 align-middle" />
                  {v.sees}
                </span>
              </motion.li>
            ))}
          </ul>
        </div>

        {groups.map((g) => (
          <div key={g.heading}>
            <p className="label text-signal">{g.heading}</p>
            <div className="mt-3 space-y-3">
              {g.bars.map((b) => {
                const i = n++;
                return (
                  <div key={b.label}>
                    <div className="flex justify-between gap-3">
                      <span className="label text-graphite">
                        {b.label}
                        {"note" in b && b.note ? ` · ${b.note}` : ""}
                      </span>
                      <span className="label">{b.value.toFixed(1)}%</span>
                    </div>
                    <div className="relative mt-1 h-2.5 bg-ink/8">
                      <motion.div
                        className={`h-full origin-left ${b.color}`}
                        style={{ width: pct(b.value) }}
                        initial={reduced ? false : { scaleX: 0 }}
                        animate={show ? { scaleX: 1 } : undefined}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.5 + i * 0.15 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div className="flex justify-between border-t border-ink/25 pt-2">
          {[0, 6, 12].map((t) => (
            <span key={t} className="label text-graphite">
              {t}%
            </span>
          ))}
        </div>
      </div>
      <figcaption className="label mt-3 text-graphite">
        fig. A-305 — share of viewers who press play, simulated on real tastes and real film images
      </figcaption>
    </figure>
  );
}
