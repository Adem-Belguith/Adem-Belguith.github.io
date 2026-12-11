"use client";

import { useEffect, useRef, useState } from "react";
import { seeded } from "@/utils/random";

/**
 * Axonometric drawing of a production system as four stacked plates:
 * data → model → serve → use. Linework draws in on load, small packets
 * rise through the stack, and hovering a label highlights its plate.
 * Descriptions are generic layer roles, not claims about a specific project.
 */

const S = 120; // plate size (model units)
const GAP = 82; // vertical spacing between plates
const T = 7; // plate thickness
const C = Math.cos(Math.PI / 6);

const iso = (x: number, y: number, z: number): [number, number] => [(x - y) * C, (x + y) * 0.5 - z];
const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

const layers = [
  { id: "data", n: "01", name: "Data", note: "ingest · clean · store" },
  { id: "model", n: "02", name: "Model", note: "train · track · explain" },
  { id: "serve", n: "03", name: "Serve", note: "APIs · automation" },
  { id: "use", n: "04", name: "Use", note: "dashboards · decisions" },
];

function Plate({ z, i, active }: { z: number; i: number; active: boolean }) {
  const top = [iso(0, 0, z), iso(S, 0, z), iso(S, S, z), iso(0, S, z)];
  const edge = [iso(S, 0, z), iso(S, 0, z - T), iso(S, S, z - T), iso(0, S, z - T), iso(0, S, z)];
  const delay = { animationDelay: `${0.15 + i * 0.18}s` };
  // Inner pattern per layer, drawn in plate coordinates.
  let pattern: React.ReactNode = null;
  if (i === 0) {
    const r = seeded(3);
    pattern = Array.from({ length: 26 }).map((_, k) => {
      const [x, y] = iso(10 + r() * (S - 20), 10 + r() * (S - 20), z);
      return <circle key={k} cx={x} cy={y} r={1.3} fill="currentColor" opacity={0.75} />;
    });
  } else if (i === 1) {
    pattern = [1, 2, 3].flatMap((k) => {
      const a = (S / 4) * k;
      return [
        <path key={`a${k}`} d={`M${pt(iso(a, 6, z))}L${pt(iso(a, S - 6, z))}`} />,
        <path key={`b${k}`} d={`M${pt(iso(6, a, z))}L${pt(iso(S - 6, a, z))}`} />,
      ];
    });
  } else if (i === 2) {
    pattern = [0.25, 0.5, 0.75].map((f, k) => (
      <path key={k} d={`M${pt(iso(14, S * f, z))}L${pt(iso(S - 26, S * f, z))}M${pt(iso(S - 34, S * f - 6, z))}L${pt(iso(S - 26, S * f, z))}L${pt(iso(S - 34, S * f + 6, z))}`} />
    ));
  } else {
    pattern = [0.3, 0.55, 0.8].map((f, k) => {
      const h = [34, 62, 46][k];
      const x0 = S * f - 8;
      return (
        <path
          key={k}
          d={`M${pt(iso(x0, 22, z))}L${pt(iso(x0 + 14, 22, z))}L${pt(iso(x0 + 14, 22 + h, z))}L${pt(iso(x0, 22 + h, z))}Z`}
          fill="currentColor"
          fillOpacity={0.12}
        />
      );
    });
  }
  return (
    <g className={active ? "text-signal" : "text-ink"} style={{ transition: "color .4s", transform: spread(i) }}>
      <path
        d={`M${top.map(pt).join("L")}Z`}
        pathLength={1}
        className="draw"
        style={delay}
        fill={active ? "var(--color-signal)" : "var(--color-paper)"}
        fillOpacity={active ? 0.1 : 0.85}
        stroke="currentColor"
        strokeWidth={1.1}
      />
      <path d={`M${edge.map(pt).join("L")}`} pathLength={1} className="draw" style={delay} fill="none" stroke="currentColor" strokeWidth={0.8} strokeOpacity={0.6} />
      <g stroke="currentColor" strokeWidth={0.6} strokeOpacity={0.5} fill="none" className="fade-up" style={{ animationDelay: `${0.6 + i * 0.18}s` }}>
        {pattern}
      </g>
    </g>
  );
}

/** Exploded view: as the cover scrolls away, the plates move apart (--ex: 0 → 1). */
const spread = (i: number) => `translateY(calc(var(--ex, 0) * ${(1.5 - i) * 46}px))`;

