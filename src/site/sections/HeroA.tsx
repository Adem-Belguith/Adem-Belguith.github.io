import { ArrowDown, ArrowUpRight } from "lucide-react";
import { AskButton, CoverAdem } from "@/assistant/Assistant";
import { person } from "@/data/profile";
import { AxonStack } from "../AxonStack";
import { TitleBlock } from "../Sheet";

export function HeroA() {
  return (
    <section id="top" aria-labelledby="hero-name" className="relative flex min-h-[100svh] flex-col px-5 pt-20 pb-6 md:px-10">
      <div className="fade-up grid grid-cols-12 gap-x-4 border-b border-ink/40 pb-3">
        <p className="label col-span-6 md:col-span-3">Sheet A-000 · Cover</p>
        <p className="label col-span-6 text-right text-graphite md:col-span-4 md:text-left">36.8065° N, 10.1815° E · Tunis</p>
        <p className="label col-span-12 mt-1 text-graphite md:col-span-5 md:mt-0 md:text-right">Computer Science Engineer — Data &amp; AI</p>
      </div>

      <div data-split className="grid flex-1 grid-cols-12 items-center gap-x-4 gap-y-10 py-10 lg:py-6">
        <div className="col-span-12 lg:col-span-7">
          <h1 id="hero-name" className="hero-depart arch-display text-[clamp(4rem,17vw,9.5rem)] lg:text-[min(10.6vw,9.6rem)]">
            <span className="block [overflow-x:visible] [overflow-y:clip]">
              <span className="rise block">{person.firstName}</span>
            </span>
            <span className="block [overflow-x:visible] [overflow-y:clip]">
              <span className="rise block" style={{ animationDelay: "0.12s" }}>
                {person.lastName}
                <span className="text-signal">.</span>
              </span>
            </span>
          </h1>
          <div className="fade-up mt-8 grid max-w-2xl grid-cols-12 gap-x-4 gap-y-5" style={{ animationDelay: "0.35s" }}>
            <p className="col-span-12 font-serif text-[clamp(1.5rem,2.4vw,2.2rem)] leading-[1.1] tracking-tight italic md:col-span-7">
              Data &amp; AI systems, built to leave the notebook.
            </p>
            <p className="col-span-12 text-[0.95rem] leading-relaxed text-graphite md:col-span-5">
              Computer science engineer specialised in data science and AI. Most recently Data &amp; AI Consultant at EY, Tunis.
              <a href="#deploy" className="link-underline mt-2 flex w-fit items-center gap-2 text-ink">
                <span aria-hidden className="size-2 rounded-full bg-signal" />
                {person.availability}
              </a>
            </p>
          </div>
        </div>
        <div className="fade-up col-span-12 mx-auto w-full max-w-[560px] lg:col-span-5" style={{ animationDelay: "0.2s" }}>
          <AxonStack />
        </div>
      </div>

      <div className="fade-up grid grid-cols-12 items-end gap-x-4 gap-y-4" style={{ animationDelay: "0.5s" }}>
        <div className="relative col-span-12 mt-40 lg:mt-0 xl:col-span-7">
          <CoverAdem />
          <TitleBlock
            cells={[
              { k: "Drawn by", v: `${person.firstName} ${person.lastName}` },
              { k: "Discipline", v: "Data & AI engineering" },
              { k: "Location", v: "Tunis, TN" },
              { k: "Status", v: <span className="text-signal">{person.availability}</span> },
              { k: "Rev.", v: "2026" },
            ]}
          />
        </div>
        <div className="col-span-12 flex flex-wrap gap-x-3 gap-y-3 xl:col-span-5 xl:justify-end">
          <a href="#systems" className="label group inline-flex items-center gap-2 bg-ink px-4 py-3 text-paper transition-colors hover:bg-signal">
            Selected work <ArrowDown className="size-3.5 transition-transform group-hover:translate-y-0.5" aria-hidden />
          </a>
          <a href={person.cv} download className="label inline-flex items-center border border-ink/60 px-4 py-3 transition-colors hover:border-signal hover:text-signal">
            CV (PDF)
          </a>
          <AskButton />
          <a href={`mailto:${person.email}`} className="label link-underline inline-flex items-center gap-1 py-3">
            Email <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
