import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Lines, Reveal } from "@/animations/Reveal";
import { crew, fixes, mine, roleOrder, roles, sheets, theirs, trace } from "@/data/buildTrace";
import { person } from "@/data/profile";
import { DraftingGrid, Frame, SheetHead, TitleBlock } from "@/site/Sheet";
import { toolName, toolSvg } from "@/site/tools";

export const metadata: Metadata = {
  title: `The agent run behind this site | ${person.firstName} ${person.lastName}`,
  description: "How this portfolio was built with Claude Code: every sheet, every step, the crew of agents and the problems review caught.",
};

// Step numbers in reading order, so the ribbon can link to each one.
const numbered = trace.map((s, i) => ({ ...s, n: i + 1 }));
const fixedOn = new Set(fixes.map((f) => f.sec));
const kinds = roleOrder.filter((r) => r !== "lead");

export default function BuildPage() {
  return (
    <>
      <DraftingGrid />
      <header className="fixed inset-x-0 top-0 z-50 border-b border-rule bg-paper/95">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 md:px-10">
          <Link href="/" className="label -my-3 py-3">
            A—B <span className="opacity-60">/ Digital Architect</span>
          </Link>
          <Link href="/" className="label link-underline -my-3 py-3">
            ← Back to the site
          </Link>
        </div>
      </header>

      <main id="main" className="relative z-10 mx-auto max-w-[1600px] overflow-x-clip px-5 pt-28 pb-10 md:px-10">
        <SheetHead sheet="B-000" title="The agent run" note="How this site was built with Claude Code" />

        <h1 className="arch-display mt-14 text-[clamp(3rem,9vw,9rem)]">
          <Lines lines={["The agent run", <span key="b">behind this site<span className="text-signal">.</span></span>]} />
        </h1>
        <Reveal className="mt-10 grid grid-cols-12 gap-x-4">
          <p className="col-span-12 font-serif text-[clamp(1.4rem,2.4vw,2.2rem)] leading-[1.15] tracking-tight md:col-span-8">
            I set the direction. A crew of agents, led by one orchestrator, drew this portfolio sheet by sheet. Here is every step,
            every agent, and every problem review caught on the way.
          </p>
        </Reveal>

        <Reveal className="mt-14">
          <TitleBlock
            cells={[
              { k: "Sheets", v: String(sheets.length) },
              { k: "Steps", v: String(trace.length) },
              { k: "Agents", v: String(crew.length) },
              { k: "Kinds of work", v: String(roleOrder.length) },
              { k: "Issues caught · fixed", v: `${fixes.length} · ${fixes.length}` },
              { k: "Built", v: "2 — 11 Dec 2026" },
            ]}
          />
        </Reveal>

        {/* Ribbon: one row per sheet, one mark per step */}
        <section aria-label="Ribbon of steps" className="mt-24">
          <SheetHead sheet="B-101" title="The run, sheet by sheet" note="One mark per step · red: a problem was caught there" />
          <Reveal className="mt-10">
            <Frame>
              <ol className="space-y-3 p-5">
                {sheets.map((sh) => (
                  <li key={sh.id} className="grid grid-cols-12 items-center gap-x-4">
                    <span className="label col-span-4 text-graphite md:col-span-2">
                      <span className="text-signal">{sh.code}</span> {sh.name}
                    </span>
                    <span className="col-span-8 flex flex-wrap items-center gap-1.5 md:col-span-10">
                      {numbered
                        .filter((s) => s.sec === sh.id)
                        .map((s) => (
                          <a
                            key={s.n}
                            href={`#step-${s.n}`}
                            title={`${String(s.n).padStart(2, "0")} · ${roles[s.role].name}: ${s.text}`}
                            className="block h-6 w-10 transition-transform hover:-translate-y-0.5 md:w-14"
                            style={{ background: roles[s.role].color, opacity: 0.85 }}
                          />
                        ))}
                      {fixedOn.has(sh.id) && <span className="ml-1 block h-6 w-1.5 bg-[#ff7b6b]" title="A problem was caught and fixed on this sheet" />}
                    </span>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-ink/20 px-5 py-3">
                {roleOrder.map((r) => (
                  <span key={r} className="label flex items-center gap-2 text-[0.62rem] text-graphite">
                    <span className="[&>svg]:size-5" dangerouslySetInnerHTML={{ __html: toolSvg(r, roles[r].color) }} />
                    {roles[r].name} · {toolName[r]}
                  </span>
                ))}
              </div>
            </Frame>
          </Reveal>
        </section>

        {/* The crew */}
        <section aria-label="The crew" className="mt-28">
          <SheetHead sheet="B-201" title="The crew" note={`${crew.length} agents · ${roleOrder.length} kinds of work`} />
          <div className="mt-10 grid grid-cols-12 gap-x-4 gap-y-6">
            <Reveal className="col-span-12 lg:col-span-4">
              <span className="block [&>svg]:size-12" dangerouslySetInnerHTML={{ __html: toolSvg("lead", roles.lead.color) }} />
              <p className="label mt-4" style={{ color: roles.lead.color }}>
                Lead agent · {toolName.lead}
              </p>
              <p className="arch-display mt-3 text-5xl">{roles.lead.name}</p>
              <p className="mt-3 max-w-sm leading-relaxed text-graphite">
                Reads my brief, splits it into sheets, hands each part to the right agent and puts the results together.
              </p>
            </Reveal>
            <ul className="col-span-12 border-t border-ink/40 lg:col-span-8">
              {kinds.map((r, i) => {
                const team = crew.filter((c) => c.role === r);
                return (
                  <Reveal as="li" key={r} delay={i * 0.05} className="grid grid-cols-12 items-center gap-x-4 border-b border-ink/20 py-4">
                    <span className="col-span-12 flex items-center gap-3 sm:col-span-3">
                      <span className="shrink-0 [&>svg]:size-8" dangerouslySetInnerHTML={{ __html: toolSvg(r, roles[r].color) }} />
                      <span>
                        <span className="block text-lg font-medium tracking-tight">{roles[r].name}</span>
                        <span className="label block text-[0.6rem]" style={{ color: roles[r].color }}>
                          {toolName[r]}
                        </span>
                      </span>
                    </span>
                    <span className="col-span-12 leading-relaxed text-ink/80 sm:col-span-5">{roles[r].does}</span>
                    <span className="col-span-12 mt-2 flex gap-1.5 sm:col-span-4 sm:mt-0 sm:justify-end">
                      {team.map((a, k) => (
                        <span key={a.id} className="label border px-2 py-1 text-[0.62rem]" style={{ borderColor: roles[r].color, color: roles[r].color }}>
                          {String(k + 1).padStart(2, "0")}
                        </span>
                      ))}
                    </span>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Me vs the agents */}
        <section aria-label="What I did and what the agents did" className="mt-28">
          <SheetHead sheet="B-301" title="What I did vs what the agents did" note="Direction from me, the work from the crew" />
          <div className="mt-10 grid grid-cols-12 gap-x-4 gap-y-8">
            {[
              { k: "Me · Adem", t: "Direction and decisions", items: mine, c: "var(--color-signal)" },
              { k: "The agents · Claude Code", t: "Research, build and checks", items: theirs, c: roles.build.color },
            ].map((col, i) => (
              <Reveal key={col.k} delay={i * 0.08} className="col-span-12 md:col-span-6">
                <Frame className="h-full">
                  <div className="h-full p-6">
                    <p className="label" style={{ color: col.c }}>
                      {col.k}
                    </p>
                    <p className="arch-display mt-3 text-3xl normal-case tracking-[-0.03em]">{col.t}</p>
                    <ul className="mt-6 border-t border-ink/25">
                      {col.items.map((it) => (
                        <li key={it} className="border-b border-ink/15 py-3 leading-relaxed">
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Frame>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Issues review caught */}
        <section aria-label="Problems review caught" className="mt-28">
          <SheetHead sheet="B-401" title="Caught in review" note={`${fixes.length} real problems · all fixed`} />
          <Reveal className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-y border-ink/40">
                  <th scope="col" className="label w-28 py-2 font-normal text-graphite">When</th>
                  <th scope="col" className="label w-24 py-2 font-normal text-graphite">Sheet</th>
                  <th scope="col" className="label py-2 font-normal" style={{ color: roles.review.color }}>
                    Found
                  </th>
                  <th scope="col" className="label py-2 font-normal" style={{ color: roles.build.color }}>
                    Fixed
                  </th>
                </tr>
              </thead>
              <tbody>
                {fixes.map((f) => (
                  <tr key={f.found} className="border-b border-ink/20 align-top">
                    <td className="label py-4 text-graphite">{f.when}</td>
                    <td className="label py-4 text-signal">{sheets.find((s) => s.id === f.sec)?.code}</td>
                    <td className="py-4 pr-6 leading-relaxed">{f.found}</td>
                    <td className="py-4 leading-relaxed text-ink/80">{f.fixed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </section>

        {/* Every step */}
        <section aria-label="Every step" className="mt-28">
          <SheetHead sheet="B-501" title="Every step" note={`${trace.length} steps in order`} />
          <div className="mt-10 space-y-14">
            {sheets.map((sh) => (
              <div key={sh.id} className="grid grid-cols-12 gap-x-4 gap-y-4">
                <Reveal className="col-span-12 lg:col-span-3">
                  <p className="label text-signal">{sh.code}</p>
                  <p className="arch-display mt-2 text-3xl normal-case tracking-[-0.03em]">{sh.name}</p>
                </Reveal>
                <ol className="col-span-12 border-t border-ink/40 lg:col-span-9">
                  {numbered
                    .filter((s) => s.sec === sh.id)
                    .map((s) => (
                      <li key={s.n} id={`step-${s.n}`} className="grid scroll-mt-24 grid-cols-[3rem_10.5rem_1fr] items-baseline border-b border-ink/15 py-3 target:bg-signal/10">
                        <span className="label text-graphite">{String(s.n).padStart(2, "0")}</span>
                        <span className="label" style={{ color: roles[s.role].color }}>
                          {roles[s.role].name}
                        </span>
                        <span className="leading-relaxed">
                          {s.text}
                          {s.stamp && <span className="label ml-2 text-[0.6rem] text-[#ff7b6b]">· stamped</span>}
                        </span>
                      </li>
                    ))}
                  {fixes
                    .filter((f) => f.sec === sh.id)
                    .map((f) => (
                      <li key={f.found} className="grid grid-cols-[3rem_10.5rem_1fr] items-baseline border-b border-ink/15 py-3">
                        <span className="label text-[#ff7b6b]">!</span>
                        <span className="label text-[#ff7b6b]">Review → Build</span>
                        <span className="leading-relaxed">
                          {f.found}. <span className="text-ink/70">Fixed: {f.fixed}.</span>
                        </span>
                      </li>
                    ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* How it was recorded */}
        <section aria-label="How it was recorded" className="mt-28">
          <SheetHead sheet="B-601" title="How it was recorded" note="What is real and what is drawn" />
          <Reveal className="mt-10 grid grid-cols-12 gap-x-4">
            <div className="col-span-12 space-y-4 text-lg leading-relaxed text-ink/85 md:col-span-8">
              <p>
                This site was built with Claude Code between 2 and 11 December 2026. The steps above are a condensed account of that
                work, sheet by sheet, and the problems in “Caught in review” come from the project&apos;s history.
              </p>
              <p>
                The crew is how the work is shown. In practice one main agent moved through research, design, build, copy and review,
                handing some reading to helper agents. The replay on the homepage draws that as thirteen agents, and their cursor paths are a
                visualisation, not a recording.
              </p>
            </div>
          </Reveal>
        </section>

        {/* Get in touch */}
        <Reveal className="mt-28">
          <div className="border border-ink/40 bg-paper-deep px-6 py-14 text-center md:py-20">
            <p className="label text-signal">{person.firstName} {person.lastName}</p>
            <p className="arch-display mt-5 text-[clamp(2.4rem,6vw,5.5rem)]">Want to talk about this work?</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a href={`mailto:${person.email}`} className="label group inline-flex items-center gap-2 bg-ink px-5 py-3 text-paper transition-colors hover:bg-signal">
                Get in touch <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
              <a href={person.cv} download className="label inline-flex items-center border border-ink/60 px-5 py-3 transition-colors hover:border-signal hover:text-signal">
                CV (PDF)
              </a>
              <Link href="/" className="label inline-flex items-center border border-ink/60 px-5 py-3 transition-colors hover:border-signal hover:text-signal">
                Back to the site
              </Link>
            </div>
          </div>
        </Reveal>
      </main>
    </>
  );
}