export function AxonStack() {
  const [active, setActive] = useState<string | null>(null);
  const fig = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = fig.current;
    const hero = node?.closest("section");
    if (!node || !hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.8)));
      hero.style.setProperty("--ex", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  const [cx, cy] = iso(S / 2, S / 2, 0);
  const labelX = 190;
  return (
    <figure ref={fig} className="w-full">
      <svg viewBox="-230 -330 630 500" className="h-auto w-full overflow-visible" role="group" aria-labelledby="axon-title">
        <title id="axon-title">
          Axonometric drawing of a production system: data, model, serve and use layers stacked from notebook to production.
        </title>

        {/* Dimension line: notebook → production */}
        <g className="text-graphite" stroke="currentColor" strokeWidth={0.7}>
          <path d={`M-190 ${cy}L-190 ${cy - GAP * 3}`} pathLength={1} className="draw" style={{ animationDelay: "0.9s" }} />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M-196 ${cy - GAP * k}L-184 ${cy - GAP * k}`} />
          ))}
          <text x={-204} y={cy - (GAP * 3) / 2} transform={`rotate(-90 -204 ${cy - (GAP * 3) / 2})`} textAnchor="middle" className="label" fontSize="11" fill="currentColor" stroke="none">
            notebook → production
          </text>
        </g>

        {/* Central axis */}
        <path d={`M${cx} ${cy + 18}L${cx} ${cy - GAP * 3 - 26}`} stroke="var(--color-ink)" strokeOpacity={0.35} strokeWidth={0.7} strokeDasharray="3 4" />

        {layers.map((l, i) => (
          <Plate key={l.id} z={i * GAP} i={i} active={active === l.id} />
        ))}

        {/* Data packets rising through the stack */}
        {[0, 1.4, 2.8].map((d) => (
          <g key={d} style={{ opacity: "calc(1 - var(--ex, 0) * 3)" }}>
            <circle cx={cx} cy={cy} r={3} fill="var(--color-signal)" className="packet" style={{ animationDelay: `${d + 1.2}s` }} />
          </g>
        ))}

        {/* Leaders + labels (interactive) */}
        {layers.map((l, i) => {
          const [ex, ey] = iso(S, 0, i * GAP);
          const on = active === l.id;
          return (
            <g
              key={l.id}
              style={{ transform: spread(i) }}
              tabIndex={0}
              role="button"
              aria-pressed={on}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(l.id)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
              onFocus={() => setActive(l.id)}
              onBlur={() => setActive(null)}
              className="cursor-default outline-offset-4 focus-visible:outline-2 focus-visible:outline-signal"
            >
              <path
                d={`M${ex + 4} ${ey}L${labelX - 8} ${ey}`}
                stroke={on ? "var(--color-signal)" : "var(--color-ink)"}
                strokeOpacity={on ? 1 : 0.45}
                strokeWidth={0.7}
                pathLength={1}
                className="draw"
                style={{ animationDelay: `${0.8 + i * 0.15}s` }}
              />
              <circle cx={ex + 4} cy={ey} r={2} fill={on ? "var(--color-signal)" : "var(--color-ink)"} />
              <rect x={labelX - 6} y={ey - 22} width={118} height={36} fill="transparent" />
              <text x={labelX} y={ey - 6} fontSize="11" className="label" fill={on ? "var(--color-signal)" : "var(--color-graphite)"}>
                {l.n} —
              </text>
              <text x={labelX + 38} y={ey - 6} fontSize="14" fontWeight={600} fill={on ? "var(--color-signal)" : "var(--color-ink)"} style={{ fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.02em" }}>
                {l.name}
              </text>
              <text x={labelX} y={ey + 11} fontSize="10.5" className="label" fill="var(--color-graphite)">
                {l.note}
              </text>
              {on && <rect x={labelX - 8} y={ey - 22} width={122} height={38} fill="none" stroke="var(--color-signal)" strokeWidth={0.8} />}
            </g>
          );
        })}
      </svg>
      <figcaption className="label mt-2 flex justify-between text-graphite">
        <span>fig. A-000 — system, axonometric</span>
        <span className="hidden sm:inline">scale n.t.s.</span>
      </figcaption>
    </figure>
  );
}
