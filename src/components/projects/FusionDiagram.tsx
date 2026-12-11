"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useGatedInView as useInView } from "@/animations/gate";

/**
 * DeepEmotion's shape: two input branches merging into one classifier,
 * and the gain from fusion. The single-modality figure (78%) is derived
 * from the CV: 87% fused, +9 points over the best single modality.
 */
const branches = [
  { input: "Face", steps: ["Transfer learning", "EfficientNetB0 · MobileNetV2"] },
  { input: "Audio", steps: ["Spectrograms → CNN", "MFCC → LSTM · autoencoders"] },
];

export function FusionDiagram() {
  const reduced = useReducedMotion();
  // Bars start at zero width, which the browser can't see "in view";
  // so the trigger watches their container instead.
  const bars = useRef<HTMLDivElement>(null);
  const inView = useInView(bars, { once: true, margin: "0px 0px -10% 0px" });
  return (
    <figure>
      <div className="border border-ink/80 p-5 sm:p-8">
        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 sm:gap-5">
          <div className="space-y-6">
            {branches.map((b) => (
              <div key={b.input} className="border-l border-ink pl-3">
                <p className="label text-signal">{b.input}</p>
                {b.steps.map((s) => (
                  <p key={s} className="text-sm leading-snug">
                    {s}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <svg viewBox="0 0 40 100" className="h-32 w-8 text-ink/50 sm:w-10" aria-hidden>
            <path d="M0 22 C 22 22, 18 50, 40 50" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M0 78 C 22 78, 18 50, 40 50" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
          <div className="text-center">
            <p className="label">Fusion</p>
            <p className="display mt-1 text-4xl">7</p>
            <p className="label text-graphite">emotions</p>
          </div>
        </div>

        <div ref={bars} className="mt-8 space-y-3">
          {[
            { label: "Best single modality", value: 78, color: "bg-ink/30" },
            { label: "Face + audio", value: 87, color: "bg-signal" },
          ].map((b, i) => (
            <div key={b.label}>
              <div className="flex justify-between">
                <span className="label text-graphite">{b.label}</span>
                <span className="label">{b.value}%</span>
              </div>
              <div className="mt-1 h-2.5 bg-ink/8">
                <motion.div
                  className={`h-full origin-left ${b.color}`}
                  style={{ width: `${b.value}%` }}
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={inView || reduced ? { scaleX: 1 } : undefined}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 + i * 0.25 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="label mt-3 text-graphite">
        fig. A-303 — accuracy across 7 emotions, with the single-modality value derived from the +9 point gain
      </figcaption>
    </figure>
  );
}
