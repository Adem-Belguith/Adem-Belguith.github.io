import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Lines, Reveal } from "@/animations/Reveal";
import { agentLabel, agentRecords, crew, findings, mine, plan, roleOrder, renumbered, roles, runDate, runNo, sheets, steps, theirs, type Finding } from "@/data/buildTrace";
import { person } from "@/data/profile";
import { DraftingGrid, Frame, SheetHead, TitleBlock } from "@/site/Sheet";
import { toolName, toolSvg } from "@/site/tools";

export const metadata: Metadata = {
  alternates: { canonical: "/build" },
  title: `The agent run behind this site | ${person.firstName} ${person.lastName}`,
  description: "A crew of real Claude Code agents checked this portfolio sheet by sheet. Every check, every finding, every decision and every fix, from their records.",
};

const red = roles.review.color;
const green = roles.build.color;
const fmtDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const checks = steps.filter((s) => s.kind === "check");
const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const auditorsWord = words[crew.filter((a) => a.role !== "lead" && a.role !== "build").length] ?? "several";
const auditors = crew.filter((a) => a.role !== "lead" && a.role !== "build");
const auditorParts = roleOrder
  .map((r) => [r, auditors.filter((a) => a.role === r).length] as const)
  .filter(([, n]) => n > 0)
  .map(([r, n]) => (n > 1 ? `${words[n] ?? n} ${r}` : r));
const auditorList = auditorParts.length > 1 ? `${auditorParts.slice(0, -1).join(", ")} and ${auditorParts[auditorParts.length - 1]}` : auditorParts.join("");
const byBuild = findings.filter((f) => f.commit && f.fixedBy !== "lead").length;
const byLead = findings.filter((f) => f.commit && f.fixedBy === "lead").length;
const fixPhrase = byLead
  ? `The build agent fixed ${words[byBuild] ?? byBuild} of the accepted ones and the lead fixed the other ${words[byLead] ?? byLead}.`
  : `The build agent fixed all ${words[byBuild] ?? byBuild} of the accepted ones.`;
const runSheets = sheets.filter((sh) => steps.some((s) => s.sheet === sh.code));
const sheetsPhrase = runSheets.length === sheets.length ? "every sheet" : `sheets ${runSheets.map((sh) => sh.code).join(" and ")}`;
const fixedCount = new Set(findings.filter((f) => f.commit).map((f) => f.commit)).size;
const held = findings.filter((f) => f.decision === "held");
const rejected = findings.filter((f) => f.decision === "rejected");
const decisionColor = { accepted: green, rejected: "var(--color-graphite)", held: "var(--color-signal)" } as const;
const decisionWord = { accepted: "Accepted", rejected: "Rejected", held: "Held for Adem" } as const;

