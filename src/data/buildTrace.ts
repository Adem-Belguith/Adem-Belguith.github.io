/**
 * The build replay: how this site was made with Claude Code, condensed into
 * the steps an agent took on each sheet. The roles are kinds of work inside
 * one Claude Code session (research, design, build, copy, review) directed by
 * a lead "orchestrator" agent. The steps are real; the cursor paths drawn on
 * screen are a visualisation of them.
 */

export type RoleId = "lead" | "research" | "design" | "build" | "copy" | "review";

export const roles: Record<RoleId, { name: string; color: string; does: string }> = {
  lead: { name: "Orchestrator", color: "#ece7dc", does: "splits the brief, hands out sheets" },
  research: { name: "Research", color: "#7cb7ff", does: "reads the CV and project repos" },
  design: { name: "Design", color: "#c59bff", does: "lays out each sheet" },
  build: { name: "Build", color: "#7fd49b", does: "writes the components" },
  copy: { name: "Copy", color: "#ff8fb1", does: "keeps the wording plain" },
  review: { name: "Review", color: "#ff7b6b", does: "checks facts against the CV" },
};

export const roleOrder: RoleId[] = ["lead", "research", "design", "build", "copy", "review"];

/** Sheet code for each section of the page, in reading order. */
export const sheets: { id: string; code: string; name: string }[] = [
  { id: "top", code: "A-000", name: "Cover" },
  { id: "principles", code: "A-101", name: "Principles" },
  { id: "production", code: "A-201", name: "Production record" },
  { id: "systems", code: "A-301", name: "Selected systems" },
  { id: "toolkit", code: "A-401", name: "Evidence matrix" },
  { id: "training", code: "A-501", name: "Qualifications" },
  { id: "deploy", code: "A-601", name: "Handover" },
];

export type TraceStep = {
  /** Section id the step works on. */
  sec: string;
  role: RoleId;
  text: string;
  /** How many of the section's blocks this step builds ("rest" = all left). */
  take?: number | "rest";
  /** Build every block of one top-level part of the section (e.g. one project plate). */
  grp?: number;
  /** Runs at the same time as the step before it. */
  with?: boolean;
  /** Review stamps the sheet once it is checked. */
  stamp?: boolean;
};

export const brief = "Draw my portfolio as a set of architectural sheets. Facts come from my CV only.";

export const trace: TraceStep[] = [
  // A-000 Cover
  { sec: "top", role: "lead", text: "Split the brief into seven sheets, A-000 to A-601" },
  { sec: "top", role: "research", text: "Read the CV: name, role, Tunis, most recent post", with: true },
  { sec: "top", role: "design", text: "Rule the cover sheet and its coordinates", take: 1 },
  { sec: "top", role: "build", text: "Set the name at drawing scale", take: 1, with: true },
  { sec: "top", role: "build", text: "Draw the axonometric stack: data, model, serve, use", take: 1 },
  { sec: "top", role: "design", text: "Add the title block: drawn by, discipline, revision", take: "rest", with: true },
  { sec: "top", role: "review", text: "Cover checked against the CV", stamp: true },

  // A-101 Principles
  { sec: "principles", role: "lead", text: "Open sheet A-101 · Principles" },
  { sec: "principles", role: "copy", text: "Write the principle in plain words", take: 2 },
  { sec: "principles", role: "design", text: "Frame the portrait with crop marks and dimensions", take: 1, with: true },
  { sec: "principles", role: "copy", text: "Set the governing note: trust over cleverness", take: "rest" },
  { sec: "principles", role: "review", text: "Read aloud: no jargon, no filler", stamp: true },

  // A-201 Production record
  { sec: "production", role: "lead", text: "Open sheet A-201 · Production record" },
  { sec: "production", role: "research", text: "Pull the EY role from the CV, client name withheld", take: 2 },
  { sec: "production", role: "build", text: "Draw the platform plan: six rooms, data in motion", take: 1 },
  { sec: "production", role: "build", text: "Schedule the outcomes: 12h → <1h, 2M+ posts", take: 1 },
  { sec: "production", role: "design", text: "Note the decisions that make the numbers trustworthy", take: 1 },
  { sec: "production", role: "copy", text: "List the earlier roles with their results", take: "rest" },
  { sec: "production", role: "review", text: "Every number traced to the CV · no client name", stamp: true },

  // A-301 — A-306 Projects
  { sec: "systems", role: "lead", text: "Open sheets A-301 — A-306 · six project plates" },
  { sec: "systems", role: "research", text: "Read each project's repo and notebook results", grp: 0 },
  { sec: "systems", role: "build", text: "A-301 AgriNovaIQ: scanned forms become one table", grp: 1 },
  { sec: "systems", role: "build", text: "A-302 LegisSearch: a graph of laws you can explore", grp: 2 },
  { sec: "systems", role: "design", text: "A-303 DeepEmotion: mirrored plate, fusion diagram", grp: 3 },
  { sec: "systems", role: "build", text: "A-304 Cause or Coincidence: naive gap vs real effect", grp: 4 },
  { sec: "systems", role: "build", text: "A-305 The Power of the Picture: a picture per viewer", grp: 5 },
  { sec: "systems", role: "design", text: "A-306 What a Listing Is Worth: value, step by step", grp: 6 },
  { sec: "systems", role: "review", text: "Each figure checked against its notebook", stamp: true },

  // A-401 Evidence matrix
  { sec: "toolkit", role: "lead", text: "Open sheet A-401 · Evidence matrix" },
  { sec: "toolkit", role: "research", text: "Cross-reference every tool with where it was used", take: 2 },
  { sec: "toolkit", role: "build", text: "Build the matrix: pick a column to trace it", take: 1 },
  { sec: "toolkit", role: "copy", text: "Keep CV-only tools apart, said plainly", take: "rest", with: true },
  { sec: "toolkit", role: "review", text: "A dot only where there is evidence", stamp: true },

  // A-501 Qualifications
  { sec: "training", role: "design", text: "Sheet A-501: degree, certifications, languages", take: "rest" },
  { sec: "training", role: "review", text: "Dates and names match the CV", stamp: true },

  // A-601 Handover
  { sec: "deploy", role: "copy", text: "Sheet A-601 · Handover: if you want it finished", take: 3 },
  { sec: "deploy", role: "build", text: "Contact links, CV in English and French", take: "rest" },
  { sec: "deploy", role: "review", text: "Links open, both PDFs download", stamp: true },
];

