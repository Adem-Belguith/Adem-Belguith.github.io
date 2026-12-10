"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useGatedInView } from "./gate";

const ease = [0.16, 1, 0.3, 1] as const;

/** Fades + lifts content in once, when it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "p";
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const show = useGatedInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag
      ref={ref}
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={show || reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </Tag>
  );
}

/**
 * Editorial line reveal: each line slides up from behind a mask.
 * Lines are passed explicitly so line breaks stay art-directed.
 */
export function Lines({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.08,
}: {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  // The in-view trigger sits on the (never clipped) container. Watching each
  // line instead fails when a line wraps: fully hidden behind its mask, it is
  // never "visible" to the browser, so it would never animate in.
  const show = useGatedInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return (
    <motion.span
      ref={ref}
      className={`block ${className ?? ""}`}
      initial={reduced ? false : "hidden"}
      animate={show || reduced ? "shown" : "hidden"}
    >
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className={`block ${lineClassName ?? ""}`}
            variants={{
              hidden: { y: "105%" },
              shown: { y: "0%", transition: { duration: 1.05, ease, delay: delay + i * stagger } },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
