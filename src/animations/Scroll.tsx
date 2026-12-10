"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useGatedInView } from "./gate";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Outlined display type that fills with ink as it crosses the screen,
 * like a drawing being inked over its pencil lines.
 */
export function ScrollFill({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 92%", "end 38%"] });
  const clip = useTransform(scrollYProgress, [0, 1], ["inset(-25% 100% -25% 0)", "inset(-25% 0% -25% 0)"]);
  return (
    <span ref={ref} className={`relative inline-block ${className}`}>
      <span className="arch-outline">{children}</span>
      <motion.span aria-hidden className="absolute inset-0" style={{ clipPath: reduced ? "none" : clip }}>
        {children}
      </motion.span>
    </span>
  );
}

/**
 * A figure that "computes" in: digits roll through random values, settling
 * left to right. The final text is what screen readers get.
 */
export function Scramble({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const show = useGatedInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!show || reduced || !/\d/.test(text)) return;
    const frames = 22;
    let f = 0;
    const id = window.setInterval(() => {
      f += 1;
      setOut(
        text.replace(/\d/g, (d, i: number) => (i / text.length < f / frames - 0.15 ? d : String(Math.floor(Math.random() * 10)))),
      );
      if (f >= frames) {
        window.clearInterval(id);
        setOut(text);
      }
    }, 42);
    return () => window.clearInterval(id);
  }, [show, reduced, text]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span aria-hidden>{out}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

/** A drawing rule that draws itself across, left to right. */
export function Rule({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const show = useGatedInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return (
    <motion.span
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute left-0 top-0 h-px w-full origin-left bg-ink/70 ${className}`}
      initial={reduced ? false : { scaleX: 0 }}
      animate={show || reduced ? { scaleX: 1 } : { scaleX: 0 }}
      transition={{ duration: 1.4, ease }}
    />
  );
}

/**
 * Holds the self-drawing linework (.draw) inside it until it is on screen,
 * so a drawing further down the page draws in front of the reader instead of
 * on page load.
 */
export function DrawOnView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const show = useGatedInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const anims = node.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && a.animationName === "draw");
    if (show) {
      for (const a of anims) {
        a.currentTime = 0;
        a.play();
      }
    } else {
      for (const a of anims) {
        a.pause();
        a.currentTime = 0;
      }
    }
  }, [show]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
