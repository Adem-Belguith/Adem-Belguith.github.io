import { closestAnswer, exactAnswer, noAnswer, type Reply } from "./answers";
import { assistantUrl } from "./config";

/**
 * Prepared questions are answered on the spot. Anything else goes to the
 * Worker when there is one, and to the closest prepared answer when there
 * isn't or when it fails (offline, too many questions, free quota used up).
 */
export async function ask(question: string, previous?: string): Promise<Reply> {
  const exact = exactAnswer(question);
  if (exact) return exact;
  if (assistantUrl) {
    try {
      const res = await fetch(assistantUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, previous }),
        signal: AbortSignal.timeout(20000),
      });
      if (res.ok) {
        const { answer } = (await res.json()) as { answer: Pick<Reply, "text" | "links"> | null };
        return answer ? { ...answer, from: "ai" } : noAnswer;
      }
    } catch {}
  }
  return closestAnswer(question) ?? noAnswer;
}
