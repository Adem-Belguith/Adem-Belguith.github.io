import { ArrowUpRight } from "lucide-react";
import { Lines, Reveal } from "@/animations/Reveal";
import { ScrollFill } from "@/animations/Scroll";
import { ReplayButton } from "../BuildTour";
import { certifications, education, languages, person } from "@/data/profile";
import { SheetHead, TitleBlock } from "../Sheet";

export function EducationA() {
  return (
    <section id="training" aria-label="Education and certifications" className="relative px-5 py-28 md:px-10 md:py-36">
      <SheetHead sheet="A-501" title="Education" note="Degree · certifications · languages" />
      <div className="mt-16 grid grid-cols-12 gap-x-4 gap-y-14 md:mt-20">
        <Reveal className="col-span-12 lg:col-span-6">
          <p className="label text-graphite">{education.period}</p>
          <h3 className="arch-display mt-5 text-[clamp(2.4rem,5vw,4.8rem)]">
            Engineering degree
            <br />
            <ScrollFill>computer science</ScrollFill>
          </h3>
          <TitleBlock
            className="mt-8"
            cells={[
              { k: "Institution", v: "ESPRIT, Tunis" },
              { k: "Track", v: education.track },
              { k: "Period", v: education.period },
            ]}
          />
          <p className="mt-4 text-graphite">{education.school}</p>
        </Reveal>

        <div className="col-span-12 md:col-span-7 lg:col-span-4 lg:col-start-8">
          <p className="label border-b border-ink/40 pb-3 text-signal">Certifications</p>
          <ul>
            {certifications.map((c, i) => (
              <Reveal as="li" key={c.name} delay={i * 0.04} className="grid grid-cols-[2.5rem_1fr] border-b border-ink/20 py-3">
                <span className="label pt-1 text-graphite">C{i + 1}</span>
                <span>
                  <span className="block text-lg leading-tight">{c.name}</span>
                  <span className="label mt-1 block text-graphite">{c.issuer}</span>
                </span>
              </Reveal>
            ))}
          </ul>
        </div>

        <div className="col-span-12 md:col-span-5 lg:col-span-12">
          <p className="label border-b border-ink/40 pb-3 text-signal">Languages</p>
          <ul className="grid lg:grid-cols-3">
            {languages.map((l) => (
              <li key={l.name} className="flex items-baseline justify-between gap-4 border-b border-ink/20 py-3 lg:border-r lg:pr-4 lg:last:border-r-0 lg:[&:not(:first-child)]:pl-4">
                <span className="text-lg">{l.name}</span>
                <span className="label text-graphite">{l.level}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function ContactA() {
  const links = [
    { k: "Email", v: person.email, href: `mailto:${person.email}` },
    { k: "LinkedIn", v: person.linkedinLabel, href: person.linkedin, external: true },
    ...(person.github ? [{ k: "GitHub", v: person.github.replace(/^https?:\/\//, ""), href: person.github, external: true }] : []),
    { k: "Phone", v: person.phone, href: person.phoneHref },
    { k: "CV", v: "Download PDF (English)", href: person.cv, download: true },
    { k: "CV (FR)", v: "Télécharger le PDF (français)", href: person.cvFr, download: true },
  ];
  return (
    <section id="deploy" aria-label="Contact" className="relative px-5 pt-28 pb-36 md:px-10 md:pt-40">
      <SheetHead sheet="A-601" title="Contact" note={`${person.availability} · based in ${person.location}`} />

      <p className="arch-display mt-16 text-[clamp(2.6rem,8.4vw,8.6rem)] md:mt-24">
        <Lines
          lines={[
            "If you want it",
            <span key="f" className="text-signal">finished</span>,
          ]}
        />
      </p>
      <p className="mt-4 font-serif text-[clamp(2rem,5vw,4.6rem)] leading-[1.02] tracking-tight italic">
        <Lines lines={["and not just demoed,", "we'll get along."]} delay={0.2} />
      </p>

      <ul className="mt-20 border-t border-ink/40 md:mt-28">
        {links.map((l, i) => (
          <Reveal as="li" key={l.k} delay={i * 0.05} className="border-b border-ink/20">
            <a
              href={l.href}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              {...(l.download ? { download: "" } : {})}
              className="group grid grid-cols-12 items-baseline gap-x-4 py-5 transition-colors hover:text-signal"
            >
              <span className="label col-span-12 text-graphite md:col-span-2">
                H{i + 1} · {l.k}
              </span>
              <span className="col-span-11 break-all text-[clamp(1.4rem,3vw,2.6rem)] font-medium tracking-tight md:col-span-9 md:break-normal">{l.v}</span>
              <ArrowUpRight aria-hidden className="col-span-1 size-6 justify-self-end transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </a>
          </Reveal>
        ))}
      </ul>

      <footer className="mt-24">
        <TitleBlock
          cells={[
            { k: "Drawn & specified by", v: `${person.firstName} ${person.lastName}` },
            { k: "Sheet", v: "A-601 of A-601" },
            { k: "Rev.", v: `${new Date().getFullYear()}` },
            { k: "Return", v: <a href="#top" className="link-underline -my-3 inline-block py-3">Back to top ↑</a> },
            {
              k: "How it was built",
              v: (
                <span className="flex flex-col items-start gap-1.5">
                  <ReplayButton />
                  <a href="/build" className="label link-underline inline-block py-0.5 transition-colors hover:text-signal">
                    Every step →
                  </a>
                </span>
              ),
            },
          ]}
        />
      </footer>
    </section>
  );
}
