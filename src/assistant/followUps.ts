import { starters } from "./answers.ts";

/** What to ask next, by the section an answer came from. Every one of these is in the eval (assistant-tests/questions.json) or has a prepared answer. */
export const next: Record<string, string[]> = {
  "#ey-data-ai": ["How were the EY models validated?", "What did Adem automate at EY?", "How is the best model chosen on the EY platform?"],
  "#earlier-roles": ["What did the CRM assistant at EY do?", "What did Adem build at VARJAK?", "What did Adem do at EY?"],
  "#small-model-right-tools": ["What did the better tools add?", "Where did the small model still fail?", "How were the SEC agent's answers scored?"],
  "#what-a-listing-is-worth": ["How was the Airbnb model tested?", "How does the Airbnb model read photos?", "What are the limits of the Airbnb study?"],
  "#cause-or-coincidence": ["Why use a doubly robust estimate?", "How strong would a hidden factor need to be in the Spotify study?", "Was the Spotify method tested on known data?"],
  "#power-of-the-picture": ["Were the plays in the artwork project real or simulated?", "What happened on real clicks in the artwork project?", "Why keep some random exploration in the artwork project?"],
  "#agrinovaiq": ["How did AgriNovaIQ read the documents?", "Which project shows causal inference?", "Has Adem built an AI agent?"],
  "#legissearch": ["How does LegisSearch link related articles?", "How good is the legal search at finding the right article?", "Has Adem built an AI agent?"],
  "#deepemotion": ["How were face and voice combined in DeepEmotion?", "Does combining face and voice help detect emotion?", "Where has Adem used PyTorch?"],
  "#toolkit": ["Where has Adem used PyTorch?", "Which tools does Adem use most?", "Which projects has Adem built?"],
  "#training": ["Which certifications does Adem have?", "Which languages does Adem speak?", "What did Adem study?"],
};

/** Up to three questions that follow from the last answer and have not been asked yet. */
export function followUps(href: string | undefined, asked: string[]): string[] {
  const fresh = (qs: string[]) => qs.filter((q) => !asked.includes(q));
  const own = fresh((href && next[href]) || []);
  // When a topic runs out, fall back to the openers rather than show nothing.
  return [...own, ...fresh(starters).filter((q) => !own.includes(q))].slice(0, own.length ? Math.max(2, own.length) : 4);
}
