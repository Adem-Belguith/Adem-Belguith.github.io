/**
 * Single source of truth for every fact shown on the site.
 * Everything here comes from Adem's CV (Adem_Belguith_CV.pdf) or his own
 * LinkedIn "About" text, except the "Cause or Coincidence", "The Power of
 * the Picture", "What a Listing Is Worth" and "Small Model, Right Tools"
 * projects, whose numbers come from their own repositories
 * (github.com/Adem-Belguith/spotify-propensity-score,
 * github.com/Adem-Belguith/artwork-personalization,
 * github.com/Adem-Belguith/airbnb-listing-value and
 * github.com/Adem-Belguith/sec-filings-agent). DeepEmotion and the LegisSearch
 * 0.65 threshold come from Adem's earlier, longer CV: the current CV is one
 * page and leaves them out for space.
 * Do not add achievements, numbers or tools that are not in those sources.
 */

export const person = {
  firstName: "Adem",
  lastName: "Belguith",
  role: "Computer Science Engineer — Data & AI",
  location: "Tunis, Tunisia",
  // Shown on the cover and in the contact section, and used by the assistant.
  availability: "Open to work",
  email: "adem.belguith@esprit.tn",
  phone: "+216 55 152 906",
  phoneHref: "tel:+21655152906",
  linkedin: "https://www.linkedin.com/in/adem-belguith",
  linkedinLabel: "linkedin.com/in/adem-belguith",
  github: "https://github.com/Adem-Belguith" as string | null,
  cv: "/documents/Adem_Belguith_CV.pdf",
  cvFr: "/documents/Adem_Belguith_CV_FR.pdf",
  // Studio-backdrop edit of the original photo (face untouched).
  // Original kept at /images/adem-portrait-original.png.
  portrait: "/images/adem-portrait.jpg",
};

export const about = {
  thesis: "A model nobody uses is just a hobby.",
  intro:
    "I'm a computer science engineer in data science and AI, and I judge my work by one question:",
  question: "did someone make a better decision because of it?",
  conviction:
    "I'd rather ship a simple model people trust than a clever one that dies in a notebook.",
  craft:
    "I like the unglamorous parts, like cleaning data and monitoring what I deployed, because that's where most projects quietly fail.",
  closer: "If you want it finished and not just demoed, we'll get along.",
};

export type Metric = { value: string; label: string; note?: string };

export type Role = {
  id: string;
  title: string;
  org: string;
  place: string;
  period: string;
  /** What kind of role it was, when the title alone does not say. */
  context?: string;
  summary: string;
  points: string[];
  metrics: Metric[];
  tools: string[];
  link?: { href: string; label: string; note?: string };
};

export const leadRole: Role = {
  id: "ey-data-ai",
  title: "Data & AI Consultant",
  org: "AMC Ernst & Young (EY)",
  place: "Tunis, Tunisia",
  period: "Feb 2026 — Aug 2026",
  context: "End-of-studies project",
  summary:
    "An end-to-end social media analytics and AI platform: five platforms and more than two million posts brought into one automated workflow, from ingestion through to dashboards and a web interface.",
  points: [
    "Built the data backbone: Airflow pipelines into PostgreSQL, feeding Power BI dashboards and a Next.js interface.",
    "Deployed four ML use cases (engagement analysis, anomaly detection, forecasting and recommendations) using LightGBM, XGBoost, Prophet, MAPIE and SHAP.",
    "Tracked experiments with MLflow and served models through FastAPI.",
    "Automated editorial and operational processes with eight n8n workflows and Google Gemini.",
  ],
  metrics: [
    { value: "12h → <1h", label: "weekly reporting time" },
    { value: "2M+", label: "posts unified from 5 platforms" },
    { value: "9%", label: "MAPE on engagement forecasts" },
    { value: "<200 ms", label: "model serving via FastAPI" },
    { value: "~15h", label: "saved per week by automation", note: "team estimate" },
  ],
  tools: [
    "Python",
    "SQL",
    "Power BI",
    "PostgreSQL",
    "Airflow",
    "FastAPI",
    "Next.js",
    "MLflow",
    "Docker",
    "Google Gemini",
    "n8n",
  ],
  link: {
    href: "https://github.com/Adem-Belguith/PFE_Social_Media_BI_Project",
    label: "End-of-studies project on GitHub",
    note: "Runs on an invented demo dataset, so the client's name and data stay confidential.",
  },
};

