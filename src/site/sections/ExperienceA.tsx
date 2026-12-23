import { Reveal } from "@/animations/Reveal";
import { DrawOnView, Scramble } from "@/animations/Scroll";
import { Pipeline } from "@/components/Pipeline";
import { leadArchitecture, leadDecisions, leadOutputs, leadRole, leadWrappers, otherRoles } from "@/data/profile";
import { SectionDrawing } from "../SectionDrawing";
import { SheetHead } from "../Sheet";

export function ExperienceA() {
  return (
    <section id="production" aria-label="Experience" className="relative px-5 py-28 md:px-10 md:py-40">
      <SheetHead sheet="A-201" title="Production record" note="Experience · client names and data withheld" />

      <article id={leadRole.id} className="mt-16 scroll-mt-20 md:mt-24" aria-labelledby="lead-role-a">
        <div className="grid grid-cols-12 items-end gap-x-4 gap-y-8">
          <Reveal className="col-span-12 lg:col-span-7">
            <p className="label text-graphite">
              {leadRole.period} · {leadRole.org}
              {leadRole.context && <span className="text-signal"> · {leadRole.context}</span>}
            </p>
            <h3 id="lead-role-a" className="arch-display mt-5 text-[clamp(2.8rem,7vw,7rem)]">
              Data &amp; AI <span className="text-signal">Consultant</span>
            </h3>
          </Reveal>
          <Reveal className="col-span-12 lg:col-span-5" delay={0.1}>
            <p className="font-serif text-[clamp(1.3rem,1.9vw,1.7rem)] leading-[1.3] tracking-tight">{leadRole.summary}</p>
          </Reveal>
        </div>

        <Reveal className="mt-16 hidden lg:block">
          <DrawOnView>
            <SectionDrawing />
          </DrawOnView>
        </Reveal>
        <div className="mt-14 lg:hidden">
          <Pipeline
            stages={[...leadArchitecture, ...leadOutputs].map((s) => ({ stage: s.stage, items: [s.says.join(" "), s.tech.join(" · ")] }))}
            caption="fig. A-201 — platform, end to end (simplified)" />
          <div className="mt-6 space-y-2 border-t border-ink/25 pt-4">
            <p className="label leading-5 text-graphite">{leadWrappers.orchestration}</p>
            <p className="label leading-5 text-graphite">{leadWrappers.governance}</p>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-12 gap-x-4 gap-y-12">
          {/* Schedule of outcomes */}
          <Reveal className="col-span-12 lg:col-span-7">
            <table className="w-full border-collapse text-left">
              <caption className="label mb-3 text-left text-signal">Schedule of outcomes</caption>
              <thead>
                <tr className="border-y border-ink/40">
                  <th scope="col" className="label w-14 py-2 font-normal text-graphite">Ref</th>
                  <th scope="col" className="label py-2 font-normal text-graphite">Measure</th>
                  <th scope="col" className="label py-2 text-right font-normal text-graphite">Value</th>
                </tr>
              </thead>
              <tbody>
                {leadRole.metrics.map((m, i) => (
                  <tr key={m.label} className="border-b border-ink/20">
                    <td className="label py-4 text-graphite">O{i + 1}</td>
                    <td className="py-4 pr-4">
                      {m.label}
                      {m.note && <span className="text-graphite"> ({m.note})</span>}
                    </td>
                    <td className="arch-display py-4 text-right text-[clamp(1.6rem,3vw,2.8rem)] whitespace-nowrap text-signal normal-case">
                      <Scramble text={m.value} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>

          {/* Scope of work */}
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p className="label mb-3 text-signal">Scope of work</p>
            <ol className="border-t border-ink/40">
              {leadRole.points.map((p, i) => (
                <Reveal as="li" key={i} delay={i * 0.05} className="grid grid-cols-[2.25rem_1fr] border-b border-ink/20 py-3 leading-relaxed">
                  <span className="label pt-1 text-graphite">S{i + 1}</span>
                  <span>{p}</span>
                </Reveal>
              ))}
            </ol>
            <p className="label mt-4 leading-6 text-graphite">{leadRole.tools.join(" / ")}</p>
            {leadRole.link && (
              <div className="mt-4">
                <a href={leadRole.link.href} className="label link-underline inline-block text-signal" target="_blank" rel="noreferrer">
                  {leadRole.link.label} ↗
                </a>
                {leadRole.link.note && <p className="label mt-2 leading-5 text-graphite">{leadRole.link.note}</p>}
              </div>
            )}
          </div>
        </div>
        {/* Design notes: the decisions behind the platform */}
        <div className="mt-24 grid grid-cols-12 gap-x-4 gap-y-6 md:mt-32">
          <Reveal className="col-span-12 lg:col-span-4">
            <p className="label text-signal">Design notes</p>
            <p className="mt-4 max-w-sm font-serif text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.1] tracking-tight">
              Why it was built this way: the decisions that make the numbers <em className="text-signal">trustworthy</em>.
            </p>
          </Reveal>
          <ol className="col-span-12 grid border-t border-ink/40 sm:grid-cols-2 lg:col-span-8">
            {leadDecisions.map((d, i) => (
              <Reveal
                as="li"
                key={d.k}
                delay={(i % 2) * 0.06}
                className="grid grid-cols-[2.75rem_1fr] border-b border-ink/20 py-5 sm:pr-6 sm:even:border-l sm:even:pl-6"
              >
                <span className="label pt-1 text-graphite">D{i + 1}</span>
                <span>
                  <span className="block text-lg font-medium tracking-tight">{d.k}</span>
                  <span className="mt-1.5 block leading-relaxed text-ink/80">{d.v}</span>
                </span>
              </Reveal>
            ))}
          </ol>
        </div>
      </article>

      {/* Earlier roles: a schedule */}
      <div id="earlier-roles" className="mt-28 scroll-mt-20 md:mt-36">
        <p className="label mb-3 text-signal">Schedule of earlier roles</p>
        <div className="border-t border-ink/40">
          {otherRoles.map((r) => (
            <Reveal key={r.id} className="grid grid-cols-12 gap-x-4 gap-y-3 border-b border-ink/20 py-8">
              <p className="label col-span-12 text-graphite md:col-span-2">{r.period}</p>
              <div className="col-span-12 md:col-span-3">
                <h3 className="arch-display text-3xl normal-case tracking-[-0.03em]">{r.title}</h3>
                <p className="label mt-2 text-graphite">{r.org}</p>
              </div>
              <div className="col-span-12 md:col-span-4">
                <p className="leading-relaxed text-ink/85">{r.summary}</p>
                <p className="label mt-3 leading-6 text-graphite">{r.tools.join(" / ")}</p>
              </div>
              <dl className="col-span-12 flex gap-8 md:col-span-3 md:flex-col md:gap-3 md:text-right">
                {r.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="sr-only">{m.label}</dt>
                    <dd>
                      <span className="arch-display block text-3xl normal-case text-signal">
                        <Scramble text={m.value} />
                      </span>
                      <span className="label mt-1 block text-graphite">{m.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
