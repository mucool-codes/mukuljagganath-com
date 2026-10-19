// All site content lives here. Edit freely — every claim is sourced from the resumes / project summaries.

export type LensId = "sde" | "backend" | "aiml";
export type Category = "Full-stack" | "Backend" | "ML/AI" | "Research";

export const profile = {
  name: "Mukul Jagganath N",
  monogram: "MJ",
  emailUser: "mukuljagganath",
  emailDomain: "gmail.com",
  github: "https://github.com/mucool-codes",
  linkedin: "https://www.linkedin.com/in/mukul-jagganath-06b527213",
  location: "Vellore, India · IST (UTC+5:30)",
  replies: "Usually within 24 hours",
  availability: ["2027 roles", "Internships", "Freelance"],
  headline: "I build dependable software, end to end.",
};

export const lenses: {
  id: LensId;
  label: string;
  subline: string;
  resume: string;
  order: string[];
  skillGroups: string[];
}[] = [
  {
    id: "sde",
    label: "Software Engineer",
    subline:
      "Final-year CSE at VIT Vellore. I ship software end to end — React/Next.js front ends, FastAPI and Node APIs, PostgreSQL schemas, automated tests and Docker deployments.",
    resume: "/resume/Mukul_Jagganath_Resume_SDE.pdf",
    order: ["referrai", "tiered", "analyzer", "trustgraph", "vulntriage"],
    skillGroups: ["Languages", "Frontend", "Backend & APIs", "Testing & Delivery"],
  },
  {
    id: "backend",
    label: "Backend",
    subline:
      "Backend-focused: async FastAPI services, normalised PostgreSQL schemas with managed migrations, idempotent financial workflows, JWT/RBAC security and containerised deployments.",
    resume: "/resume/Mukul_Jagganath_Resume_Backend.pdf",
    order: ["referrai", "tiered", "vulntriage", "analyzer", "trustgraph"],
    skillGroups: ["Backend & APIs", "Databases", "Testing & Delivery"],
  },
  {
    id: "aiml",
    label: "AI / ML",
    subline:
      "Applied ML and LLM systems that survive production: trained classifiers and contextual-bandit routers, FAISS retrieval over 184K+ functions, and SHAP-explained fraud and churn scoring.",
    resume: "/resume/Mukul_Jagganath_Resume_AIML.pdf",
    order: ["tiered", "trustgraph", "vulntriage", "referrai", "analyzer"],
    skillGroups: ["AI & ML", "Languages", "Databases"],
  },
];

export const now = [
  { k: "Studying", v: "Final year, B.Tech CSE · VIT Vellore" },
  { k: "Researching", v: "TrustGraph, with Prof. Padma Priya R" },
  { k: "Writing", v: "Paper on LLM vulnerability triage" },
  { k: "Last role", v: "SWE Intern, Wellora · May–Jul 2026" },
];

export const stats = [
  { value: "68", label: "pytest tests · ReferrAI" },
  { value: "~93%", label: "statement coverage · Analyzer" },
  { value: "184K+", label: "C functions indexed · research" },
  { value: "318", label: "tests passing · TrustGraph" },
];

export type ArchNode = { label: string; note: string };
export type Media = { src: string; thumb: string; alt: string; caption: string };
export type Decision = { title: string; body: string };

export type Project = {
  id: string;
  title: string;
  subtitle: string;
  categories: Category[];
  pitch: string;
  problem: string;
  built: string[];
  stack: string[];
  metric: string;
  arch: ArchNode[];
  archNote?: string;
  hardProblems: string[];
  decisions: Decision[];
  results: string[];
  researchNote?: string;
  /** Interface screens; shown with mediaNote as the caption source. */
  media?: Media[];
  mediaNote?: string;
  /** In-browser demo shown on the page. */
  demo?: "router" | "analyzer";
  /** Result charts drawn from real numbers in the write-up. */
  charts?: "trustgraph" | "triage";
  demoUrl: string;
  repoUrl: string;
};

