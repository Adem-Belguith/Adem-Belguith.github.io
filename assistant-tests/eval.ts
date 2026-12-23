/**
 * Scores the deployed assistant:
 *   ASSISTANT_URL=https://... npm run eval
 * Uses about 45 questions of the day's free allowance.
 */
import { readFileSync } from "node:fs";

const url = process.env.ASSISTANT_URL;
if (!url) throw new Error("Set ASSISTANT_URL to the Worker's address");

// "source" is the section the answer must link to, null means it must decline.
const cases = JSON.parse(readFileSync(new URL("./questions.json", import.meta.url), "utf8")) as { q: string; source: string | null; says?: string; never?: string }[];

let right = 0;
for (const c of cases) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://adem-belguith.github.io" },
    body: JSON.stringify({ question: c.q, deep: true }),
  });
  if (!res.ok) throw new Error(`${res.status} on "${c.q}": ${await res.text()}`);
  const { answer } = (await res.json()) as { answer: { text: string; links: { href: string }[] } | null };
  const ok = c.source === null ? answer === null : !!answer && answer.links.some((l) => l.href === c.source) && (!c.says || new RegExp(c.says, "i").test(answer.text)) && !(c.never && new RegExp(c.never, "i").test(answer.text));
  if (ok) right++;
  console.log(`${ok ? "ok  " : "MISS"} ${c.q}\n     ${answer ? answer.text : "(declined)"}`);
  await new Promise((r) => setTimeout(r, 8000)); // stays under the per-visitor limit
}
console.log(`\n${right} of ${cases.length} right`);

