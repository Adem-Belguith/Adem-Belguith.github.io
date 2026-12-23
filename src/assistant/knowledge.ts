import {
  about,
  certifications,
  education,
  languages,
  leadDecisions,
  leadRole,
  otherRoles,
  person,
  projects,
  skillGroups,
  usedIn,
  type Metric,
  type Project,
  type Role,
} from "../data/profile.ts";

/**
 * Everything the assistant is allowed to know, built from profile.ts so the
 * page and the assistant can never disagree. The site and the Worker both
 * import this file. Relative imports with extensions: the Worker's bundler
 * and Node's test runner do not know the "@/" alias.
 */
export type Link = { href: string; label: string };
export type Sheet = { id: string; title: string; link: Link; text: string };

/** Context that the page itself does not spell out, with its source. */
const notes: Record<string, string> = {
  // The CV lists this role as "end-of-studies project".
  "ey-data-ai": "This was Adem's end-of-studies project, carried out at EY.",
  // README of github.com/Adem-Belguith/artwork-personalization
  "power-of-the-picture":
    "The +28%, +15% and +24% results were all measured in a simulation: the film viewers' plays are simulated from real tastes and real images, and the size of the image effect is an assumption. No real viewers were tested. Off-policy evaluation is a separate part of the project. It did not produce those three results. It was checked on the 26 million fashion-site clicks, which are the only real clicks.",
};

const metric = (m: Metric) => `${m.value} ${m.label}${m.note ? ` (${m.note})` : ""}`;

const roleText = (r: Role) =>
  [
    `${r.title} at ${r.org}, ${r.place}, ${r.period}.`,
    notes[r.id],
    r.summary,
    ...r.points,
    `Results: ${r.metrics.map(metric).join(", ")}.`,
    `Tools: ${r.tools.join(", ")}.`,
    r.link?.note,
  ]
    .filter(Boolean)
    .join(" ");

const projectText = (p: Project) =>
  [
    `${p.title} (${p.year}): ${p.kind}.`,
    p.problem,
    ...p.approach,
    `Results: ${p.outcomes.map(metric).join(", ")}.`,
    notes[p.id],
    `Tools: ${p.tools.join(", ")}.`,
  ]
    .filter(Boolean)
    .join(" ");

export const sheets: Sheet[] = [
  {
    id: "about",
    title: "About",
    link: { href: "#principles", label: "Principles" },
    text: `${person.firstName} ${person.lastName}, ${person.role}, based in ${person.location}. In Adem's words: "${about.thesis} ${about.conviction} ${about.craft}"`,
  },
  { id: leadRole.id, title: leadRole.title, link: { href: `#${leadRole.id}`, label: "Data & AI Consultant, EY" }, text: roleText(leadRole) },
  {
    id: "ey-decisions",
    title: "Design decisions on the EY platform",
    link: { href: `#${leadRole.id}`, label: "Data & AI Consultant, EY" },
    text: leadDecisions.map((d) => `${d.k}: ${d.v}`).join(" "),
  },
  ...otherRoles.map((r) => ({
    id: r.id,
    title: r.title,
    link: { href: "#earlier-roles", label: `${r.title}, ${r.org === "VARJAK" ? "VARJAK" : "EY"}` },
    text: roleText(r),
  })),
  ...projects.map((p) => ({ id: p.id, title: p.title, link: { href: `#${p.id}`, label: p.title }, text: projectText(p) })),
  {
    id: "toolkit",
    title: "Tools, and where each one was used",
    link: { href: "#toolkit", label: "Toolkit" },
    text: skillGroups
      .map(
        (g) =>
          `${g.name}: ${g.items
            .map((t) => {
              const where = usedIn(t);
              return `${t} (${where.length ? where.join(", ") : "on the CV, not in the work shown here"})`;
            })
            .join("; ")}.`,
      )
      .join(" "),
  },
  {
    id: "education",
    title: "Education, certifications and languages",
    link: { href: "#training", label: "Education" },
    text: `${education.degree}, ${education.track}, ${education.school}, ${education.period}. Certifications: ${certifications
      .map((c) => `${c.name} (${c.issuer})`)
      .join(", ")}. Languages: ${languages.map((l) => `${l.name} (${l.level})`).join(", ")}.`,
  },
  {
    id: "contact",
    title: "Contact",
    link: { href: "#deploy", label: "Contact" },
    text: `Email ${person.email}. Phone ${person.phone}. LinkedIn ${person.linkedinLabel}. GitHub ${person.github}. The CV can be downloaded in English and French. Availability: Adem is open to work. The site does not say which roles, which places, remote or relocation, a start date, or anything about salary.`,
  },
];

export const linkFor = (id: string): Link | undefined => sheets.find((s) => s.id === id)?.link;