const referraiScreens: Media[] = [
  { src: "/work/referrai/admin_overview.webp", thumb: "/work/referrai/admin_overview-thumb.webp", alt: "ReferrAI admin overview with revenue, commission and partner figures, a revenue chart and a needs-attention list", caption: "Admin overview: revenue, commissions, and what needs a decision today." },
  { src: "/work/referrai/record_a_sale.webp", thumb: "/work/referrai/record_a_sale-thumb.webp", alt: "Record a sale form showing a recorded sale and a duplicate-entry warning", caption: "Recording a sale. A repeated order ID is rejected instead of being credited twice." },
  { src: "/work/referrai/wallet.webp", thumb: "/work/referrai/wallet-thumb.webp", alt: "Partner wallet with balances, withdrawal request and an immutable ledger table", caption: "Partner wallet. Every balance change is a ledger row with the balance after it." },
  { src: "/work/referrai/conversions.webp", thumb: "/work/referrai/conversions-thumb.webp", alt: "Conversions table with an inspector showing click attribution and referral-quality factors", caption: "Conversions, with the attributed click and the factors behind each quality score." },
  { src: "/work/referrai/churn_risk.webp", thumb: "/work/referrai/churn_risk-thumb.webp", alt: "Churn risk table listing partners with scores and the model factors behind each", caption: "Churn risk, with the model's top factors next to every score." },
  { src: "/work/referrai/audit_log.webp", thumb: "/work/referrai/audit_log-thumb.webp", alt: "Audit log with a before-and-after view of a changed commission setting", caption: "Audit log: every admin change recorded with its before and after values." },
  { src: "/work/referrai/partner_dashboard.webp", thumb: "/work/referrai/partner_dashboard-thumb.webp", alt: "Partner dashboard with earnings, wallet balance, earnings chart and tier progress", caption: "Partner side: earnings, tier progress and standing." },
  { src: "/work/referrai/admin_partners.webp", thumb: "/work/referrai/admin_partners-thumb.webp", alt: "Partners table with tier, status, revenue and AI scores", caption: "Partners, with tier, status and AI scores in one table." },
];

