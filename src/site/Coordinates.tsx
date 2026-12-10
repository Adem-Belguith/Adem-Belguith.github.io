"use client";

import { useEffect, useRef } from "react";

/**
 * Drafting-table instruments (fine pointers only), all updated straight on
 * the DOM, no re-renders:
 *  - a faint crosshair that follows the pointer across the whole sheet,
 *  - a coordinate readout up the right edge,
 *  - a scale bar along the top that fills as the page is read.
 */
export function Coordinates() {
  const el = useRef<HTMLParagraphElement>(null);
  const hx = useRef<HTMLDivElement>(null);
  const hy = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const node = el.current;
    let onMove: ((e: PointerEvent) => void) | null = null;
    let onLeave: (() => void) | null = null;
    if (fine && node) {
      node.style.visibility = "visible";
      onMove = (e: PointerEvent) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const x = String(Math.round(e.clientX)).padStart(4, "0");
          const y = String(Math.round(e.clientY + window.scrollY)).padStart(5, "0");
          node.textContent = `x ${x} · y ${y}`;
          if (!reduced && hx.current && hy.current) {
            hx.current.style.transform = `translateY(${e.clientY}px)`;
            hy.current.style.transform = `translateX(${e.clientX}px)`;
            hx.current.classList.add("on");
            hy.current.classList.add("on");
          }
        });
      };
      onLeave = () => {
        hx.current?.classList.remove("on");
        hy.current?.classList.remove("on");
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (onMove) window.removeEventListener("pointermove", onMove);
      if (onLeave) document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={bar} aria-hidden className="scroll-scale" style={{ transform: "scaleX(0)" }} />
      <div ref={hx} aria-hidden className="xhair xhair-x" />
      <div ref={hy} aria-hidden className="xhair xhair-y" />
      <p
        ref={el}
        aria-hidden
        style={{ visibility: "hidden" }}
        className="label pointer-events-none fixed right-3 bottom-6 z-40 hidden text-[10px] text-graphite tabular-nums [writing-mode:vertical-rl] md:block"
      >
        x 0000 · y 00000
      </p>
    </>
  );
}
