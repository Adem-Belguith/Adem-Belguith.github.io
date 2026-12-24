/**
 * The crew run behind the homepage replay and the /build page.
 *
 * Everything here comes from a real run of Claude Code agents on this site
 * (crew/runs/<run>/*.json, one record per agent, plus the builder's git
 * commits), merged by `node scripts/crew-record.mjs <run>` into
 * crewRun.json. The agents are defined in .claude/agents/, the rules they
 * follow in crew/PROTOCOL.md. The cursor paths drawn on screen are a
 * visualisation; the steps, findings and fixes are what the agents did.
 */
import run from "./crewRun.json";
import { projects } from "./profile";

export type RoleId = "lead" | "research" | "design" | "build" | "copy" | "review";

export const roles: Record<RoleId, { name: string; color: string; does: string; agentFile: string }> = {
  lead: { name: "Lead", color: "#ece7dc", does: "plans the run, starts the agents, accepts or rejects what they find", agentFile: "the main session (/crew)" },
  research: { name: "Research", color: "#7cb7ff", does: "reads the CV and maps every fact to its sheet", agentFile: "site-research" },
  design: { name: "Design", color: "#c59bff", does: "renders the page at three widths and measures the layout", agentFile: "site-design" },
  build: { name: "Build", color: "#7fd49b", does: "fixes accepted findings, one commit per fix", agentFile: "site-build" },
  copy: { name: "Copy", color: "#ff8fb1", does: "checks the wording against the house rules", agentFile: "site-copy" },
  review: { name: "Review", color: "#ff7b6b", does: "checks every figure and fact against the CV", agentFile: "site-review" },
};

export const roleOrder: RoleId[] = ["lead", "research", "design", "copy", "review", "build"];

/** Sheet code for each section of the page, in reading order. */
export const sheets: { id: string; code: string; name: string }[] = [
  { id: "top", code: "A-000", name: "Cover" },
  { id: "principles", code: "A-101", name: "Principles" },
  { id: "production", code: "A-201", name: "Experience" },
  { id: "systems", code: "A-301", name: "Projects" },
  { id: "toolkit", code: "A-401", name: "Toolkit" },
  { id: "training", code: "A-501", name: "Education" },
  { id: "deploy", code: "A-601", name: "Contact" },
];
const secOf = (code: string | null | undefined) => sheets.find((s) => s.code === code)?.id ?? null;

export type RunStep = {
  agent: string;
  role: RoleId;
  sheet?: string | null;
  kind: "plan" | "check" | "found" | "fixed" | "accepted" | "rejected" | "held" | "skipped";
  text: string;
  id?: string;
  finding?: string | string[];
  commit?: string;
  selector?: string;
};
export type Finding = {
  id: string;
  agent: string;
  role: RoleId;
  sheet: string;
  text: string;
  where?: string;
  selector?: string;
  fix?: string;
  decision: "accepted" | "rejected" | "held";
  reason?: string;
  fixedBy?: string;
  fixed?: string;
  commit?: string;
};

export const runNo: string = run.run;
export const runDate: string = run.date;
export const steps = run.steps as RunStep[];
export const findings = run.findings as Finding[];
export const commits = run.commits as { short: string; subject: string; findings: string[] }[];
export const agentRecords = run.agents as { id: string; role: RoleId; scope: string; checks: number; found: number; fixed: number }[];

const labelOf = (id: string, role: RoleId) => (role === "lead" ? "Lead" : `${roles[role].name} ${id.split("-")[1] ?? ""}`.trim());

/** The agents that ran, in role order. */
export const crew: { id: string; role: RoleId; label: string; scope: string }[] = agentRecords
  .slice()
  .sort((a, b) => roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role) || a.id.localeCompare(b.id))
  .map((a) => ({ id: a.id, role: a.role, label: labelOf(a.id, a.role), scope: a.scope }));
export const agentLabel = (id: string) => crew.find((c) => c.id === id)?.label ?? id;

/** The run's brief: the lead's scope line, without its "Run NN:" prefix. */
const leadScope = agentRecords.find((a) => a.role === "lead")?.scope ?? "";
const briefText = leadScope.replace(/^Run \d+:\s*/, "");
export const brief = briefText ? `${briefText.charAt(0).toUpperCase()}${briefText.slice(1).replace(/\.$/, "")}.` : "";

/** What the lead planned, in order. */
export const plan = steps.filter((s) => s.agent === "lead" && s.kind === "plan").map((s) => s.text);

