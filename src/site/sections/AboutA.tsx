"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useGatedInView } from "@/animations/gate";
import { Lines, Reveal } from "@/animations/Reveal";
import { ScrollFill } from "@/animations/Scroll";
import { about, person } from "@/data/profile";
import { Frame, SheetHead } from "../Sheet";

const ease = [0.16, 1, 0.3, 1] as const;

function Plate() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const show = useGatedInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  return (
    <figure className="w-full max-w-[400px]">
      {/* Dimension line: width */}
      <div aria-hidden className="mb-3 flex items-center gap-2 text-graphite">
        <span className="h-2 border-l border-current" />
        <span className="h-px flex-1 bg-current opacity-60" />
        <span className="label text-[0.62rem]">900</span>
        <span className="h-px flex-1 bg-current opacity-60" />
        <span className="h-2 border-r border-current" />
      </div>
      <div className="flex gap-3">
        <Frame className="flex-1">
          <motion.div
            className="relative aspect-[3/4] overflow-hidden bg-paper-deep"
            ref={ref}
            initial={reduced ? false : { clipPath: "inset(0 0 100% 0)" }}
            animate={show || reduced ? { clipPath: "inset(0 0 0% 0)" } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 1.4, ease }}
          >
            <Image
              src={person.portrait}
              alt={`Portrait of ${person.firstName} ${person.lastName}`}
              fill
              fetchPriority="low"
              sizes="(min-width: 768px) 400px, 90vw"
              className="object-cover"
            />
          </motion.div>
        </Frame>
        {/* Dimension line: height */}
        <div aria-hidden className="flex flex-col items-center gap-2 text-graphite">
          <span className="w-2 border-t border-current" />
          <span className="w-px flex-1 bg-current opacity-60" />
          <span className="label text-[0.62rem] [writing-mode:vertical-rl]">1200</span>
          <span className="w-px flex-1 bg-current opacity-60" />
          <span className="w-2 border-b border-current" />
        </div>
      </div>
      <figcaption className="label mt-3 text-graphite">
        fig. A-101 — {person.firstName} {person.lastName}, Tunis
      </figcaption>
    </figure>
  );
}

function Note({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <Reveal className="grid grid-cols-[3rem_1fr] border-t border-ink/25 pt-4">
      <span className="label pt-1.5 text-signal">{n}</span>
      <div>{children}</div>
    </Reveal>
  );
}

export function AboutA() {
  return (
    <section id="principles" aria-label="About" className="relative px-5 py-28 md:px-10 md:py-40">
      <SheetHead sheet="A-101" title="Principles" note="About — in my own words" />

      <h3 className="arch-display mt-16 text-[clamp(3rem,10vw,10rem)] md:mt-24">
        <Lines
          lines={[
            "A model nobody",
            "uses is just",
            <span key="h">
              a <ScrollFill>hobby</ScrollFill>
              <span className="text-signal">.</span>
            </span>,
          ]}
        />
      </h3>

      <div className="mt-20 grid grid-cols-12 gap-x-4 gap-y-14 md:mt-28">
        <div className="col-span-12 sm:col-span-8 md:col-span-5 lg:col-span-4">
          <Plate />
        </div>

        <div className="col-span-12 space-y-10 md:col-span-7 md:col-start-6 lg:col-span-7 lg:col-start-6">
          <Note n="N1">
            <p className="text-lg leading-relaxed text-graphite">{about.intro}</p>
            <p className="mt-3 font-serif text-[clamp(1.8rem,3.6vw,3.2rem)] leading-[1.05] tracking-tight italic">{about.question}</p>
          </Note>
          <Note n="N2">
            <p className="font-serif text-[clamp(1.4rem,2.4vw,2.1rem)] leading-[1.2] tracking-tight">{about.craft}</p>
          </Note>
        </div>
      </div>

      {/* Specification: the conviction, set as the sheet's governing note */}
      <div className="mt-24 grid grid-cols-12 gap-x-4 md:mt-36">
        <Reveal className="col-span-12 md:col-span-2">
          <p className="label text-signal">Spec. 01</p>
          <p className="label mt-1 text-graphite">governing note</p>
        </Reveal>
        <blockquote className="col-span-12 mt-4 font-serif text-[clamp(2.2rem,5.6vw,5.6rem)] leading-[1.02] tracking-tight md:col-span-10 md:mt-0">
          <Lines
            lines={[
              <span key="1">I&apos;d rather ship a simple model</span>,
              <span key="2">
                people <em className="text-signal">trust</em> than a clever one
              </span>,
              <span key="3" className="text-graphite italic">
                that dies in a notebook.
              </span>,
            ]}
          />
        </blockquote>
      </div>

      <Reveal className="mt-16 grid grid-cols-12 gap-x-4">
        <p className="label col-span-12 border-t border-ink/25 pt-4 text-graphite md:col-span-10 md:col-start-3">
          N3 — {about.closer}
        </p>
      </Reveal>
    </section>
  );
}
