"use client";

import { Fragment, useMemo, useState } from "react";
import { Reveal } from "@/animations/Reveal";
import { skillGroups, usedIn } from "@/data/profile";
import { SheetHead } from "../Sheet";

/**
 * Evidence matrix: every tool from the CV, cross-referenced against the
 * roles and projects on this site where it was actually used.
 */
const contexts = [
  { key: "EY · Data & AI", code: "E1", name: "EY — Data & AI Consultant" },
  { key: "EY · NLP & CRM", code: "E2", name: "EY — NLP & CRM Data Analyst" },
  { key: "VARJAK", code: "V1", name: "VARJAK — Web Developer" },
  { key: "AgriNovaIQ", code: "P1", name: "AgriNovaIQ" },
  { key: "LegisSearch", code: "P2", name: "LegisSearch" },
  { key: "DeepEmotion", code: "P3", name: "DeepEmotion" },
  { key: "Cause or Coincidence", code: "P4", name: "Cause or Coincidence" },
  { key: "The Power of the Picture", code: "P5", name: "The Power of the Picture" },
  { key: "What a Listing Is Worth", code: "P6", name: "What a Listing Is Worth" },
  { key: "Small Model, Right Tools", code: "P7", name: "Small Model, Right Tools" },
];

export function MatrixA() {
  const rows = useMemo(
    () =>
      skillGroups.map((g) => ({
        group: g.name,
        tools: g.items.map((t) => ({ name: t, used: new Set(usedIn(t)) })),
      })),
    [],
  );
  const [col, setCol] = useState<string | null>(null);
  const onRecord = rows.flatMap((r) => r.tools.filter((t) => t.used.size === 0).map((t) => t.name));

  return (
    <section id="toolkit" aria-label="Technical skills" className="relative px-5 py-28 md:px-10 md:py-40">
      <SheetHead sheet="A-401" title="Evidence matrix" note="Toolkit · where each tool was actually used" />

      <div className="mt-16 grid grid-cols-12 gap-x-4 gap-y-10 md:mt-24">
        {/* Legend */}
        <Reveal className="col-span-12 lg:col-span-3">
          <p className="label text-signal">Legend</p>
          <ul className="mt-3 border-t border-ink/40">
            {contexts.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  aria-pressed={col === c.key}
                  // Hover only for a real mouse: touch devices fire synthetic
                  // mouse leave events after a tap, which would undo it.
                  onPointerEnter={(e) => e.pointerType === "mouse" && setCol(c.key)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setCol(null)}
                  onFocus={() => setCol(c.key)}
                  onBlur={() => setCol(null)}
                  onClick={() => setCol(c.key)}
                  className={`grid w-full grid-cols-[2.5rem_1fr] border-b border-ink/20 py-2.5 text-left transition-colors ${col === c.key ? "text-signal" : ""}`}
                >
                  <span className="label pt-0.5 text-signal">{c.code}</span>
                  <span className="text-sm">{c.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="label mt-4 leading-5 text-graphite">● used · select a column to trace it</p>
        </Reveal>

        {/* Matrix */}
        <Reveal className="col-span-12 overflow-x-auto lg:col-span-9">
          <table className="w-full min-w-[300px] border-collapse text-left">
            <caption className="sr-only">Tools by role and project where they were used</caption>
            <thead>
              <tr className="border-b border-ink/40">
                <th scope="col" className="label py-2 font-normal text-graphite">Tool</th>
                {contexts.map((c) => (
                  <th
                    key={c.code}
                    scope="col"
                    title={c.name}
                    className={`label w-9 py-2 text-center font-normal sm:w-14 ${col === c.key ? "text-signal" : "text-graphite"}`}
                  >
                    <abbr title={c.name} className="no-underline">
                      {c.code}
                    </abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Fragment key={r.group}>
                  <tr>
                    <th colSpan={contexts.length + 1} scope="colgroup" className="label pt-6 pb-2 text-left font-normal text-signal">
                      {r.group}
                    </th>
                  </tr>
                  {r.tools
                    .filter((t) => t.used.size > 0)
                    .map((t) => {
                      const lit = col !== null && t.used.has(col);
                      return (
                        <tr key={t.name} className={`border-b border-ink/15 transition-colors hover:bg-ink/[0.04] ${lit ? "bg-signal/10" : ""}`}>
                          <th scope="row" className={`py-1.5 pr-2 text-left font-normal ${col !== null && !lit ? "text-ink/55" : ""}`}>
                            {t.name}
                          </th>
                          {contexts.map((c) => {
                            const on = t.used.has(c.key);
                            return (
                              <td key={c.code} className={`text-center ${col === c.key ? "bg-signal/[0.06]" : ""}`}>
                                {on ? (
                                  <span className={on && (col === null || col === c.key) ? "text-signal" : "text-ink/50"}>
                                    ●<span className="sr-only"> used in {c.name}</span>
                                  </span>
                                ) : (
                                  <span aria-hidden className="text-ink/20">·</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>

      <Reveal className="mt-14 grid grid-cols-12 gap-x-4">
        <div className="col-span-12 border-t border-ink/40 pt-4 lg:col-span-9 lg:col-start-4">
          <p className="label text-signal">Also on record (CV)</p>
          <p className="mt-3 font-serif text-[clamp(1.2rem,1.8vw,1.6rem)] leading-snug tracking-tight text-ink/85">{onRecord.join("  /  ")}</p>
          <p className="label mt-3 text-graphite">Listed on my CV, but not part of the work shown on this site.</p>
        </div>
      </Reveal>
    </section>
  );
}