function FindingRow({ f }: { f: Finding }) {
  return (
    <li className="grid grid-cols-[7.5rem_1fr] gap-x-4 border-b border-ink/15 py-4 md:grid-cols-[9.5rem_1fr]">
      <span className="label pt-0.5" style={{ color: red }}>
        Found · {agentLabel(f.agent)}
      </span>
      <div className="space-y-2">
        <p className="leading-relaxed">{f.text.replace(/\.$/, "")}</p>
        <p className="text-sm leading-relaxed text-ink/75">
          <span className="label mr-2" style={{ color: decisionColor[f.decision] }}>
            Lead · {decisionWord[f.decision]}
          </span>
          {f.reason}
        </p>
        {f.commit && (
          <p className="text-sm leading-relaxed text-ink/75">
            <span className="label mr-2" style={{ color: green }}>
              Fixed · {agentLabel(f.fixedBy ?? "build-01")}
            </span>
            {f.fixed}
            <span className="label ml-2 text-[0.62rem] text-graphite">commit {f.commit}</span>
          </p>
        )}
      </div>
    </li>
  );
}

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
        <SheetHead sheet="B-000" title="The agent run" note={`Run ${runNo} · ${fmtDate(runDate)}`} />

        <h1 className="arch-display mt-14 text-[clamp(3rem,9vw,9rem)]">
          <Lines lines={["The agent run", <span key="b">behind this site<span className="text-signal">.</span></span>]} />
        </h1>
        <Reveal className="mt-10 grid grid-cols-12 gap-x-4">
          <p className="col-span-12 font-serif text-[clamp(1.4rem,2.4vw,2.2rem)] leading-[1.15] tracking-tight md:col-span-8">
            This site is checked by a crew of real Claude Code agents, defined in its own repo. In run {runNo}, {auditorsWord} of them went over{" "}
            {sheetsPhrase} at the same time. The lead decided on every finding, and the accepted ones were fixed, one commit per fix.
          </p>
        </Reveal>

        <Reveal className="mt-14">
          <TitleBlock
            cells={[
              { k: "Run", v: runNo },
              { k: "Agents", v: String(crew.length) },
              { k: "Checks", v: String(checks.length) },
              { k: "Findings", v: String(findings.length) },
              { k: "Fixed · commits", v: String(fixedCount) },
              { k: "Date", v: fmtDate(runDate) },
            ]}
          />
        </Reveal>

        <Reveal>
          <p className="mt-6 max-w-4xl text-sm leading-relaxed text-graphite">
            The projects were put in a new order after this run, so the notes below use the old plate numbers:{" "}
            {renumbered.map((x) => `${x.was} is now ${x.now} (${x.title})`).join(", ")}.
          </p>
        </Reveal>

        {/* Ribbon: one row per sheet, one mark per recorded step */}
        <section aria-label="The run, sheet by sheet" className="mt-24">
          <SheetHead sheet="B-101" title="The run, sheet by sheet" note="One mark per step · red: a finding · green: a fix" />
          <Reveal className="mt-10">
            <Frame>
              <ol className="space-y-3 p-5">
                {sheets.map((sh) => (
                  <li key={sh.id} className="grid grid-cols-12 items-center gap-x-4">
                    <a href={`#sheet-${sh.code}`} className="label col-span-4 text-graphite hover:text-ink md:col-span-2">
                      <span className="text-signal">{sh.code}</span> {sh.name}
                    </a>
                    <span className="col-span-8 flex flex-wrap items-center gap-1.5 md:col-span-10">
                      {!runSheets.includes(sh) && <span className="label text-[0.62rem] text-graphite/70">Not in this run</span>}
                      {steps
                        .filter((s) => s.sheet === sh.code && (s.kind === "check" || s.kind === "found" || s.kind === "fixed"))
                        .map((s, i) => (
                          <span
                            key={i}
                            title={`${agentLabel(s.agent)} · ${s.kind}: ${s.text}`}
                            className={`block h-6 ${s.kind === "check" ? "w-10 md:w-14" : "w-3"}`}
                            style={{ background: s.kind === "found" ? red : s.kind === "fixed" ? green : roles[s.role].color, opacity: s.kind === "check" ? 0.8 : 1 }}
                          />
                        ))}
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

        {/* The crew that ran */}
        <section aria-label="The crew" className="mt-28">
          <SheetHead sheet="B-201" title="The crew" note={`${crew.length} agents in run ${runNo}`} />
          <div className="mt-10 grid grid-cols-12 gap-x-4 gap-y-6">
            <Reveal className="col-span-12 lg:col-span-4">
              <span className="block [&>svg]:size-12" dangerouslySetInnerHTML={{ __html: toolSvg("lead", roles.lead.color) }} />
              <p className="label mt-4" style={{ color: roles.lead.color }}>
                Lead · {toolName.lead}
              </p>
              <p className="arch-display mt-3 text-5xl">The lead</p>
              <p className="mt-3 max-w-sm leading-relaxed text-graphite">
                The main Claude Code session, run with the /crew command. It plans the run, starts the agents at once, reads their
                records and decides on every finding.
              </p>
              <ol className="mt-6 max-w-sm border-t border-ink/30">
                {plan.map((p, i) => (
                  <li key={p} className="flex gap-3 border-b border-ink/15 py-2 text-sm leading-snug">
                    <span className="label text-graphite">{String(i + 1).padStart(2, "0")}</span>
                    {p}
                  </li>
                ))}
              </ol>
            </Reveal>
            <ul className="col-span-12 border-t border-ink/40 lg:col-span-8">
              {crew
                .filter((c) => c.role !== "lead")
                .map((c, i) => {
                  const rec = agentRecords.find((a) => a.id === c.id)!;
                  return (
                    <Reveal as="li" key={c.id} delay={i * 0.05} className="grid grid-cols-12 items-start gap-x-4 gap-y-2 border-b border-ink/20 py-4">
                      <span className="col-span-12 flex items-center gap-3 sm:col-span-4">
                        <span className="shrink-0 [&>svg]:size-8" dangerouslySetInnerHTML={{ __html: toolSvg(c.role, roles[c.role].color) }} />
                        <span>
                          <span className="block text-lg font-medium tracking-tight">{c.label}</span>
                          <span className="label block text-[0.6rem]" style={{ color: roles[c.role].color }}>
                            {roles[c.role].agentFile} · {toolName[c.role]}
                          </span>
                        </span>
                      </span>
                      <span className="col-span-12 leading-relaxed text-ink/80 sm:col-span-5">{c.scope}</span>
                      <span className="label col-span-12 flex gap-3 text-[0.62rem] text-graphite sm:col-span-3 sm:justify-end">
                        {rec.checks > 0 && <span>{rec.checks} checks</span>}
                        {rec.found > 0 && <span style={{ color: red }}>{rec.found} found</span>}
                        {rec.fixed > 0 && <span style={{ color: green }}>{rec.fixed} fixed</span>}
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
              { k: "The agents · Claude Code", t: "Checks and fixes", items: theirs, c: green },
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

        {/* Every step, sheet by sheet */}
        <section aria-label="Every step" className="mt-28">
          <SheetHead
            sheet="B-401"
            title="Every step"
            note={`${checks.length} checks · ${findings.length} findings · ${rejected.length} rejected · ${held.length} held`}
          />
          <div className="mt-10 space-y-14">
            {runSheets.map((sh) => {
              const own = checks.filter((s) => s.sheet === sh.code);
              const found = findings.filter((f) => f.sheet === sh.code);
              return (
                <div key={sh.id} id={`sheet-${sh.code}`} className="grid scroll-mt-24 grid-cols-12 gap-x-4 gap-y-4">
                  <Reveal className="col-span-12 lg:col-span-3">
                    <p className="label text-signal">{sh.code}</p>
                    <p className="arch-display mt-2 text-3xl normal-case tracking-[-0.03em]">{sh.name}</p>
                    <p className="label mt-3 text-[0.62rem] text-graphite">
                      {own.length} checks{found.length ? ` · ${found.length} found` : " · nothing to fix"}
                    </p>
                  </Reveal>
                  <ol className="col-span-12 border-t border-ink/40 lg:col-span-9">
                    {own.map((s, i) => (
                      <li key={i} className="grid grid-cols-[7.5rem_1fr] items-baseline gap-x-4 border-b border-ink/15 py-3 md:grid-cols-[9.5rem_1fr]">
                        <span className="label" style={{ color: roles[s.role].color }}>
                          {agentLabel(s.agent)}
                        </span>
                        <span className="leading-relaxed">{s.text}</span>
                      </li>
                    ))}
                    {found.map((f) => (
                      <FindingRow key={f.id} f={f} />
                    ))}
                  </ol>
                </div>
              );
            })}
            {runSheets.length < sheets.length && (
              <p className="label text-graphite">
                Not in run {runNo}:{" "}
                {sheets
                  .filter((sh) => !runSheets.includes(sh))
                  .map((sh) => `${sh.code} ${sh.name}`)
                  .join(" · ")}
              </p>
            )}
          </div>
        </section>

        {/* How it was recorded */}
        <section aria-label="How it was recorded" className="mt-28">
          <SheetHead sheet="B-501" title="How it was recorded" note="What is real and what is drawn" />
          <Reveal className="mt-10 grid grid-cols-12 gap-x-4">
            <div className="col-span-12 space-y-4 text-lg leading-relaxed text-ink/85 md:col-span-8">
              <p>
                The crew is real. Each agent is a Claude Code subagent defined in this site&apos;s repo, and they all follow one written
                protocol. In run {runNo}, the lead started {auditorList} agents at the same time, each with
                its own sheets to check, and each wrote down what it checked and what it found.
              </p>
              <p>
                The lead read those records and accepted, rejected or held every finding. {fixPhrase} Each fix is its own git commit, tagged with the
                finding it closes. A script merges the records and the commits into the
                data behind this page and the homepage replay, so nothing here is written by hand.
              </p>
              <p>
                What is drawn: in the replay on the homepage, the sheets fill in as the agents pass over them, and the paths their tools
                take across the screen are a visualisation. The site itself was built earlier with Claude Code. The notes, findings and
                fixes are exactly what the agents recorded.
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
