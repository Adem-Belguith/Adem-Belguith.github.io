"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useGatedInView as useInView } from "@/animations/gate";

/**
 * Small Model, Right Tools in one drawing: the share of right answers on the
 * same 62 test questions (3 runs each) for the small model with each set of
 * tools, against Claude Haiku. Numbers are from the project's results
 * (github.com/Adem-Belguith/sec-filings-agent, docs/results.md).
 */
const rows = [
  { label: "Qwen 3.5 4B + first tools", value: 61, strong: false },
  { label: "Qwen 3.5 4B + better tools", value: 76, strong: true },
  { label: "Claude Haiku, SQL only", value: 96, strong: false },
  { label: "Claude Haiku + better tools", value: 96, strong: false },
];
const HAIKU = 96;

export function ToolsGap() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const show = inView || reduced;
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <figure>
      <div ref={ref} className="space-y-6 border border-ink/80 p-5 sm:p-8">
        <p className="label text-signal">Right answers on the same 62 questions</p>

        <div className="space-y-4">
          {rows.map((r, i) => (
            <div key={r.label}>
              <div className="flex justify-between gap-3">
                <span className={`label ${r.strong ? "text-signal" : "text-graphite"}`}>{r.label}</span>
                <span className={`label ${r.strong ? "text-signal" : ""}`}>{r.value}%</span>
              </div>
              <div className="relative mt-1 h-2.5">
                <motion.span
                  className={`absolute left-0 top-0 h-full origin-left ${r.strong ? "bg-signal" : "bg-ink/40"}`}
                  style={{ width: `${r.value}%` }}
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={show ? { scaleX: 1 } : undefined}
                  transition={{ duration: 0.9, ease, delay: 0.3 + i * 0.18 }}
                />
              </div>
            </div>
          ))}
        </div>

        <motion.div
          className="flex justify-between gap-3 border-t border-ink/25 pt-3"
          initial={reduced ? false : { opacity: 0 }}
          animate={show ? { opacity: 1 } : undefined}
          transition={{ duration: 0.8, ease, delay: 0.3 + rows.length * 0.18 }}
        >
          <span className="label text-graphite">Gap between the small model and Haiku</span>
          <span className="label whitespace-nowrap text-signal">
            {HAIKU - rows[0].value} → {HAIKU - rows[1].value} pts
          </span>
        </motion.div>
      </div>
      <figcaption className="label mt-3 text-graphite">
        fig. A-307 — the 62 test questions both sets of tools answered, each 3 times
      </figcaption>
    </figure>
  );
}
