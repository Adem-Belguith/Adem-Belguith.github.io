import { certifications, education, languages, leadRole, otherRoles, person, projects, skillGroups, usedIn } from "../data/profile.ts";
import { linkFor, type Link } from "./knowledge.ts";

/**
 * Prepared answers: instant, free, and still there when the AI is not.
 * All facts are read from profile.ts.
 */
export type Reply = { text: string; links: Link[]; from: "prepared" | "ai" | "none" };

const links = (...ids: string[]) => ids.map(linkFor).filter((l): l is Link => !!l);
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const contexts: Record<string, string> = { "EY · Data & AI": "the EY data platform", "EY · NLP & CRM": "the EY CRM project", VARJAK: "the VARJAK web app" };

type Prepared = { q: string; match: RegExp; weight?: number; text: string; links: Link[] };

// Short spoken versions of the project sheets. The tests check that every
// figure here is also in profile.ts.
const short: Record<string, string> = {
  agrinovaiq:
    "AgriNovaIQ gathers an agri-food company's environmental data to help cut its CO₂ emissions. It read 3,000+ documents automatically with 94% accuracy, cut manual entry by 70%, and flagged 12% potential emission savings.",
  legissearch:
    "LegisSearch finds legal articles by meaning instead of exact words. It covers 5,000+ articles, finds the right one in its top 5 results 88% of the time (Recall@5), and answers in under a second.",
  deepemotion:
    "DeepEmotion recognises emotions from a face and a voice together. It reaches 87% accuracy across 7 emotions, 9 points better than the best model using only one of the two.",
  "cause-or-coincidence":
    "Cause or Coincidence asks whether Spotify's personalised playlists really make people skip less. Across 50,000 real sessions the effect is real, but smaller than it looks: +6.6 points of songs listened through, against +8.0 from a simple comparison.",
  "power-of-the-picture":
    "The Power of the Picture tests whether choosing a film's image for each viewer beats one best image for everyone. In simulation it does: 28% more plays than a random image, against 15% for one best image. The viewers' plays are simulated from real tastes and images. The scoring method was also checked on 26 million real clicks from a fashion site.",
  "what-a-listing-is-worth":
    "What a Listing Is Worth estimates the nightly value of 26,759 real Paris Airbnb listings. The typical error is 15% on areas the model never saw. A stylish main photo adds about €60 a night over a plain one.",
  "small-model-right-tools":
    "Small Model, Right Tools is an AI agent that answers questions about real SEC company filings. With better tools, a small open model went from 61% to 76% right answers. Claude Haiku kept its 96% at half the cost.",
};

const names: Record<string, RegExp> = {
  agrinovaiq: /agri\s*nova|emission|co2|co₂|environment/i,
  legissearch: /legis|legal|\blaws?\b|semantic search/i,
  deepemotion: /deep\s*emotion|emotion/i,
  "cause-or-coincidence": /coincidence|causal|causality|spotify|propensity/i,
  "power-of-the-picture": /power of the picture|artwork|bandit|movielens|personali[sz]ed (image|picture)/i,
  "what-a-listing-is-worth": /listing|airbnb|price prediction|\bparis\b/i,
  "small-model-right-tools": /small model|\bagents?\b|\bsec\b|filings?|\bmcp\b|\bllms?\b/i,
};

