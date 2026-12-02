"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * A pipeline drawn as text: stages in columns, joined by connectors whose
 * dashes move in the direction data flows. Horizontal on wide screens,
 * vertical on narrow ones.
 */
export function Pipeline({
  stages,
  dark = false,
  caption,
}: {
  stages: { stage: string; items: string[] }[];
  dark?: boolean;
  caption?: string;
}) {
  const reduced = useReducedMotion();
  const line = dark ? "text-paper/40" : "text-ink/45";
  return (
    <figure>
      <ol className="flex flex-col lg:flex-row lg:items-stretch">
        {stages.map((s, i) => (
          <li key={s.stage} className="flex flex-col lg:flex-1 lg:flex-row">
            <motion.div
              className={`flex-1 border-l pl-3 lg:border-l-0 lg:border-t lg:pl-0 lg:pt-3 ${dark ? "border-paper/40" : "border-ink"}`}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.7, delay: i * 0.09, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className={`label ${dark ? "text-signal-bright" : "text-signal"}`}>
                {String(i + 1).padStart(2, "0")} {s.stage}
              </p>
              <ul className="mt-2 space-y-0.5">
                {s.items.map((it) => (
                  <li key={it} className="text-[0.95rem] leading-snug">
                    {it}
                  </li>
                ))}
              </ul>
            </motion.div>
            {i < stages.length - 1 && (
              <span aria-hidden className={`${line} flex items-center lg:px-2`}>
                <span className="flow-line-v ml-[0.5px] block h-6 w-px lg:hidden" />
                <span className="flow-line hidden h-px w-8 lg:block" />
              </span>
            )}
          </li>
        ))}
      </ol>
      {caption && (
        <figcaption className={`label mt-4 ${dark ? "text-paper/55" : "text-graphite"}`}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
