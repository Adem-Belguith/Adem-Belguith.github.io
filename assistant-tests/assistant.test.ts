import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { closestAnswer, exactAnswer, prepared, starters } from "../src/assistant/answers.ts";
import { followUps, next } from "../src/assistant/followUps.ts";
import { sheets } from "../src/assistant/knowledge.ts";
import { notes, pickNotes } from "../src/assistant/notes.ts";
// @ts-expect-error the installed Node types are older than this module
import { DatabaseSync } from "node:sqlite";
import worker, { Counter, figuresHold, parse } from "../worker/index.ts";

const label = (q: string) => closestAnswer(q)?.links[0]?.label ?? null;

test("starter questions have prepared answers", () => {
  for (const s of starters) assert.ok(exactAnswer(s), s);
});

test("free questions reach the right answer", () => {
  const cases: [string, string | null][] = [
    ["tell me about his work at EY", "Data & AI Consultant, EY"],
    ["what's the airbnb project", "What a Listing Is Worth"],
    ["did you do anything with spotify data?", "Cause or Coincidence"],
    ["any LLM experience?", "Small Model, Right Tools"],
    ["what about emotions", "DeepEmotion"],
    ["how do I email him", "Contact"],
    ["is he open to relocation", "Contact"],
    ["Does Adem know Docker?", "Toolkit"],
    ["Does Adem know C++?", "Toolkit"],
    ["where did he go to university", "Education"],
    ["What salary did Adem get at EY?", null],
    ["Does Adem know Kubernetes?", null],
    ["what is the weather today", null],
  ];
  for (const [q, want] of cases) assert.equal(label(q), want, q);
});

test("tool answers match the evidence", () => {
  assert.match(closestAnswer("Has Adem used Airflow?")!.text, /EY data platform/);
  assert.match(closestAnswer("Does Adem know Java?")!.text, /on Adem's CV, but/);
  assert.match(closestAnswer("Does Adem know JavaScript?")!.text, /VARJAK/);
});

test("simulated results are called simulated", () => {
  assert.match(closestAnswer("What is The Power of the Picture?")!.text, /simulated/);
});

test("figures that are not on the site are refused", () => {
  assert.ok(figuresHold("Listen-through rose by 6.6 points across 50,000 sessions."));
  assert.ok(figuresHold("Le taux a augmenté de 6,6 points sur 50 000 sessions."));
  assert.ok(figuresHold("More than 2 million posts, answers in 200 ms."));
  assert.ok(!figuresHold("Accuracy reached 99%."));
  assert.ok(!figuresHold("Costs fell by 8%."));
});

test("every figure in a prepared answer is on the site", () => {
  for (const p of prepared) {
    // The toolkit answer counts uses itself, so its figures are not facts.
    if (p.q !== "Which tools does Adem use most?") assert.ok(figuresHold(p.text), p.text);
  }
});

test("answers need a source that exists", () => {
  assert.equal(parse("Adem used Airflow. [[ey-data-ai]]")?.links[0].href, "#ey-data-ai");
  assert.equal(parse("Adem used Airflow."), null);
  assert.equal(parse("Adem used Airflow. [[made-up]]"), null);
  assert.equal(parse("NO_ANSWER"), null);
});

const env = (run: () => unknown, success = true) => ({
  AI: { run: async () => run() },
  LIMIT: { limit: async () => ({ success }) },
  MODEL: "m",
  ALLOWED_ORIGINS: "https://adem-belguith.github.io",
});
const post = (body: unknown, origin = "https://adem-belguith.github.io") =>
  new Request("https://w.dev/", { method: "POST", headers: { Origin: origin }, body: JSON.stringify(body) });
const chat = (content: string) => () => ({ choices: [{ message: { content } }] });

test("worker answers, limits and fails safely", async () => {
  const ok = await worker.fetch(post({ question: "Airflow?" }), env(chat("Yes, at EY. [[ey-data-ai]]")));
  assert.equal(ok.status, 200);
  assert.equal(((await ok.json()) as { answer: { text: string } }).answer.text, "Yes, at EY.");
  const invented = await worker.fetch(post({ question: "x" }), env(chat("A 97.3% score. [[ey-data-ai]]")));
  assert.deepEqual(await invented.json(), { answer: null });
  assert.equal((await worker.fetch(post({ question: "x" }, "https://evil.example"), env(chat("")))).status, 403);
  assert.equal((await worker.fetch(post({ question: "x" }), env(chat(""), false))).status, 429);
  assert.equal((await worker.fetch(post({ question: "x".repeat(301) }), env(chat("")))).status, 400);
  assert.equal((await worker.fetch(post({ question: "x" }), env(() => { throw new Error("quota"); }))).status, 503);
});

test("every link points to a section id used on the page", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const dir = "src/site/sections/";
  const src = readdirSync(dir).map((f) => readFileSync(dir + f, "utf8")).join("\n");
  const { projects, leadRole } = await import("../src/data/profile.ts");
  const ids = new Set([...[...src.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]), leadRole.id, ...projects.map((p) => p.id)]);
  for (const s of sheets) assert.ok(ids.has(s.link.href.slice(1)), s.link.href);
});