export const projects: Project[] = [
  {
    id: "referrai",
    title: "ReferrAI",
    subtitle: "Referral & commission platform",
    categories: ["Full-stack", "Backend", "ML/AI"],
    pitch:
      "Partner referral platform with click attribution, commissions, an immutable wallet ledger and ML fraud scoring.",
    problem:
      "Businesses running partner referral programs need trustworthy attribution, commission and payouts, with fraud detection that never blocks money flowing.",
    built: [
      "Configurable first/last-click attribution, tier-based commissions, an immutable wallet ledger and audit-logged payout approvals.",
      "A strict 4-layer backend (routes → services → repositories → models) over a 16-table schema with Alembic migrations.",
      "Fraud, referral-quality and churn scoring with Isolation Forest, Random Forest, Gradient Boosting and SHAP, run as background tasks.",
      "Separate admin and partner route trees: admins review fraud flags, approve payouts and tune business rules; partners share links and QR codes and track their wallet.",
    ],
    stack: ["React 18", "FastAPI", "PostgreSQL 16", "SQLAlchemy 2 async", "Alembic", "scikit-learn", "SHAP", "Docker", "nginx"],
    metric: "68 tests · 16 tables",
    arch: [
      { label: "React SPA", note: "React 18 + Vite, with separate admin and partner route trees. Custom hooks wrap every API call." },
      { label: "nginx", note: "Serves the React build and proxies /api/* and the /r/{slug} click-tracking redirects to FastAPI." },
      { label: "FastAPI", note: "Async API with JWT auth and role-based access. Routes hold no business logic." },
      { label: "routes → services → repositories", note: "Attribution, commission and wallet rules live in services; every query lives in one repository class per entity." },
      { label: "PostgreSQL", note: "16 tables managed by Alembic. JSONB for settings and score factors; CHECK constraints enforce enum fields." },
    ],
    archNote: "After the money is committed, background tasks run the fraud, quality and churn models.",
    hardProblems: [
      "Idempotent commissions, so a conversion is never double-credited.",
      "Withdrawal auto-approval that composes a threshold check AND a no-fraud-flag check.",
      "The churn model returns a neutral 50 instead of 0 on failure — 0 would falsely claim “definitely retained”.",
      "Label encoders persisted with the model so training and inference never drift.",
    ],
    decisions: [
      { title: "Scoring never sits in the money path", body: "Commission and wallet writes commit first. Fraud and quality scoring run as background tasks afterwards, so a model that is slow or broken can never hold up a payout." },
      { title: "AI as an in-process package, not a microservice", body: "The scoring code shares the backend's process and database session but lives in its own sub-packages (scoring, discovery, explainability, training). One deploy, no network hop, and still a clean boundary." },
      { title: "Hybrid fraud detection", body: "An unsupervised Isolation Forest flags unusual click behaviour next to three deterministic rules: click velocity, device reuse across partners, and self-referral. Each rule is sandboxed so one failing check never hides the others." },
      { title: "Business rules read at call time", body: "The attribution model and its time window come from a settings table on every request, so changing them needs no redeploy — and every change lands in the audit log." },
    ],
    results: [
      "Shipped during a May–Jul 2026 internship at Wellora in a 2-engineer Agile team.",
      "68 pytest tests, including a dedicated degradation suite.",
      "4-service Docker Compose deployment with health-check-gated startup.",
    ],
    media: referraiScreens,
    mediaNote: "Interface designs · demo data",
    demoUrl: "", // TODO: live demo URL
    repoUrl: "", // TODO: GitHub repo URL
  },
  {
    id: "tiered",
    title: "Tiered",
    subtitle: "LLM inference routing gateway",
    categories: ["Full-stack", "Backend", "ML/AI"],
    pitch:
      "Routes every chat request to the cheapest LLM that can handle it, and proves the savings on a live dashboard.",
    problem: "Teams hardcode one expensive model for every request and overpay for simple queries.",
    built: [
      "A FastAPI gateway with an XGBoost router, a heuristic fallback and a provider registry (OpenAI / Anthropic / mock) over a 4-tier catalog.",
      "A dashboard of cost and latency savings, and a per-message routing trace.",
      "A separate research track comparing three routers on one 50K-query dataset and held-out split.",
    ],
    stack: ["React 19", "FastAPI", "SQLAlchemy", "XGBoost", "PyTorch", "sentence-transformers", "spaCy"],
    metric: "4-tier catalog · 403-dim features",
    arch: [
      { label: "Chat UI", note: "React 19 chat. A routing panel shows the classifier's confidence and how each candidate model compared." },
      { label: "FastAPI", note: "Saves the message, asks the router for a tier, then builds a token-budgeted context window, newest messages first." },
      { label: "ML router (XGBoost)", note: "Predicts one of 4 tiers from MiniLM embeddings plus 19 spaCy features (403 dimensions). Any error falls back to a rule-based router." },
      { label: "Provider registry", note: "Resolves the key per request (your key → system key → mock) and calls OpenAI, Anthropic or a mock provider." },
      { label: "RoutingTrace + UsageEvent", note: "Each answer stores why it was routed and what it cost against the top-tier baseline, written in one transaction." },
    ],
    archNote: "If the trained router can't load or predict, a heuristic router answers instead, so every request completes.",
    hardProblems: [
      "XGBoost over 403-dim features (MiniLM embeddings + 19 spaCy features) compared against a REINFORCE contextual bandit.",
      "Leakage-free train/val/test splits verified by an automated assertion.",
      "Fernet-encrypted bring-your-own API keys.",
      "A router failure degrades routing quality but never fails the request.",
    ],
    decisions: [
      { title: "A model that fails safely", body: "The trained router loads lazily. If loading or prediction throws for any reason, a rule-based router built on prompt length and keywords takes over, so a bad model file costs routing quality, not uptime." },
      { title: "Compare, don't assume", body: "Three routers — gradient-boosted trees, a neural network and a REINFORCE contextual bandit — were trained on the same 50K queries and judged on the same held-out split, with an automated check that no query leaks across splits." },
      { title: "Savings computed, not claimed", body: "Every request records what it actually cost and what the top-tier model would have cost. The dashboard aggregates those rows live, so the savings figure is always traceable to individual messages." },
      { title: "Your keys stay yours", body: "Bring-your-own API keys are encrypted at rest with Fernet and resolved per request, with a mock provider for development so the whole app runs without any key." },
    ],
    results: [
      "The dashboard computes real cost and latency savings against a fixed top-tier baseline from a normalised usage-event schema.",
      "A per-message routing trace shows why each model was chosen.",
    ],
    demo: "router",
    demoUrl: "", // TODO
    repoUrl: "", // TODO
  },
  {
    id: "analyzer",
    title: "Social Media Content Analyzer",
    subtitle: "LLM feedback on posts",
    categories: ["Full-stack", "ML/AI"],
    pitch: "Upload a post as a PDF or image and get engagement suggestions from an LLM, with a rule engine as backup.",
    problem: "Creators want concrete, fast feedback on hooks, hashtags, CTAs and readability before posting.",
    built: [
      "PDF extraction on the server and image OCR in a browser Web Worker, both producing a shared ExtractedDoc.",
      "An analysis route that calls Gemini, validates the output with Zod and falls back to a heuristic rule engine.",
      "Readability scoring (Flesch Reading Ease) and emoji counting that treats combined emoji as one.",
    ],
    stack: ["Next.js 15", "TypeScript", "Tesseract.js", "Zod", "Gemini", "Vitest", "Vercel"],
    metric: "~93% coverage · 10 Vitest suites",
    arch: [
      { label: "Upload", note: "Drag and drop with size and type checks in the browser; the server re-checks the file's actual bytes." },
      { label: "pdf-parse | OCR Web Worker", note: "PDFs are parsed on the server. Images are read in the browser with Tesseract.js, keeping work off Vercel's 10-second limit." },
      { label: "ExtractedDoc", note: "Both paths produce one shared, typed shape, so the rest of the app never cares where the text came from." },
      { label: "/api/analyze", note: "Rate-limited per IP; calls the model with a 12-second timeout." },
      { label: "Gemini + Zod", note: "Model output is cleaned, brace-matched and validated with Zod, retried once, then handed to the rule engine if still unusable." },
    ],
    archNote: "If the model is missing, slow, rate-limited or returns bad JSON twice, the rule engine produces the suggestions.",
    hardProblems: [
      "Split extraction to stay within Vercel's 10s / 4.5MB limits.",
      "Brace-aware JSON extraction from prose-wrapped LLM output.",
      "Magic-byte file sniffing instead of trusting client MIME types.",
      "A race-condition-safe async state machine.",
    ],
    decisions: [
      { title: "OCR in the browser", body: "Tesseract's ~10 MB engine and unbounded run time would risk Vercel's 10-second function limit. Running it in the browser removes that risk, costs nothing on the server, and images never leave the device; the trade-off is less control over OCR quality." },
      { title: "Assume the model will misbehave", body: "Responses are stripped of code fences, the outermost JSON object is extracted with string-aware brace tracking, then validated with Zod. One terser retry, then the rule engine. When the model returns too few suggestions, non-duplicate rule-based ones are merged in." },
      { title: "Stale responses can't win", body: "The UI is a reducer-driven state machine. A request sequence number stops a slow response for a file the user already replaced from overwriting the current result, and a second guard blocks double-click retries." },
      { title: "Honest limits", body: "The per-IP rate limiter is in memory and documented as not shared across serverless instances — a known limit, written down, rather than a surprise later." },
    ],
    results: [
      "Stayed fully functional when the upstream model was retired mid-project.",
      "~93% statement coverage across 10 Vitest suites.",
    ],
    demo: "analyzer",
    demoUrl: "", // TODO
    repoUrl: "https://github.com/mucool-codes/Social_media_analyser",
  },
  {
    id: "trustgraph",
    title: "TrustGraph",
    subtitle: "Trust-aware task offloading in vehicular fog networks",
    categories: ["Research", "ML/AI"],
    pitch:
      "A behavioural trust layer for roadside fog servers, plus an explainable rule for choosing where each vehicle's task runs.",
    problem: "A certificate proves who a roadside server is, not whether it is working correctly right now.",
    built: [
      "A discrete-event vehicular simulator written from scratch, GNN and per-node MLP trust models, and a fixed scoring rule (α·trust − β·latency − γ·load).",
      "Research with Prof. Padma Priya R (SCOPE, VIT), Sept–Oct 2026; solo developer; 318 tests.",
      "About 6,300 lines of core Python and 8,300 lines of experiment scripts, with a 16-page IEEE-format manuscript (co-authored).",
    ],
    stack: ["Python", "PyTorch", "PyTorch Geometric", "Discrete-event simulator", "pytest"],
    metric: "Deadline success 0.871 → 0.921",
    arch: [
      { label: "Simulator", note: "20 roadside servers and 60 vehicles on a grid of roads, with deadline-bound tasks and injected server faults." },
      { label: "Per-step graph", note: "Every step the network becomes a graph: 6 behavioural features per server, 3 per vehicle and 4 per link." },
      { label: "Trust model", note: "A GNN or a capacity-matched per-node network scores each server from 0 to 1, trained on deadlines a vehicle can actually observe." },
      { label: "α·trust − β·latency − γ·load", note: "A fixed, explainable rule picks the server. Setting α to 0 gives the no-trust baseline with otherwise identical behaviour." },
      { label: "Outcome feedback", note: "Each task's success or miss feeds the next step's features. The true fault state stays sealed away from all training code." },
    ],
    hardProblems: [
      "Pre-registered every hypothesis in git before running it.",
      "Sealed ground truth enforced by an import-graph test so labels can't leak.",
      "Exact decision explanations verified on 20,619 decisions.",
    ],
    decisions: [
      { title: "Decided before measured", body: "Every hypothesis, metric, threshold and verdict rule was committed to git before the run that tested it, and results were labelled by rule rather than by judgement. Commit timestamps prove the order." },
      { title: "Isolate what the graph adds", body: "Next to the GNN sit a capacity-matched per-node network (1,313 parameters) and a contained graph head (1,570 parameters) that can only beat it if neighbour evidence truly helps." },
      { title: "Weighted rule over a hard cutoff", body: "A hard trust threshold matched the weighted rule on success but ran out of eligible servers in 4.8–19.1% of decisions. The weighted rule always has a candidate." },
      { title: "The simplest model that works wins", body: "Across six pre-registered tests, including two built to favour the GNN, the lightweight per-node model matched it — and even a non-learned success-rate monitor came within 0.003–0.005. That points deployments at cheap signals first." },
    ],
    results: [
      "In simulation: faulty servers never avoided fell from 47% to 3%.",
      "Within 0.001–0.003 of a perfect-knowledge oracle.",
      "Showed a lightweight per-node model matches the GNN at a fraction of the cost.",
    ],
    researchNote: "IEEE-format manuscript, co-authored",
    charts: "trustgraph",
    demoUrl: "",
    repoUrl: "https://github.com/mucool-codes/TrustGraph",
  },
  {
    id: "vulntriage",
    title: "Vulnerability Triage",
    subtitle: "Static-analysis-conditioned retrieval",
    categories: ["Research", "ML/AI", "Backend"],
    pitch: "Does steering few-shot retrieval with static-analysis warnings make LLM vulnerability triage better?",
    problem: "Zero-shot LLM vulnerability triage on C code is unreliable.",
    built: [
      "Sharded, resumable UniXcoder embedding of 184K+ PrimeVul C functions into an exact FAISS IndexFlatIP.",
      "Retrieval conditioned on Cppcheck / Flawfinder CWE families in three modes: global, filter and boost.",
      "Six frozen experiment configs (A0–A5) for a two-person paper; the LLM-verdict and scoring stages are still being built.",
    ],
    stack: ["Python", "PyTorch", "UniXcoder", "FAISS", "Parquet", "Cppcheck", "Flawfinder", "pytest"],
    metric: "184K+ C functions indexed",
    arch: [
      { label: "PrimeVul", note: "184,427 C functions from real projects, each labelled vulnerable or not, with its CWE and commit." },
      { label: "Static analysis → CWE family", note: "Cppcheck and Flawfinder warnings are mapped onto a 15-family CWE taxonomy." },
      { label: "UniXcoder embeddings", note: "Code-aware embeddings, mean-pooled and L2-normalised, written in resumable 20K-row shards." },
      { label: "FAISS IndexFlatIP", note: "Exact search rather than approximate, so recall loss can't muddy the experiment." },
      { label: "Conditioned retrieval", note: "Global, filter or boost by CWE family. Filter falls back to boost when too few matches survive; a leakage guard checks every query." },
      { label: "LLM verdict", note: "Next stage, in progress: the model sees the exemplars plus the static-analysis hint and returns a structured verdict." },
    ],
    hardProblems: [
      "Root-caused a 5.4x GPU throughput drop to VRAM allocator thrashing.",
      "Found a silent download truncation causing a 5–9% dataset undercount.",
      "Two-tier leakage guard: content hash + commit-ID exclusion.",
    ],
    decisions: [
      { title: "Exact search on purpose", body: "An approximate index would be faster, but its recall loss would blur the very comparison the paper is about. Exact inner-product search keeps the retrieval ablation clean." },
      { title: "Check before “fixing”", body: "An early benchmark showed filter mode falling back 98% of the time. Tracing it query by query showed a benchmark artifact — CWE labels are 5.1% populated in the test queries versus 47.3% in training — confirmed three independent ways before the finding was withdrawn, instead of changing working code." },
      { title: "One-line ablations", body: "Six experiment configs are four boolean flags on one pipeline, so the headline comparison differs by exactly one line of YAML." },
      { title: "Interface first", body: "The retrieve() contract was frozen early so a teammate could build against a stub before the implementation existed." },
    ],
    results: ["Retrieval infrastructure for a two-person research pipeline.", "Paper in preparation."],
    researchNote: "Paper in progress",
    charts: "triage",
    demoUrl: "",
    repoUrl: "", // TODO
  },
];

