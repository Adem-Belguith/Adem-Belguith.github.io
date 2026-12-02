"use client";

import { useEffect, useRef } from "react";

/** Drafting-table cursor readout (fine pointers only). Updates the DOM directly: no re-renders. */
export function Coordinates() {
  const el = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const node = el.current;
    if (!node) return;
    node.style.visibility = "visible";
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = String(Math.round(e.clientX)).padStart(4, "0");
        const y = String(Math.round(e.clientY + window.scrollY)).padStart(5, "0");
        node.textContent = `x ${x} · y ${y}`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <p
      ref={el}
      aria-hidden
      style={{ visibility: "hidden" }}
      className="label pointer-events-none fixed right-3 bottom-6 z-40 hidden text-[10px] text-graphite tabular-nums [writing-mode:vertical-rl] md:block"
    >
      x 0000 · y 00000
    </p>
  );
}
