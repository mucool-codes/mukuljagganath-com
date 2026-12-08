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
  architecture: string[];
  /** One plain-language note per architecture stage, used by the scroll-told case study. */
  archNotes: string[];
  architectureNote?: string;
  hardProblems: string[];
  results: string[];
  researchNote?: string;
  demoUrl: string;
  repoUrl: string;
  /** Interface screenshots, shown in a browser frame with a full-screen viewer. */
  media?: Media[];
  mediaNote?: string;
};

export type Media = { src: string; thumb: string; label: string; alt: string; caption: string };

const shot = (path: string, label: string, alt: string, caption: string): Media => ({
  src: `/work/${path}.webp`, thumb: `/work/${path}-thumb.webp`, label, alt, caption,
});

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
    ],
    stack: ["React 18", "FastAPI", "PostgreSQL 16", "SQLAlchemy 2 async", "Alembic", "scikit-learn", "SHAP", "Docker", "nginx"],
    metric: "68 tests · 16 tables",
    architecture: ["React SPA", "nginx", "FastAPI", "routes → services → repositories", "PostgreSQL"],
    archNotes: ["A partner clicks a referral link or opens the dashboard: a React 18 app with separate admin and partner areas.", "nginx serves the built app and passes /api calls and the /r/{slug} click-tracking redirects to the backend.", "Async FastAPI checks the JWT and the user's role. Routes stay thin: no business rules, no SQL.", "Services apply attribution, commission tiers and wallet rules; each entity has one repository that owns its queries.", "PostgreSQL 16 stores 16 tables with Alembic migrations. Every wallet change is an immutable ledger row, and payouts are audit-logged."],
    architectureNote: "background tasks → ML scorers (fraud, quality, churn)",
    hardProblems: [
      "Idempotent commissions, so a conversion is never double-credited.",
      "Withdrawal auto-approval that composes a threshold check AND a no-fraud-flag check.",
      "The churn model returns a neutral 50 instead of 0 on failure — 0 would falsely claim “definitely retained”.",
      "Label encoders persisted with the model so training and inference never drift.",
    ],
    results: [
      "Shipped during a May–Jul 2026 internship at Wellora in a 2-engineer Agile team.",
      "68 pytest tests, including a dedicated degradation suite.",
      "4-service Docker Compose deployment with health-check-gated startup.",
    ],
    media: [
      shot("referrai/admin_overview", "Admin · Overview", "ReferrAI admin overview with revenue referred, commission earned, pending payouts and open fraud alerts, a daily revenue chart and a needs-attention list", "Admin overview: revenue, commissions, pending payouts and what needs a decision today."),
      shot("referrai/partner_dashboard", "Partner · Dashboard", "ReferrAI partner dashboard with wallet balance, daily earnings chart, tier progress and recent conversions", "Partner dashboard: wallet balance, daily earnings, tier progress and recent conversions."),
      shot("referrai/fraud_alerts", "Admin · Fraud alerts", "ReferrAI fraud alerts table listing partners, the suspicious signal, a risk score out of 100 and status", "Fraud alerts: suspicious referral activity scored by the risk engine and queued for review."),
      shot("referrai/payouts", "Admin · Payouts", "ReferrAI payouts page with pending, approved, paid and on-hold totals and a table of withdrawal requests with risk levels", "Payouts: every withdrawal request carries a risk level and is reviewed before money moves."),
    ],
    mediaNote: "Demo data",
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
    ],
    stack: ["React 19", "FastAPI", "SQLAlchemy", "XGBoost", "PyTorch", "sentence-transformers", "spaCy"],
    metric: "4-tier catalog · 403-dim features",
    architecture: ["Chat UI", "FastAPI", "ML router (XGBoost)", "Provider registry", "RoutingTrace + UsageEvent"],
    archNotes: ["A user sends a message from the React 19 chat, which shows which model answered and why.", "FastAPI stores the message, then asks the router which of the 4 tiers it needs.", "An XGBoost classifier reads 403 features (MiniLM embeddings + 19 spaCy features). If it fails, a rule-based router answers instead.", "The provider registry picks the key (yours, the system's or a mock) and calls OpenAI, Anthropic or the mock.", "Each answer records why it was routed and what it cost against the top-tier baseline, so the savings dashboard is real."],
    architectureNote: "heuristic router as backup, so every request completes",
    hardProblems: [
      "XGBoost over 403-dim features (MiniLM embeddings + 19 spaCy features) compared against a REINFORCE contextual bandit.",
      "Leakage-free train/val/test splits verified by an automated assertion.",
      "Fernet-encrypted bring-your-own API keys.",
      "A router failure degrades routing quality but never fails the request.",
    ],
    results: [
      "The dashboard computes real cost and latency savings against a fixed top-tier baseline from a normalised usage-event schema.",
      "A per-message routing trace shows why each model was chosen.",
    ],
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
    ],
    stack: ["Next.js 15", "TypeScript", "Tesseract.js", "Zod", "Gemini", "Vitest", "Vercel"],
    metric: "~93% coverage · 10 Vitest suites",
    architecture: ["Upload", "pdf-parse | OCR Web Worker", "ExtractedDoc", "/api/analyze", "Gemini + Zod"],
    archNotes: ["A creator drops in a PDF or an image of their post; size and type are checked in the browser and again on the server.", "PDFs are parsed on the server; images are read in the browser with Tesseract.js to stay inside Vercel's 10-second limit.", "Both paths produce the same typed shape, so the rest of the app never cares where the text came from.", "The analysis route is rate-limited per IP and calls the model with a 12-second timeout.", "Gemini's reply is cleaned and validated with Zod; if it's still unusable, a rule engine writes the suggestions."],
    architectureNote: "malformed or missing LLM output → heuristic rule engine",
    hardProblems: [
      "Split extraction to stay within Vercel's 10s / 4.5MB limits.",
      "Brace-aware JSON extraction from prose-wrapped LLM output.",
      "Magic-byte file sniffing instead of trusting client MIME types.",
      "A race-condition-safe async state machine.",
    ],
    results: [
      "Stayed fully functional when the upstream model was retired mid-project.",
      "~93% statement coverage across 10 Vitest suites.",
    ],
    media: [
      shot("analyzer/results", "Results", "Content Analyzer results: text extracted from a scanned Instagram post beside four prioritised suggestions", "Results: text pulled from a scanned post, with suggestions for the hook, call to action, hashtags and length, most important first."),
    ],
    mediaNote: "Sample post",
    demoUrl: "", // TODO
    repoUrl: "", // TODO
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
    ],
    stack: ["Python", "PyTorch", "PyTorch Geometric", "Discrete-event simulator", "pytest"],
    metric: "Deadline success 0.871 → 0.921",
    architecture: ["Simulator", "Per-step graph", "Trust model", "α·trust − β·latency − γ·load", "Outcome feedback"],
    archNotes: ["A discrete-event simulator moves 60 vehicles past 20 roadside servers, with deadline-bound tasks and injected faults.", "Every step the network becomes a graph, with behavioural features for each server, vehicle and link.", "A GNN or a per-node network scores each server's trustworthiness from outcomes a vehicle can actually observe.", "A fixed, explainable rule picks the server; every decision can be broken down into its trust, latency and load parts.", "Each task's success or miss feeds the next step. The true fault state stays sealed away from all training code."],
    hardProblems: [
      "Pre-registered every hypothesis in git before running it.",
      "Sealed ground truth enforced by an import-graph test so labels can't leak.",
      "Exact decision explanations verified on 20,619 decisions.",
    ],
    results: [
      "In simulation: faulty servers never avoided fell from 47% to 3%.",
      "Within 0.001–0.003 of a perfect-knowledge oracle.",
      "Showed a lightweight per-node model matches the GNN at a fraction of the cost.",
    ],
    researchNote: "IEEE-format manuscript, co-authored",
    media: [
      shot("trustgraph/network", "Simulation · Network", "TrustGraph live simulation: a network of roadside servers and vehicles with degraded nodes marked, simulation status and recent trust decisions", "Live simulation: roadside servers, moving vehicles and degraded nodes, with every server choice open to inspection."),
    ],
    mediaNote: "Simulation run · seed 100",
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
    ],
    stack: ["Python", "PyTorch", "UniXcoder", "FAISS", "Parquet", "Cppcheck", "Flawfinder", "pytest"],
    metric: "184K+ C functions indexed",
    architecture: ["PrimeVul", "Static analysis → CWE family", "UniXcoder embeddings", "FAISS IndexFlatIP", "Conditioned retrieval", "LLM verdict"],
    archNotes: ["Start from PrimeVul: 184K+ real C functions, labelled vulnerable or not.", "Cppcheck and Flawfinder warnings are mapped to a family of weakness types (CWE).", "Each function is embedded with UniXcoder in resumable shards, so a crash costs one shard, not the whole run.", "An exact FAISS index, so approximate search can't blur the experiment.", "Retrieval can be steered by the weakness family, with a leakage guard on every query.", "Next stage, in progress: the LLM sees the examples plus the hint and returns a structured verdict."],
    hardProblems: [
      "Root-caused a 5.4x GPU throughput drop to VRAM allocator thrashing.",
      "Found a silent download truncation causing a 5–9% dataset undercount.",
      "Two-tier leakage guard: content hash + commit-ID exclusion.",
    ],
    results: ["Retrieval infrastructure for a two-person research pipeline.", "Paper in preparation."],
    researchNote: "Paper in progress",
    media: [
      shot("vulntriage/findings", "Triage · Findings", "Vulnerability Triage interface: C source with flagged lines beside findings that give the CWE, probability and static-analysis evidence", "Triage view: each flagged function gets a weakness type (CWE), a probability and the static-analysis evidence behind the verdict."),
    ],
    mediaNote: "Interface preview of the in-progress LLM stage · sample input",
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
  projectTypes: ["Website", "Web app", "Backend & API", "AI/ML integration", "Other"],
  budgets: ["< ₹25k", "₹25k–75k", "₹75k–2L", "2L+", "Not sure"],
};

