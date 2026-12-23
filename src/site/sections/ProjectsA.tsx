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

const [agri, legis, emotion, cause, picture, worth, tools] = projects;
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
        <p className="label text-signal">Brief</p>
        <p className={`mt-3 font-serif leading-[1.3] tracking-tight ${compact ? "text-xl" : "text-[1.4rem]"}`}>{p.problem}</p>
      </div>
      <div>
        <p className="label text-signal">Specification — what I built</p>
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

function Outcomes({ items, cols = 2 }: { items: Project["outcomes"]; cols?: 2 | 4 }) {
  return (
    <dl className={`grid grid-cols-2 border-l border-t border-ink/40 ${cols === 4 ? "md:grid-cols-4" : ""}`}>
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
      <SheetHead sheet="A-301 — A-307" title="Selected systems" note="Projects · 7 plates · 2025 — 2026" />

      {/* A-301 AgriNovaIQ: drawing left, outcomes schedule right, spec below */}
      <article className="scroll-mt-20 mt-20 md:mt-28" id={agri.id} aria-label={agri.title}>
        <Strip p={agri} />
        <Title p={agri} />
        <div className="mt-12 grid grid-cols-12 gap-x-4 gap-y-12">
          <Reveal className="col-span-12 lg:col-span-6">
            <Frame label="fig. A-301">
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

      {/* A-302 LegisSearch: interactive figure spans the sheet */}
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
          <Frame label="fig. A-302 — interactive">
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

      {/* A-303 DeepEmotion: compact, mirrored */}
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
              <Frame label="fig. A-303">
                <FusionDiagram />
              </Frame>
            </Reveal>
            <Reveal>
              <Outcomes items={emotion.outcomes} />
            </Reveal>
          </div>
        </div>
      </article>

      {/* A-304 Cause or Coincidence: two-line title, figure + outcomes beside the spec */}
      <article className="scroll-mt-20 mt-32 md:mt-44" id={cause.id} aria-label={cause.title}>
        <Strip p={cause} />
        <h3 className="arch-display mt-8 text-[clamp(2.6rem,7.5vw,7.5rem)]">
          <Lines lines={[<ScrollFill key="a">Cause or</ScrollFill>, <ScrollFill key="b">Coincidence</ScrollFill>]} />
        </h3>
        <Reveal>
          <p className="mt-6 max-w-xl font-serif text-2xl leading-tight tracking-tight italic text-graphite">
            Telling what a product really did apart from who happened to use it.
          </p>
        </Reveal>
        <div className="mt-12 grid grid-cols-12 gap-x-4 gap-y-12">
          <div className="col-span-12 space-y-12 lg:col-span-6">
            <Reveal>
              <Frame label="fig. A-304">
                <EffectGap />
              </Frame>
            </Reveal>
            <Reveal>
              <Outcomes items={cause.outcomes} />
            </Reveal>
          </div>
          <Reveal className="col-span-12 lg:col-span-5 lg:col-start-8">
            <Spec p={cause} />
          </Reveal>
        </div>
      </article>

      {/* A-305 The Power of the Picture: mirrors A-304, spec left, figure + outcomes right */}
      <article className="scroll-mt-20 mt-32 md:mt-44" id={picture.id} aria-label={picture.title}>
        <Strip p={picture} />
        <h3 className="arch-display mt-8 text-[clamp(2.6rem,7.5vw,7.5rem)]">
          <Lines lines={[<ScrollFill key="a">The Power of</ScrollFill>, <ScrollFill key="b">the Picture</ScrollFill>]} />
        </h3>
        <Reveal>
          <p className="mt-6 max-w-xl font-serif text-2xl leading-tight tracking-tight italic text-graphite">
            Picking the picture each viewer sees, and knowing when it is worth doing.
          </p>
        </Reveal>
        <div className="mt-12 grid grid-cols-12 gap-x-4 gap-y-12">
          <Reveal className="col-span-12 lg:col-span-5">
            <Spec p={picture} />
          </Reveal>
          <div className="col-span-12 space-y-12 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <Frame label="fig. A-305">
                <PicturePicks />
              </Frame>
            </Reveal>
            <Reveal>
              <Outcomes items={picture.outcomes} />
            </Reveal>
            <Reveal>
              <p className="label leading-6 text-graphite">
                On real clicks, with little known about each shopper, one well-chosen item still won: per-person
                picks only pay when you know the viewer&apos;s taste.
              </p>
            </Reveal>
          </div>
        </div>
      </article>

      {/* A-306 What a Listing Is Worth: like A-304, figure + outcomes left, spec right */}
      <article className="scroll-mt-20 mt-32 md:mt-44" id={worth.id} aria-label={worth.title}>
        <Strip p={worth} />
        <h3 className="arch-display mt-8 text-[clamp(2.6rem,7.5vw,7.5rem)]">
          <Lines lines={[<ScrollFill key="a">What a Listing</ScrollFill>, <ScrollFill key="b">Is Worth</ScrollFill>]} />
        </h3>
        <Reveal>
          <p className="mt-6 max-w-xl font-serif text-2xl leading-tight tracking-tight italic text-graphite">
            Turning where a place is, what it is and how it looks into one honest price.
          </p>
        </Reveal>
        <div className="mt-12 grid grid-cols-12 gap-x-4 gap-y-12">
          <div className="col-span-12 space-y-12 lg:col-span-6">
            <Reveal>
              <Frame label="fig. A-306">
                <ValueSteps />
              </Frame>
            </Reveal>
            <Reveal>
              <Outcomes items={worth.outcomes} />
            </Reveal>
            <Reveal>
              <p className="label leading-6 text-graphite">
                Size and location set about 70% of a listing&apos;s value. The main photo comes next, ahead of the
                reviews and the host put together.
              </p>
            </Reveal>
          </div>
          <Reveal className="col-span-12 lg:col-span-5 lg:col-start-8">
            <Spec p={worth} />
          </Reveal>
        </div>
      </article>

      {/* A-307 Small Model, Right Tools: mirrors A-306, spec left, figure + outcomes right */}
      <article className="scroll-mt-20 mt-32 md:mt-44" id={tools.id} aria-label={tools.title}>
        <Strip p={tools} />
        <h3 className="arch-display mt-8 text-[clamp(2.6rem,7.5vw,7.5rem)]">
          <Lines lines={[<ScrollFill key="a">Small Model,</ScrollFill>, <ScrollFill key="b">Right Tools</ScrollFill>]} />
        </h3>
        <Reveal>
          <p className="mt-6 max-w-xl font-serif text-2xl leading-tight tracking-tight italic text-graphite">
            Giving a small model well-defined tools instead of a bigger brain.
          </p>
        </Reveal>
        <div className="mt-12 grid grid-cols-12 gap-x-4 gap-y-12">
          <Reveal className="col-span-12 lg:col-span-5">
            <Spec p={tools} />
          </Reveal>
          <div className="col-span-12 space-y-12 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <Frame label="fig. A-307">
                <ToolsGap />
              </Frame>
            </Reveal>
            <Reveal>
              <Outcomes items={tools.outcomes} />
            </Reveal>
            <Reveal>
              <p className="label leading-6 text-graphite">
                The tools made each step reliable, not the chain of steps. Questions that need several steps stayed the
                small model&apos;s weak spot, at half Haiku&apos;s score.
              </p>
            </Reveal>
          </div>
        </div>
      </article>
    </section>
  );
}
