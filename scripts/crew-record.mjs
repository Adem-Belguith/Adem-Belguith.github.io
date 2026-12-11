// Turns one crew run (crew/runs/<run>/*.json plus the git commits the builder
// made) into src/data/crewRun.json, the data the homepage replay and the
// /build page read. Usage: node scripts/crew-record.mjs 01
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const run = process.argv[2] ?? "01";
const dir = join("crew", "runs", run);
const order = ["lead", "research", "design", "copy", "review", "build"];

const records = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")))
  .sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role) || a.agent.localeCompare(b.agent));

const list = (v) => (v == null ? [] : Array.isArray(v) ? v : String(v).split(/\s*,\s*/));

// The builder's commits, read back from git through their trailers.
const log = execFileSync(
  "git",
  ["log", "--all", "--format=%H%x1f%h%x1f%cI%x1f%s%x1f%(trailers:key=Run,valueonly,separator=%x2C)%x1f%(trailers:key=Finding,valueonly,separator=%x2C)%x1e"],
  { encoding: "utf8" },
);
const commits = log
  .split("\x1e")
  .map((l) => l.trim())
  .filter(Boolean)
  .map((l) => {
    const [hash, short, date, subject, runT, finding] = l.split("\x1f");
    return { hash, short, date, subject, run: runT.trim(), findings: list(finding.trim()).filter(Boolean) };
  })
  .filter((c) => c.run === run || c.run === String(Number(run)));

const findings = [];
const steps = [];
for (const r of records) {
  for (const s of r.steps) {
    const step = { agent: r.agent, role: r.role, ...s };
    steps.push(step);
    if (s.kind === "found") findings.push({ ...s, agent: r.agent, role: r.role, decision: "open" });
  }
}
const byId = new Map(findings.map((f) => [f.id, f]));

// The lead's decisions.
for (const s of steps.filter((s) => s.agent === "lead" && ["accepted", "rejected", "held"].includes(s.kind))) {
  for (const id of list(s.finding)) {
    const f = byId.get(id);
    if (!f) throw new Error(`lead decides on unknown finding ${id}`);
    f.decision = s.kind;
    f.reason = s.text;
  }
}

// The builder's fixes, each matched to its commit.
for (const s of steps.filter((s) => s.kind === "fixed")) {
  const ids = list(s.finding);
  const c = commits.find((c) => (s.commit && c.hash.startsWith(s.commit)) || c.findings.some((x) => ids.includes(x)));
  if (!c) throw new Error(`no commit found for fix of ${ids.join(", ")}`);
  s.commit = c.short;
  s.subject = c.subject;
  s.date = c.date.slice(0, 10);
  for (const id of ids) {
    const f = byId.get(id);
    if (!f) throw new Error(`fix for unknown finding ${id}`);
    Object.assign(f, { fixedBy: s.agent, fixed: s.text, commit: c.short, subject: c.subject });
  }
}

const open = findings.filter((f) => f.decision === "open").map((f) => f.id);
if (open.length) throw new Error(`the lead has not decided on: ${open.join(", ")}`);
const unfixed = findings.filter((f) => f.decision === "accepted" && !f.commit).map((f) => f.id);
if (unfixed.length) throw new Error(`accepted but not fixed: ${unfixed.join(", ")}`);

const agents = records.map((r) => ({
  id: r.agent,
  role: r.role,
  scope: r.scope,
  checks: r.steps.filter((s) => s.kind === "check").length,
  found: r.steps.filter((s) => s.kind === "found").length,
  fixed: r.steps.filter((s) => s.kind === "fixed").length,
}));

const dates = commits.map((c) => c.date.slice(0, 10)).sort();
const out = {
  run,
  date: dates[dates.length - 1] ?? new Date().toISOString().slice(0, 10),
  agents,
  steps,
  findings,
  commits: commits.filter((c) => c.findings.length).map(({ short, subject, findings }) => ({ short, subject, findings })).reverse(),
};
writeFileSync(join("src", "data", "crewRun.json"), JSON.stringify(out, null, 2) + "\n");
console.log(
  `run ${run}: ${agents.length} agents, ${steps.length} steps, ${findings.length} findings ` +
    `(${findings.filter((f) => f.commit).length} fixed, ${findings.filter((f) => f.decision === "rejected").length} rejected, ` +
    `${findings.filter((f) => f.decision === "held").length} held), ${new Set(findings.map((f) => f.commit).filter(Boolean)).size} fix commits`,
);