/** The crew on screen: one lead, and several agents for each kind of work. */
export const crew: { id: string; role: RoleId; label: string }[] = (
  [
    ["lead", 1],
    ["research", 2],
    ["design", 2],
    ["build", 4],
    ["copy", 2],
    ["review", 2],
  ] as [RoleId, number][]
).flatMap(([role, n]) =>
  Array.from({ length: n }, (_, i) => ({
    id: `${role}-${i + 1}`,
    role,
    label: role === "lead" ? roles.lead.name : `${roles[role].name} ${String(i + 1).padStart(2, "0")}`,
  })),
);

/**
 * Real problems review caught while this site was built, and how each was
 * fixed (from the project history). During the replay a reviewer flags
 * each one as its block is inked, and a builder fixes it on the spot.
 * `target` is a CSS selector inside the block where the problem was.
 */
export type Fix = { sec: string; target: string; found: string; fixed: string; when: string; replay?: "clip-name" };

export const fixes: Fix[] = [
  {
    sec: "top",
    target: "#hero-name",
    found: "The last letter of the name is cut off at the right edge",
    fixed: "Name sized to its column, and the slide-in mask now clips only top and bottom",
    when: "11 Dec 2026",
    replay: "clip-name",
  },
  {
    sec: "production",
    target: "#lead-role-a",
    found: "Menu numbers (A-102, A-103…) don't match the sheet codes (A-201, A-301…)",
    fixed: "Menu now reads each sheet's own code",
    when: "3 Dec 2026",
  },
  {
    sec: "systems",
    target: "#systems article:nth-of-type(4) figure",
    found: "A figure on plate A-304 is numbered “fig. 04”",
    fixed: "Renumbered fig. 03d, in step with the other plates",
    when: "3 Dec 2026",
  },
  {
    sec: "toolkit",
    target: "#toolkit .font-serif",
    found: "A semicolon in the CV-only note, against the plain-wording rule",
    fixed: "Rewritten as one plain sentence",
    when: "3 Dec 2026",
  },
  {
    sec: "deploy",
    target: "#deploy ul",
    found: "After the replay ends, the page won't scroll",
    fixed: "Scrolling is handed back the moment the replay ends or is skipped",
    when: "11 Dec 2026",
  },
];

/** What I decided, as opposed to what the agents did. */
export const mine = [
  "Chose the Digital Architect design and kept it",
  "Set the rule: every fact comes from my CV, the client is never named",
  "Asked for the build replay on top of the existing design",
  "Spotted the cut-off name and the stuck scrolling",
  "Asked for a bigger crew working at once",
  "Picked which improvements to build next",
];
export const theirs = [
  "Split the brief into seven sheets and handed them out",
  "Read the CV and each project's repo and notebook",
  "Laid out the sheets and wrote every component",
  "Kept the wording plain, with no semicolons",
  "Checked every number against the CV and notebooks",
  "Tested the replay end to end in a headless browser",
];