export const filters: ("All" | Category)[] = ["All", "Full-stack", "Backend", "ML/AI"];

export const experience = {
  role: "Software Engineering Intern",
  company: "Wellora — ReferrAI",
  dates: "May 2026 – Jul 2026",
  bullets: [
    "Built and shipped ReferrAI, a full-stack referral & commission platform (React 18, async FastAPI, PostgreSQL 16), in a 2-engineer Agile team, owning a strict 4-layer backend (routes → services → repositories → models) over a 16-table schema with Alembic migrations.",
    "Core transactional engine: configurable first/last-click attribution, tier-based commissions with idempotency guards against double-crediting, an immutable wallet ledger and audit-logged payout approvals.",
    "JWT auth, role-based access, bcrypt hashing and purpose-scoped password-reset tokens.",
    "AI scoring layer (Isolation Forest, Random Forest, Gradient Boosting + SHAP) for fraud, referral quality and churn, run as background tasks with graceful degradation, so model failures never block payouts.",
    "68 pytest tests including a dedicated degradation suite; 4-service Docker Compose (nginx → frontend/backend → PostgreSQL) with health-check-gated startup.",
  ],
  education: "B.Tech Computer Science and Engineering, Vellore Institute of Technology · 2023 – 2027",
};

export const research = {
  intro: "Research built to be reproducible.",
  ids: ["trustgraph", "vulntriage"],
};

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "SQL", "C++", "C"] },
  { group: "Frontend", items: ["React", "Next.js", "Vite", "React Router", "Tailwind CSS"] },
  { group: "Backend & APIs", items: ["FastAPI", "Node.js", "REST API design", "JWT & RBAC", "Pydantic", "async SQLAlchemy"] },
  { group: "Databases", items: ["PostgreSQL", "MySQL", "SQLite", "Neo4j", "Alembic migrations", "Query optimisation"] },
  { group: "AI & ML", items: ["scikit-learn", "XGBoost", "PyTorch", "PyTorch Geometric", "SHAP", "FAISS", "RAG", "LLM apps", "Contextual bandits"] },
  { group: "Testing & Delivery", items: ["pytest", "Vitest", "Docker", "Docker Compose", "nginx", "Git/GitHub", "Vercel", "Linux", "Agile/Scrum"] },
];

export const skillsNote =
  "I use AI coding assistants daily and validate every output with tests, schema checks and code review.";

// Web3Forms access key. Public by design: it can only send email to mukuljagganath@gmail.com.
// Can be overridden at build time with VITE_WEB3FORMS_KEY.
export const web3formsKey = "5daec81d-09c9-4b2c-80ca-67df14c6cdf7";

export const contactOptions = {
  roleTypes: ["Full-time 2027", "Internship", "Contract"],
  projectTypes: ["Web app", "Backend & API", "AI/ML integration", "Other"],
  budgets: ["< ₹25k", "₹25k–75k", "₹75k–2L", "2L+", "Not sure"],
};