test("technical questions find the right note", () => {
  const cases: [string, string][] = [
    ["Why use a doubly robust estimate?", "The method, and why doubly robust"],
    ["How was the Airbnb model tested?", "How the model was tested"],
    ["What did the better tools add?", "What the tools do, and what version 2 added"],
    ["Where did the small model still fail?", "Where the small model still fails"],
    ["How were the answers of the SEC agent scored?", "The questions and how answers were scored"],
    ["What happened on real clicks in the artwork project?", "What happened on real clicks"],
    ["Quelles sont les limites de l'étude Airbnb ?", "Limits of the Airbnb study"],
    ["What did Adem automate at EY?", "What users of the EY platform can do, and its automations"],
    ["How strong would a hidden factor need to be?", "How sure the result is, and hidden factors"],
  ];
  for (const [q, title] of cases) assert.ok(pickNotes(q).slice(0, 2).some((n) => n.title === title), `${q} -> ${pickNotes(q).map((n) => n.title).join(" | ")}`);
  assert.equal(pickNotes("What is the capital of France?").length, 0);
});

test("notes belong to a real section and their figures count only when sent", () => {
  const ids = new Set(sheets.map((s) => s.id));
  for (const n of notes) assert.ok(ids.has(n.id), n.id);
  const n = notes.filter((x) => x.title.startsWith("How sure"));
  assert.ok(figuresHold("The E-value is 1.44.", n));
  assert.ok(!figuresHold("The E-value is 1.44."));
});

test("suggested questions are tested, lead somewhere and are not repeated", () => {
  const tested = (JSON.parse(readFileSync(new URL("./questions.json", import.meta.url), "utf8")) as { q: string }[]).map((c) => c.q);
  const sections = new Set(sheets.map((s) => s.link.href));
  for (const [href, questions] of Object.entries(next)) {
    assert.ok(sections.has(href), href);
    for (const q of questions) assert.ok(tested.includes(q) || exactAnswer(q), q);
  }
  const all = next["#cause-or-coincidence"];
  assert.deepEqual(followUps("#cause-or-coincidence", [all[0]]).slice(0, 2), all.slice(1));
  assert.ok(followUps("#cause-or-coincidence", all).length > 0);
});

test("stray punctuation around a source is removed", () => {
  assert.equal(parse("Used at EY., [[ey-data-ai]]")?.text, "Used at EY.");
});

test("clicks are counted per day, and nothing else is accepted", async () => {
  const db = new DatabaseSync(":memory:");
  const counter = new Counter({ storage: { sql: { exec: (q, ...v) => db.prepare(q).run(...(v as string[])) } } });
  const COUNTS = { idFromName: (n: string) => n, get: () => ({ fetch: (u: string, i: { method: string; body: string }) => counter.fetch(new Request(u, i)) }) };
  const e = { ...env(chat("")), COUNTS };
  const click = (body: string, origin = "https://adem-belguith.github.io") => worker.fetch(new Request("https://w.dev/count", { method: "POST", headers: { Origin: origin }, body }), e);
  assert.equal((await click("2_chose_watch")).status, 204);
  assert.equal((await click("2_chose_watch")).status, 204);
  assert.equal((await click("'; DROP TABLE clicks")).status, 400);
  assert.equal((await click("2_chose_watch", "https://evil.example")).status, 403);
  const rows = db.prepare("SELECT * FROM clicks").all().map((r: object) => ({ ...r }));
  assert.deepEqual(rows, [{ day: new Date().toISOString().slice(0, 10), event: "2_chose_watch", times: 2 }]);
});