/**
 * Engineering decisions on the EY platform, taken from the project's own
 * documentation. Deliberately free of client names, data and volumes.
 */
export const leadDecisions = [
  { k: "Honest validation", v: "Models train on older posts and are tested on the most recent 30 days, never on shuffled folds that let a model see the future." },
  { k: "Uncertainty", v: "Engagement predictions come with an 80% conformal interval (MAPIE) instead of a falsely precise single number." },
  { k: "Explanations", v: "Every prediction keeps the main reasons behind it (SHAP), so the dashboard can say why a post is expected to perform." },
  { k: "Calibration", v: "Performance-tier probabilities are corrected against real outcomes (isotonic calibration), so “80% likely” actually means 80%." },
  { k: "Local seasonality", v: "Prophet forecasts per platform and series, with a Tunisian holiday calendar that includes Ramadan." },
  { k: "Actionable anomalies", v: "Anomalies come from model residuals and are labelled viral, underperforming or data quality, so each flag says what to do next." },
  { k: "Grounded AI", v: "The Gemini assistant answers data questions by running read-only SQL against the warehouse instead of guessing." },
  { k: "Operations", v: "Containerised with Docker, monitored with Prometheus and Grafana, drift checks in the daily pipeline, CI on GitHub Actions." },
];

/**
 * The EY platform, end to end: the CV's figures plus the architecture from the
 * project documentation. Main line, then the three ways it is used, then the
 * two concerns that wrap around everything.
 */
// Each stage: what it does in plain words (two short lines that read as one
// sentence), then the tools that do it.
export type Stage = { stage: string; says: [string, string]; tech: string[] };

export const leadArchitecture: Stage[] = [
  { stage: "Sources", says: ["2M+ posts from five", "social platforms"], tech: ["plus Tunisian news (RSS)"] },
  { stage: "Ingest", says: ["Validates each file,", "loads only the changes"], tech: ["pydantic", "incremental CDC upserts"] },
  { stage: "Quality", says: ["Cleans the data and", "logs every correction"], tech: ["multi-pass cleaning", "quality gate"] },
  { stage: "Warehouse", says: ["Stores everything in", "one consistent model"], tech: ["PostgreSQL", "star schema"] },
  { stage: "Models", says: ["Predicts, forecasts", "and explains why"], tech: ["LightGBM · XGBoost", "Prophet · MAPIE · SHAP"] },
  { stage: "Serve", says: ["Answers requests", "in under 200 ms"], tech: ["FastAPI", "models from MLflow"] },
];

export const leadOutputs: Stage[] = [
  { stage: "Analyse", says: ["Dashboards showing", "what worked and why"], tech: ["Power BI", "KPIs · SHAP drill-down"] },
  { stage: "Decide", says: ["A web app to score", "and plan new posts"], tech: ["Next.js", "best time · AI assistant"] },
  { stage: "Automate", says: ["Automates routine work", "with a human sign-off"], tech: ["8 n8n workflows", "Google Gemini"] },
];

export const leadWrappers = {
  orchestration: "Orchestration — Airflow runs it every day and picks the best model each week · all in Docker",
  governance: "Governance — monitored in Prometheus + Grafana · drift checks · audit log · logins & roles · CI/CD on GitHub Actions",
};

export const otherRoles: Role[] = [
  {
    id: "ey-nlp-crm",
    title: "NLP & CRM Data Analyst",
    org: "AMC Ernst & Young (EY)",
    place: "Tunis, Tunisia",
    period: "Jun 2025 — Jul 2025",
    summary:
      "Built an intelligent CRM pipeline analysing 50K+ textual and tabular records (queries, entity relationships, trends, key clients) and an LLM-powered assistant that answers business questions in seconds instead of hours of manual analysis.",
    points: [],
    metrics: [
      { value: "50K+", label: "records analysed" },
      { value: "hours → seconds", label: "to answer a business question" },
    ],
    tools: ["Python", "Ollama (LLMs)", "NLP", "Streamlit", "SQL", "Dynamics 365"],
  },
  {
    id: "varjak-web",
    title: "Web Developer",
    org: "VARJAK",
    place: "Tunis, Tunisia",
    period: "Jul 2024 — Aug 2024",
    summary:
      "Developed a responsive React web app for user data management, with 10+ pages and 6 REST API integrations, improving load time by 35%.",
    points: [],
    metrics: [
      { value: "35%", label: "faster load time" },
      { value: "10+ / 6", label: "pages / REST API integrations" },
    ],
    tools: ["React", "JavaScript", "Tailwind CSS", "Node.js", "REST API", "Git", "GitHub", "Agile/Scrum"],
  },
];