/** One step of the replay: an agent's recorded check on a sheet. */
export type TraceStep = { sec: string; agent: string; role: RoleId; text: string; stamp?: boolean };

/**
 * The replay, sheet by sheet: every agent's recorded check on that sheet.
 * The review check closes the sheet with a stamp.
 */
export const trace: TraceStep[] = sheets.flatMap((sh) => {
  const own = steps.filter((s) => s.kind === "check" && secOf(s.sheet) === sh.id);
  const work = own.filter((s) => s.role !== "review");
  const rev = own.filter((s) => s.role === "review");
  return [
    ...work.map((s) => ({ sec: sh.id, agent: s.agent, role: s.role, text: s.text })),
    ...rev.map((s, i) => ({ sec: sh.id, agent: s.agent, role: s.role, text: s.text, stamp: i === 0 })),
  ];
});

/** A finding that was accepted and fixed, as the replay shows it. */
/**
 * The projects as they were numbered (A-301 to A-307) when run 03 was
 * recorded. They were reordered afterwards. The record itself is not edited:
 * its selectors are pointed at the same project's new place here, and the
 * /build page says how the old numbers map to the new ones.
 */
const platesInRun = ["agrinovaiq", "legissearch", "deepemotion", "cause-or-coincidence", "power-of-the-picture", "what-a-listing-is-worth", "small-model-right-tools"];
const currentTarget = (selector?: string) => selector?.replace(/^#systems article:nth-of-type\((\d+)\)/, (all, n) => (platesInRun[Number(n) - 1] ? `#${platesInRun[Number(n) - 1]}` : all));
/** Old plate number, project, new plate number. */
export const renumbered = platesInRun.map((id, i) => {
  const p = projects.find((x) => x.id === id)!;
  return { was: `A-30${i + 1}`, title: p.title, now: `A-3${p.index}` };
});

export type Fix = { id: string; sec: string; target: string; found: string; fixed: string; finder: string; fixer: string; commit: string };

export const fixes: Fix[] = findings
  .filter((f) => f.commit && f.fixed)
  // Merged duplicates (two agents, one problem) are shown once, by the first finder.
  .filter((f, i, all) => all.findIndex((g) => g.commit === f.commit) === i)
  .map((f) => ({
    id: f.id,
    sec: secOf(f.sheet) ?? "top",
    target: currentTarget(f.selector) ?? `#${secOf(f.sheet) ?? "top"}`,
    found: f.text.replace(/\.$/, ""),
    fixed: (f.fixed ?? "").replace(/\.$/, ""),
    finder: f.agent,
    fixer: f.fixedBy ?? "build-01",
    commit: f.commit!,
  }));

/** What I decided, as opposed to what the agents did. */
export const mine = [
  "Chose the Digital Architect design and asked for the build replay",
  "Asked for real agents, defined in the repo, doing real work",
  "Set the house rules the agents check against",
  "Get the final word on anything the lead holds back",
];
const numberWords = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const say = (n: number) => numberWords[n] ?? String(n);
const sheetsOf = (role: RoleId) => {
  const codes = sheets.map((sh) => sh.code).filter((c) => steps.some((s) => s.role === role && s.sheet === c));
  return codes.length === sheets.length ? "every sheet" : codes.length === 1 ? `sheet ${codes[0]}` : `sheets ${codes.slice(0, -1).join(", ")} and ${codes[codes.length - 1]}`;
};
const has = (role: RoleId) => crew.some((c) => c.role === role);
const fixedBy = (lead: boolean) => findings.filter((f) => f.commit && (f.fixedBy === "lead") === lead).length;
/** What the agents did in this run, read from the run record. */
export const theirs = [
  `The lead planned the run and started ${say(crew.filter((c) => c.role !== "lead" && c.role !== "build").length)} agents at once`,
  has("research") && `Research mapped the facts on ${sheetsOf("research")} to their sources`,
  has("design") && `Design rendered ${sheetsOf("design")} at three widths and measured the layout`,
  has("copy") && `Copy read the wording on ${sheetsOf("copy")} against the house rules`,
  has("review") && `Review checked the figures on ${sheetsOf("review")} against their sources`,
  has("build") &&
    (fixedBy(true)
      ? `Build fixed ${say(fixedBy(false))} accepted findings and the lead fixed the other ${say(fixedBy(true))}, one commit each`
      : `Build fixed ${say(fixedBy(false))} accepted findings, one commit each`),
].filter((t): t is string => Boolean(t));
