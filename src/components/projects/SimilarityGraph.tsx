"use client";

import { useId, useMemo, useState } from "react";
import { allPairs, buildCorpus, topK } from "@/utils/similarityGraph";

/**
 * Interactive illustration of the LegisSearch idea: articles linked when
 * their embeddings' cosine similarity passes a threshold. Hover or focus
 * an article to see its 5 nearest neighbours (the Recall@5 setting).
 * Synthetic vectors: this is an explanation, not the real index.
 */
export function SimilarityGraph() {
  const nodes = useMemo(() => buildCorpus(), []);
  const pairs = useMemo(() => allPairs(nodes), [nodes]);
  const [threshold, setThreshold] = useState(0.65);
  const [focus, setFocus] = useState<number | null>(null);
  const sliderId = useId();

  const edges = useMemo(() => pairs.filter((p) => p.s > threshold), [pairs, threshold]);
  const neighbours = useMemo(
    () => (focus === null ? null : new Set(topK(nodes, focus, 5).map((n) => n.id))),
    [focus, nodes],
  );

  return (
    <figure>
      <div className="relative aspect-[16/10] w-full border border-ink/80 bg-paper">
        <svg viewBox="0 0 100 92" className="absolute inset-0 h-full w-full" role="group" aria-label={`Similarity graph: ${nodes.length} articles, ${edges.length} links above cosine ${threshold.toFixed(2)}`}>
          <g>
            {edges.map((e) => {
              const a = nodes[e.a];
              const b = nodes[e.b];
              const lit = focus !== null && (e.a === focus || e.b === focus) && neighbours?.has(e.a === focus ? e.b : e.a);
              const dim = focus !== null && !lit;
              return (
                <line
                  key={`${e.a}-${e.b}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={lit ? "var(--color-signal)" : "var(--color-ink)"}
                  strokeWidth={lit ? 0.35 : 0.12}
                  strokeOpacity={dim ? 0.08 : lit ? 1 : 0.25 + (e.s - threshold) * 2}
                />
              );
            })}
            {focus !== null &&
              [...(neighbours ?? [])]
                .filter((id) => !edges.some((e) => (e.a === focus && e.b === id) || (e.b === focus && e.a === id)))
                .map((id) => (
                  <line
                    key={`k-${id}`}
                    x1={nodes[focus].x}
                    y1={nodes[focus].y}
                    x2={nodes[id].x}
                    y2={nodes[id].y}
                    stroke="var(--color-signal)"
                    strokeWidth={0.25}
                    strokeDasharray="0.8 0.8"
                  />
                ))}
          </g>
          <g>
            {nodes.map((n) => {
              const isFocus = focus === n.id;
              const isNb = neighbours?.has(n.id);
              return (
                <circle
                  key={n.id}
                  cx={n.x}
                  cy={n.y}
                  r={isFocus ? 1.6 : isNb ? 1.25 : 0.9}
                  fill={isFocus || isNb ? "var(--color-signal)" : n.bridge ? "var(--color-paper)" : "var(--color-ink)"}
                  stroke="var(--color-ink)"
                  strokeWidth={n.bridge && !isFocus && !isNb ? 0.3 : 0}
                  opacity={focus !== null && !isFocus && !isNb ? 0.35 : 1}
                  tabIndex={0}
                  role="button"
                  aria-label={`Article ${n.id + 1}${n.bridge ? ", spans two topics" : ""}`}
                  className="cursor-pointer transition-[r] duration-300 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-signal)]"
                  onPointerEnter={() => setFocus(n.id)}
                  onPointerLeave={() => setFocus(null)}
                  onFocus={() => setFocus(n.id)}
                  onBlur={() => setFocus(null)}
                />
              );
            })}
          </g>
        </svg>
        <p className="label pointer-events-none absolute left-3 top-3 bg-paper/80 px-1 text-graphite">
          {focus === null ? "Hover over an article →" : `Article ${focus + 1} · top-5 neighbours`}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-12 items-center gap-x-4 gap-y-3">
        <label htmlFor={sliderId} className="label col-span-12 md:col-span-3">
          Cosine threshold <span className="text-signal">{threshold.toFixed(2)}</span>
        </label>
        <input
          id={sliderId}
          type="range"
          min={0.45}
          max={0.85}
          step={0.01}
          value={threshold}
          onChange={(e) => setThreshold(parseFloat(e.target.value))}
          className="col-span-8 h-8 accent-[var(--color-signal)] md:col-span-6"
        />
        <p className="label col-span-4 text-right text-graphite md:col-span-3" aria-live="polite">
          {edges.length} links
        </p>
      </div>
      <figcaption className="label mt-3 text-graphite">
        fig. A-302 — illustration with synthetic vectors, not the real index. The real system
        used a 0.65 threshold over 5,000+ articles.
      </figcaption>
    </figure>
  );
}