export type Project = {
  id: string;
  index: string;
  title: string;
  kind: string;
  year: string;
  problem: string;
  approach: string[];
  outcomes: Metric[];
  tools: string[];
  link?: { href: string; label: string };
};

export const projects: Project[] = [
  {
    id: "small-model-right-tools",
    index: "01",
    title: "Small Model, Right Tools",
    kind: "AI agent over real SEC financial filings",
    year: "2026",
    problem:
      "Company accounts are full of traps: fiscal years that end in different months, the same figure filed many times, results restated later. Can a small open model on one cheap GPU answer questions about them like a much stronger model, if it gets the right tools?",
    approach: [
      "Loaded the SEC's own filing data for 56 large US companies, 350,000 reported values, and wrote 85 questions whose answers I checked against the published reports.",
      "Reviewed the table definitions that NVIDIA Auto Ontology drafted, fixed what it got wrong, and turned the certified definitions into business tools the agent calls over MCP: one company's revenue for a period, rankings, breakdowns by segment.",
      "Ran Qwen 3.5 4B on a free Colab GPU and Claude Haiku on 75 questions kept aside for testing, 3 times each, with the improved tools locked before any test.",
    ],
    outcomes: [
      { value: "+15 pts", label: "more right answers for the small model with better tools (61% to 76%)" },
      { value: "92%", label: "of comparisons across companies right for the small model, up from 46%" },
      { value: "½", label: "the cost for Claude Haiku with the tools, at the same 96% accuracy as without them" },
      { value: "90%", label: "right on 13 new questions written after the tools were locked" },
    ],
    tools: ["Python", "SQL", "PostgreSQL", "MCP", "NVIDIA Auto Ontology", "Ollama", "Qwen", "Claude", "Docker", "Google Colab"],
    link: { href: "https://github.com/Adem-Belguith/sec-filings-agent", label: "Code & full study on GitHub" },
  },
  {
    id: "what-a-listing-is-worth",
    index: "02",
    title: "What a Listing Is Worth",
    kind: "Listing value from place, location, photos, host and reviews",
    year: "2026",
    problem:
      "Two Paris flats a few streets apart can ask very different prices. How much of a listing's value comes from where it is, what it is, how its main photo looks and who runs it, and can one score capture it?",
    approach: [
      "Turned 26,759 real Paris Airbnb listings into five groups of signals: the place itself, its location, its main photo read by CLIP, the host's behaviour and guest reviews.",
      "Trained a LightGBM model to give each listing a nightly value for one standard stay, tested on whole areas of Paris it never saw, with an 80% range around every value.",
      "Split each value into euros per group with SHAP, and checked the score against real bookings: listings asking well above their value are booked less.",
    ],
    outcomes: [
      { value: "15%", label: "typical error on parts of Paris the model never saw" },
      { value: "+€60", label: "a night from a stylish main photo over a plain one" },
      { value: "−16%", label: "bookings for listings asking well above their value" },
      { value: "27K", label: "real Paris listings and their photos" },
    ],
    tools: ["Python", "pandas", "Scikit-learn", "LightGBM", "SHAP", "CLIP", "PyTorch", "Conformal prediction", "Matplotlib", "Jupyter"],
    link: { href: "https://github.com/Adem-Belguith/airbnb-listing-value", label: "Code & full study on GitHub" },
  },
  {
    id: "cause-or-coincidence",
    index: "03",
    title: "Cause or Coincidence",
    kind: "Causal inference on real Spotify listening data",
    year: "2026",
    problem:
      "Spotify sessions that start from a personalised playlist skip fewer songs. Does the playlist cause that, or would the people who open it have skipped less anyway?",
    approach: [
      "Compared like with like across 50,000 real Spotify sessions: each session gets a propensity score, then matching, weighting and a doubly robust estimate remove the difference in who uses the product.",
      "Ruled out chance with bootstrap intervals, and measured how strong a hidden factor would have to be to change the answer.",
      "Tested the whole method on simulated data where the true effect is known, including the case where it breaks.",
    ],
    outcomes: [
      { value: "+6.6 pts", label: "real effect on songs listened through (naive said +8.0)" },
      { value: "~1", label: "fewer skipped song per session" },
      { value: "2×", label: "bigger effect with shuffle on" },
      { value: "50K", label: "real Spotify sessions analysed" },
    ],
    tools: ["Python", "pandas", "Scikit-learn", "Propensity scores", "Bootstrap", "Matplotlib", "Jupyter"],
    link: { href: "https://github.com/Adem-Belguith/spotify-propensity-score", label: "Code & full study on GitHub" },
  },
  {
    id: "power-of-the-picture",
    index: "04",
    title: "The Power of the Picture",
    kind: "Personalised artwork, simulated on real tastes and images",
    year: "2026",
    problem:
      "Streaming services show different viewers different pictures for the same film. Does choosing the image for each person really beat finding one best image, and can you tell before running a live test?",
    approach: [
      "Gave 610 real MovieLens viewers a taste profile and had CLIP read 1,800 real film images, so each picture is described by what it shows: a couple, a chase, a joke.",
      "Let a “one best image” policy and a personalised one learn side by side, exploring a little and retraining as simulated plays come in, then tried both on films neither had seen.",
      "Scored new policies from old logs with off-policy evaluation, and checked the method on 26 million real clicks from a fashion site, where the live result is known.",
    ],
    outcomes: [
      { value: "+28%", label: "more plays than a random image, in simulation (one best image: +15%)" },
      { value: "+24%", label: "on new films, in simulation, where one best image does no better than random" },
      { value: "0.504%", label: "click rate predicted from logs alone (the live test got 0.495%)" },
      { value: "26M", label: "real clicks used to test the method" },
    ],
    tools: ["Python", "pandas", "Scikit-learn", "CLIP", "PyTorch", "Contextual bandits", "Off-policy evaluation", "Matplotlib", "Jupyter"],
    link: { href: "https://github.com/Adem-Belguith/artwork-personalization", label: "Code & full study on GitHub" },
  },
  {
    id: "agrinovaiq",
    index: "05",
    title: "AgriNovaIQ",
    kind: "Environmental data centralisation & optimisation",
    year: "2025",
    problem:
      "An agri-food company wanted to reduce its CO₂ emissions, but the environmental data needed to do it was scattered across thousands of documents and entered by hand.",
    approach: [
      "Automated the capture of 3,000+ documents with Tesseract OCR (94% accuracy), feeding an ETL pipeline built with Talend.",
      "Centralised the data and exposed it through Power BI dashboards.",
      "Combined five ML techniques to find what drives emissions: K-Means clustering, XGBoost / Random Forest, LightGBM, SARIMA forecasting and a ResNet18 pollution-detection model.",
    ],
    outcomes: [
      { value: "70%", label: "less manual data entry" },
      { value: "94%", label: "OCR accuracy" },
      { value: "R² 0.91", label: "emission forecasting" },
      { value: "12%", label: "potential emission savings flagged" },
    ],
    tools: ["Python", "Power BI", "Talend", "Tesseract", "Scikit-learn", "XGBoost", "LightGBM", "PyTorch"],
    link: {
      href: "https://www.linkedin.com/feed/update/urn:li:activity:7330622088484958208/",
      label: "Demo video on LinkedIn",
    },
  },
  {
    id: "legissearch",
    index: "06",
    title: "LegisSearch",
    kind: "Semantic search for legislative documents",
    year: "2025",
    problem:
      "Legal texts are hard to search by keyword: the article you need rarely uses the words you typed. The goal was retrieval by meaning across a large body of legislation.",
    approach: [
      "Indexed 5,000+ legal articles as BERT embeddings with SentenceTransformer.",
      "Linked related articles in a cosine-similarity graph (edges above a 0.65 threshold) for Graph-RAG retrieval.",
      "Used FAISS for fast nearest-neighbour search.",
    ],
    outcomes: [
      { value: "5,000+", label: "legal articles indexed" },
      { value: "88%", label: "Recall@5" },
      { value: "<1s", label: "retrieval time" },
    ],
    tools: ["BERT", "SentenceTransformer", "FAISS", "Graph-RAG", "NLP", "Python"],
  },
  {
    id: "deepemotion",
    index: "07",
    title: "DeepEmotion",
    kind: "Multimodal emotion recognition",
    year: "2025",
    problem:
      "A face or a voice alone is an unreliable signal of emotion. The question was how much a model gains by reading both at once.",
    approach: [
      "Fused two signals, face and audio, into one recogniser.",
      "Audio: spectrograms through a CNN and MFCC features through an LSTM, with autoencoders.",
      "Vision: transfer learning with EfficientNetB0 and MobileNetV2.",
    ],
    outcomes: [
      { value: "87%", label: "accuracy across 7 emotions" },
      { value: "+9 pts", label: "over the best single-modality model" },
    ],
    tools: ["CNN", "LSTM", "EfficientNetB0", "MobileNetV2", "Python", "TensorFlow / PyTorch"],
  },
];