// ---- "Plan your website" builder ----
// Timelines are rough planning ranges in weeks. Edit them freely.
export type SiteType = { id: string; label: string; blurb: string; weeks: [number, number]; pages: string[]; projectType: string };
export type BuilderFeature = { id: string; label: string; weeks: [number, number] };

export const builder = {
  types: [
    { id: "portfolio", label: "Portfolio", blurb: "Show your work and get enquiries", weeks: [1, 2], pages: ["Home", "Work", "About", "Contact"], projectType: "Website" },
    { id: "business", label: "Business site", blurb: "Services, trust and leads", weeks: [2, 3], pages: ["Home", "Services", "About", "Contact"], projectType: "Website" },
    { id: "shop", label: "Online store", blurb: "Products, cart and checkout", weeks: [4, 6], pages: ["Home", "Shop", "Product", "Cart"], projectType: "Website" },
    { id: "app", label: "Web app", blurb: "Accounts, data and dashboards", weeks: [6, 10], pages: ["Landing", "Sign in", "Dashboard", "Settings"], projectType: "Web app" },
  ] satisfies SiteType[],
  extraPages: ["About", "Services", "Work", "Blog", "Pricing", "FAQ", "Team", "Contact"],
  /** Added per page beyond the type's starting set. */
  extraPageWeeks: [0.25, 0.5] as [number, number],
  features: [
    { id: "form", label: "Contact form", weeks: [0, 0.25] },
    { id: "cms", label: "Edit content yourself", weeks: [0.5, 1] },
    { id: "booking", label: "Bookings", weeks: [1, 1.5] },
    { id: "payments", label: "Online payments", weeks: [1, 2] },
    { id: "accounts", label: "User accounts", weeks: [1, 2] },
    { id: "admin", label: "Admin dashboard", weeks: [1.5, 3] },
    { id: "ai", label: "AI assistant", weeks: [1, 2] },
    { id: "i18n", label: "Multiple languages", weeks: [0.5, 1] },
  ] satisfies BuilderFeature[],
  note: "A rough planning range, not a quote. I'll confirm scope and timeline after a short call.",
};