export const prepared: Prepared[] = [
  {
    q: "What did Adem do at EY?",
    match: /\bey\b|ernst|consultant|internship|stage|social media/i,
    text: "For the end-of-studies project, Adem built a social media analytics and AI platform at EY. It brings 2M+ posts from 5 platforms into one automated workflow, and cut weekly reporting from 12 hours to under 1. Before that, Adem worked at EY as an NLP & CRM Data Analyst.",
    links: links(leadRole.id, otherRoles[0].id),
  },
  { q: "Which project shows causal inference?", match: names["cause-or-coincidence"], weight: 3, text: short["cause-or-coincidence"], links: links("cause-or-coincidence") },
  { q: "Has Adem built an AI agent?", match: names["small-model-right-tools"], weight: 3, text: `Yes. ${short["small-model-right-tools"]}`, links: links("small-model-right-tools") },
  {
    q: "Is Adem available for work?",
    match: /availab|\bhir(e|ing)\b|open to|looking for|notice period|relocat|remote|start date|disponible/i,
    weight: 4,
    text: `Yes, Adem is open to work. The site doesn't say which roles, places or start date, so the best next step is to write to ${person.email}.`,
    links: links("contact"),
  },
  {
    q: "Which tools does Adem use most?",
    match: /\b(tools?|tech(nologies| stack)?|stack|skills?|toolkit)\b/i,
    text: (() => {
      const top = skillGroups
        .flatMap((g) => g.items)
        .map((t) => ({ t, n: usedIn(t).length }))
        .sort((a, b) => b.n - a.n)
        .slice(0, 6);
      return `Counting the roles and projects on this site: ${list(top.map((x) => `${x.t} (${x.n})`))}. The toolkit shows where each one was used.`;
    })(),
    links: links("toolkit"),
  },
  {
    q: "What did Adem study?",
    match: /stud(y|ied|ies)|educat|degree|universit|school|esprit|dipl[oô]m/i,
    text: `${education.degree}, ${education.track}, at ${education.school} (${education.period.replace(" — ", " to ")}).`,
    links: links("education"),
  },
  { q: "Which certifications does Adem have?", match: /certif/i, weight: 3, text: `${list(certifications.map((c) => `${c.name} (${c.issuer})`))}.`, links: links("education") },
  { q: "Which languages does Adem speak?", match: /speak|spoken|french|arabic|\benglish\b|languages? does/i, text: `${list(languages.map((l) => `${l.name} (${l.level.replace(" — ", ", ")})`))}.`, links: links("education") },
  {
    q: "How can I contact Adem?",
    match: /contact|e-?mail|phone|linkedin|reach|\bcv\b|resume|résumé/i,
    weight: 3,
    text: `Email ${person.email} or call ${person.phone}. LinkedIn, GitHub and the CV in English and French are in the contact section.`,
    links: links("contact"),
  },
  { q: "Where is Adem based?", match: /where.*(based|live|from|located)|location|\btunis/i, weight: 3, text: `${person.location}.`, links: links("contact") },
  {
    q: "What did Adem do at VARJAK?",
    match: /varjak|web develop|front-?end/i,
    weight: 3,
    text: `${otherRoles[1].title}, ${otherRoles[1].period.replace(" — ", " to ")}. ${otherRoles[1].summary}`,
    links: links("varjak-web"),
  },
  {
    q: "Which projects has Adem built?",
    match: /\bprojects?\b|portfolio|built/i,
    weight: 1,
    text: `${list(projects.map((p) => `${p.title} (${p.kind.charAt(0).toLowerCase()}${p.kind.slice(1)})`))}.`,
    links: links(...projects.map((p) => p.id)),
  },
  {
    q: "Who are you?",
    match: /who are you|your name|are you (a |an )?(bot|ai|human|real)|mini adem/i,
    weight: 5,
    text: "I'm Mini Adem, a small assistant drawn to look like Adem. I only use what is written here, and I say so when something isn't. I'm software, not the real Adem.",
    links: [],
  },
  ...projects
    .filter((p) => !["cause-or-coincidence", "small-model-right-tools"].includes(p.id))
    .map((p) => ({ q: `What is ${p.title}?`, match: names[p.id], weight: 3, text: short[p.id], links: links(p.id) })),
];

/** Shown as buttons when the panel opens. */
export const starters = ["What did Adem do at EY?", "Which project shows causal inference?", "Has Adem built an AI agent?", "Is Adem available for work?"];

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, " ").trim();
const asReply = (p: Prepared): Reply => ({ text: p.text, links: p.links, from: "prepared" });

/** Only when the question is word for word one of the prepared ones. */
export function exactAnswer(question: string): Reply | null {
  const n = norm(question);
  const hit = prepared.find((p) => norm(p.q) === n);
  return hit ? asReply(hit) : null;
}

// Things the site doesn't cover, whatever else the question mentions.
const offSite = /salar|\bpaid\b|how old|\bage\b|birth|married|religio|politic|girlfriend|boyfriend|\bwife\b|address/i;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
function toolIn(question: string): string | null {
  for (const t of skillGroups.flatMap((g) => g.items).sort((a, b) => b.length - a.length)) {
    if (t === "R") {
      if (/(^|[\s,])R([\s,?.]|$)/.test(question)) return t;
      continue;
    }
    const forms = t === "C/C++" ? ["C/C++", "C++"] : t === "Git/GitHub" ? ["Git"] : [t, t.replace(/^(Microsoft|Google) /, "").replace(/s$/, "")];
    if (forms.some((f) => new RegExp(`(^|[^\\p{L}\\p{N}])${escape(f)}s?($|[^\\p{L}\\p{N}+#])`, "iu").test(question))) return t;
  }
  return null;
}

/** Best prepared answer for a free question, or null when nothing fits. */
export function closestAnswer(question: string): Reply | null {
  const exact = exactAnswer(question);
  if (exact) return exact;
  if (offSite.test(question)) return null;
  const best = prepared
    .map((p) => ({ p, s: p.match.test(question) ? (p.weight ?? 2) : 0 }))
    .sort((a, b) => b.s - a.s)[0];
  const tool = toolIn(question);
  if (tool && best.s < 3) {
    const where = usedIn(tool).map((w) => contexts[w] ?? w);
    return {
      text: where.length ? `Yes. Adem used ${tool} in ${list(where)}.` : `${tool} is on Adem's CV, but it isn't part of the work shown on this site.`,
      links: links("toolkit"),
      from: "prepared",
    };
  }
  return best.s > 0 ? asReply(best.p) : null;
}

export const noAnswer: Reply = {
  text: `I can't answer that from what's on this site, and I won't guess. Adem can: ${person.email}.`,
  links: links("contact"),
  from: "none",
};