export const skillGroups: { name: string; items: string[] }[] = [
  { name: "Languages", items: ["Python", "SQL", "JavaScript", "Java", "R", "C/C++"] },
  {
    name: "Machine learning",
    items: ["Scikit-learn", "LightGBM", "XGBoost", "Random Forest", "Prophet", "SARIMA", "K-Means", "SHAP", "MAPIE", "Causal inference"],
  },
  {
    name: "Deep learning, NLP & LLMs",
    items: ["PyTorch", "TensorFlow", "CNN", "LSTM", "ResNet", "BERT", "CLIP", "SentenceTransformers", "FAISS", "Graph-RAG", "Google Gemini", "Ollama"],
  },
  {
    name: "Data engineering & MLOps",
    items: ["PostgreSQL", "Airflow", "Talend", "ETL", "Docker", "MLflow", "Git/GitHub", "n8n"],
  },
  { name: "BI & CRM", items: ["Power BI", "Microsoft Dynamics 365"] },
  { name: "Web & APIs", items: ["FastAPI", "REST APIs", "React", "Next.js", "Node.js", "Streamlit"] },
];

export const education = {
  degree: "Engineering Degree in Computer Science",
  track: "Data Science & Artificial Intelligence",
  school: "ESPRIT — Private Higher School of Engineering and Technology",
  period: "2021 — 2026",
};

