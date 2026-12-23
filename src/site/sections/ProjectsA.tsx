import type { ReactNode } from "react";
import { Lines, Reveal } from "@/animations/Reveal";
import { Scramble, ScrollFill } from "@/animations/Scroll";
import { DocsToTable } from "@/components/projects/DocsToTable";
import { EffectGap } from "@/components/projects/EffectGap";
import { FusionDiagram } from "@/components/projects/FusionDiagram";
import { PicturePicks } from "@/components/projects/PicturePicks";
import { SimilarityGraph } from "@/components/projects/SimilarityGraph";
import { ToolsGap } from "@/components/projects/ToolsGap";
import { ValueSteps } from "@/components/projects/ValueSteps";
import { projects, type Project } from "@/data/profile";
import { Frame, SheetHead } from "../Sheet";

const [tools, worth, cause, picture, agri, legis, emotion] = projects;
const sheetNo = (p: Project) => `A-3${p.index}`;

/** Title strip across the top of each plate. */
function Strip({ p }: { p: Project }) {
  return (
    <div className="grid grid-cols-12 gap-x-4 border-y border-ink/40 py-2">
      <p className="label col-span-3 text-signal md:col-span-2">{sheetNo(p)}</p>
      <p className="label col-span-9 text-graphite md:col-span-7">{p.kind}</p>
      <p className="label col-span-12 text-graphite md:col-span-3 md:text-right">{p.year}</p>
    </div>
  );
}

