"use client";

import { useEffect, useState } from "react";
import { TOUR_EVENT } from "@/animations/gate";
import { sheets } from "@/data/buildTrace";

/**
 * Sheet map: the seven sheets as ticks down the right edge. During the build
 * replay each tick fills as the crew inks its sheet; afterwards it is a
 * small index that shows where you are and jumps to a sheet on click.
 */
export function SheetMap() {
  const [fill, setFill] = useState<Record<string, number>>({});
  const [active, setActive] = useState<string>("top");
  const [building, setBuilding] = useState(false);

  useEffect(() => {
    const update = () => {
      const b = document.documentElement.classList.contains("building");
      setBuilding(b);
      const next: Record<string, number> = {};
      for (const s of sheets) {
        if (!b) {
          next[s.id] = 1;
          continue;
        }
        const all = document.querySelectorAll(`#${s.id} [data-b]`).length;
        const done = document.querySelectorAll(`#${s.id} [data-b].built`).length;
        next[s.id] = all ? done / all : 0;
      }
      setFill(next);
    };
    update();
    window.addEventListener(TOUR_EVENT, update);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const s of sheets) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => {
      window.removeEventListener(TOUR_EVENT, update);
      io.disconnect();
    };
  }, []);

  return (
    <nav aria-label="Sheet map" className="sheet-map fixed top-1/2 right-2 z-40 hidden -translate-y-1/2 lg:block">
      <ol className="flex flex-col gap-2.5">
        {sheets.map((s) => {
          const on = active === s.id;
          const f = fill[s.id] ?? 0;
          const done = f >= 1;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={on ? "true" : undefined}
                className="group flex items-center justify-end gap-2 py-1"
                onClick={(e) => {
                  if (building) e.preventDefault();
                }}
              >
                <span
                  className={`label bg-paper/90 px-1.5 text-[0.6rem] transition-opacity duration-300 ${
                    "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                  } ${on ? "text-signal" : "text-graphite"}`}
                >
                  {s.code} {s.name}
                </span>
                <span className={`relative block h-[3px] bg-ink/15 transition-[width] duration-500 ${on ? "w-5" : "w-3"}`}>
                  <span
                    className={`absolute inset-y-0 left-0 transition-[width,background-color] duration-500 ${on ? "bg-signal" : done ? "bg-ink/60" : "bg-signal/80"}`}
                    style={{ width: `${f * 100}%` }}
                  />
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