export const certifications = [
  { name: "Claude Code in Action", issuer: "Anthropic" },
  { name: "Fundamentals of Deep Learning", issuer: "NVIDIA" },
  { name: "CCNAv7", issuer: "Cisco" },
  { name: "Cloud Foundations", issuer: "AWS Academy" },
  { name: "Hashgraph Developer", issuer: "The Hashgraph Association" },
];

export const languages = [
  { name: "Arabic", level: "Native" },
  { name: "English", level: "C1 — professional" },
  { name: "French", level: "B2 — professional working" },
];

/**
 * Where each skill was actually used, derived from the tool lists above.
 * Matching is case-insensitive on a few normalised aliases.
 */
const aliases: Record<string, string[]> = {
  "Git/GitHub": ["Git", "GitHub"],
  "Google Gemini": ["Google Gemini"],
  "Ollama": ["Ollama (LLMs)"],
  "TensorFlow": ["TensorFlow / PyTorch"],
  "PyTorch": ["TensorFlow / PyTorch", "PyTorch"],
  "Microsoft Dynamics 365": ["Dynamics 365"],
  "EfficientNet": ["EfficientNetB0"],
  "MobileNet": ["MobileNetV2"],
  "ResNet": ["ResNet18"],
  "Random Forest": ["Random Forest"],
  "SARIMA": ["SARIMA"],
  "K-Means": ["Clustering"],
  "SentenceTransformers": ["SentenceTransformer"],
  "REST APIs": ["REST API"],
  "Causal inference": ["Propensity scores", "propensity score", "doubly robust"],
};

export function usedIn(skill: string): string[] {
  const needles = [skill, ...(aliases[skill] ?? [])].map((s) => s.toLowerCase());
  const word = (n: string) =>
    new RegExp(`(^|[^a-z0-9])${n.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}([^a-z0-9]|$)`, "i");
  const hit = (tools: string[], extra = "") =>
    tools.some((t) => needles.includes(t.toLowerCase())) ||
    needles.some((n) => n.length >= 3 && word(n).test(extra));
  const out: string[] = [];
  if (hit(leadRole.tools, leadRole.points.join(" "))) out.push("EY · Data & AI");
  for (const r of otherRoles) if (hit(r.tools)) out.push(r.org === "VARJAK" ? "VARJAK" : "EY · NLP & CRM");
  for (const p of projects) if (hit(p.tools, p.approach.join(" "))) out.push(p.title);
  return out;
}
