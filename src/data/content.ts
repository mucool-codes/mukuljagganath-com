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
  architectureNote?: string;
  hardProblems: string[];
  results: string[];
  researchNote?: string;
  demoUrl: string;
  repoUrl: string;
};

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
    hardProblems: [
      "Root-caused a 5.4x GPU throughput drop to VRAM allocator thrashing.",
      "Found a silent download truncation causing a 5–9% dataset undercount.",
      "Two-tier leakage guard: content hash + commit-ID exclusion.",
    ],
    results: ["Retrieval infrastructure for a two-person research pipeline.", "Paper in preparation."],
    researchNote: "Paper in progress",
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