function Spec({ p, compact = false }: { p: Project; compact?: boolean }) {
  return (
    <div className="space-y-8">
      <div>
        <p className="label text-signal">The problem</p>
        <p className={`mt-3 font-serif leading-[1.3] tracking-tight ${compact ? "text-xl" : "text-[1.4rem]"}`}>{p.problem}</p>
      </div>
      <div>
        <p className="label text-signal">What I built</p>
        <ol className="mt-3 border-t border-ink/25">
          {p.approach.map((a, i) => (
            <li key={i} className="grid grid-cols-[2.5rem_1fr] border-b border-ink/20 py-3 leading-relaxed">
              <span className="label pt-1 text-graphite">
                {p.index}.{i + 1}
              </span>
              <span>{a}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="label leading-6 text-graphite">{p.tools.join(" / ")}</p>
      {p.link && (
        <a href={p.link.href} className="label link-underline inline-block text-signal" target="_blank" rel="noreferrer">
          {p.link.label} ↗
        </a>
      )}
    </div>
  );
}

function Outcomes({ items }: { items: Project["outcomes"] }) {
  return (
    <dl className="grid grid-cols-2 border-l border-t border-ink/40">
      {items.map((m) => (
        <div key={m.label} className="border-b border-r border-ink/40 p-4">
          <dt className="sr-only">{m.label}</dt>
          <dd>
            <span className="arch-display block text-[clamp(1.9rem,3vw,2.9rem)] normal-case text-signal">
              <Scramble text={m.value} />
            </span>
            <span className="label mt-2 block text-graphite">{m.label}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A main project: figure and outcomes on one side, the story on the other. */
function Plate({ p, title, tagline, figure, note, flip = false }: { p: Project; title: string[]; tagline: string; figure: ReactNode; note?: ReactNode; flip?: boolean }) {
  return (
    <article className="scroll-mt-20 mt-32 first-of-type:mt-20 md:mt-44 md:first-of-type:mt-28" id={p.id} aria-label={p.title}>
      <Strip p={p} />
      <h3 className="arch-display mt-8 text-[clamp(2.6rem,7.5vw,7.5rem)]">
        <Lines lines={title.map((t) => <ScrollFill key={t}>{t}</ScrollFill>)} />
      </h3>
      <Reveal>
        <p className="mt-6 max-w-xl font-serif text-2xl leading-tight tracking-tight italic text-graphite">{tagline}</p>
      </Reveal>
      <div className="mt-12 grid grid-cols-12 gap-x-4 gap-y-12">
        <div className={`order-2 col-span-12 space-y-12 lg:col-span-6 ${flip ? "lg:col-start-7" : "lg:order-1"}`}>
          <Reveal>
            <Frame label={`fig. ${sheetNo(p)}`}>{figure}</Frame>
          </Reveal>
          <Reveal>
            <Outcomes items={p.outcomes} />
          </Reveal>
          {note && (
            <Reveal>
              <p className="label leading-6 text-graphite">{note}</p>
            </Reveal>
          )}
        </div>
        <Reveal className={`order-1 col-span-12 lg:col-span-5 ${flip ? "" : "lg:order-2 lg:col-start-8"}`}>
          <Spec p={p} />
        </Reveal>
      </div>
    </article>
  );
}

function Title({ p, children }: { p: Project; children?: ReactNode }) {
  return (
    <>
      <h3 className="arch-display mt-8 text-[clamp(3rem,9.5vw,9.5rem)]">
        <Lines lines={[<ScrollFill key="t">{p.title}</ScrollFill>]} />
      </h3>
      {children}
    </>
  );
}

export function ProjectsA() {
  return (
    <section id="systems" aria-label="Projects" className="relative px-5 py-28 md:px-10 md:py-40">
      <SheetHead sheet="A-301 — A-307" title="Projects" note="7 projects · 2025 — 2026" />

      <Plate p={tools} title={["Small Model,", "Right Tools"]} tagline="Giving a small model well-defined tools instead of a bigger brain." figure={<ToolsGap />} flip
        note={<>The tools made each step reliable, not the chain of steps. Questions that need several steps stayed the small model&apos;s weak spot, at half Haiku&apos;s score.</>}
      />
      <Plate p={worth} title={["What a Listing", "Is Worth"]} tagline="Turning where a place is, what it is and how it looks into one honest price." figure={<ValueSteps />}
        note={<>Size and location set about 70% of a listing&apos;s value. The main photo comes next, ahead of the reviews and the host put together.</>}
      />
      <Plate p={cause} title={["Cause or", "Coincidence"]} tagline="Telling what a product really did apart from who happened to use it." figure={<EffectGap />} flip />
      <Plate p={picture} title={["The Power of", "the Picture"]} tagline="Picking the picture each viewer sees, and knowing when it is worth doing." figure={<PicturePicks />}
        note={<>On real clicks, with little known about each shopper, one well-chosen item still won: per-person picks only pay when you know the viewer&apos;s taste.</>}
      />

      {/* A-305 AgriNovaIQ: drawing left, outcomes schedule right, spec below */}
      <article className="scroll-mt-20 mt-32 md:mt-44" id={agri.id} aria-label={agri.title}>
        <Strip p={agri} />
        <Title p={agri} />
        <div className="mt-12 grid grid-cols-12 gap-x-4 gap-y-12">
          <Reveal className="col-span-12 lg:col-span-6">
            <Frame label="fig. A-305">
              <DocsToTable />
            </Frame>
          </Reveal>
          <div className="col-span-12 space-y-12 lg:col-span-5 lg:col-start-8">
            <Reveal>
              <Outcomes items={agri.outcomes} />
            </Reveal>
            <Reveal>
              <Spec p={agri} />
            </Reveal>
          </div>
        </div>
      </article>

      {/* A-306 LegisSearch: interactive figure spans the sheet */}
      <article className="scroll-mt-20 mt-32 md:mt-44" id={legis.id} aria-label={legis.title}>
        <Strip p={legis} />
        <Title p={legis}>
          <Reveal>
            <p className="mt-6 max-w-xl font-serif text-2xl leading-tight tracking-tight italic text-graphite">
              Finding the right law by what it means, not by the words it happens to use.
            </p>
          </Reveal>
        </Title>
        <Reveal className="mt-12">
          <Frame label="fig. A-306 — interactive">
            <SimilarityGraph />
          </Frame>
        </Reveal>
        <div className="mt-14 grid grid-cols-12 gap-x-4 gap-y-12">
          <Reveal className="col-span-12 lg:col-span-5">
            <Outcomes items={legis.outcomes} />
          </Reveal>
          <Reveal className="col-span-12 lg:col-span-6 lg:col-start-7">
            <Spec p={legis} />
          </Reveal>
        </div>
      </article>

      {/* A-307 DeepEmotion: compact, mirrored */}
      <article className="scroll-mt-20 mt-32 md:mt-44" id={emotion.id} aria-label={emotion.title}>
        <Strip p={emotion} />
        <div className="grid grid-cols-12 gap-x-4 gap-y-12">
          <div className="col-span-12 lg:col-span-6">
            <h3 className="arch-display mt-8 text-[clamp(2.6rem,6.6vw,6.6rem)]">
              <Lines lines={[<ScrollFill key="t">{emotion.title}</ScrollFill>]} />
            </h3>
            <Reveal className="mt-10">
              <Spec p={emotion} compact />
            </Reveal>
          </div>
          <div className="col-span-12 space-y-10 lg:col-span-5 lg:col-start-8 lg:pt-10">
            <Reveal>
              <Frame label="fig. A-307">
                <FusionDiagram />
              </Frame>
            </Reveal>
            <Reveal>
              <Outcomes items={emotion.outcomes} />
            </Reveal>
          </div>
        </div>
      </article>
    </section>
  );
}
