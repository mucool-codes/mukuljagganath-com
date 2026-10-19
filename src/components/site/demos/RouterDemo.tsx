import { useMemo, useState } from "react";

/**
 * A simplified, in-browser version of Tiered's rule-based fallback router.
 * The production router is an XGBoost classifier over 403 features; this only shows the idea.
 */

const TIERS = [
  { name: "Haiku", use: "Quick facts, short rewrites" },
  { name: "Sonnet", use: "Everyday code and writing" },
  { name: "Opus", use: "Multi-step reasoning, design" },
  { name: "Fable", use: "Hardest, longest problems" },
];

const EXAMPLES = [
  "What's the capital of Australia?",
  "Write a SQL query that finds duplicate emails in a users table.",
  "Design a rate limiter for a multi-region API and compare the trade-offs of token bucket vs sliding window.",
  "Prove step by step that the square root of 2 is irrational, then derive why the same argument fails for 4 and analyze how far it generalises.",
];

type Factor = { label: string; pts: number };

export function routePrompt(text: string) {
  const t = text.trim();
  const words = t ? t.split(/\s+/).length : 0;
  const lower = t.toLowerCase();
  const f: Factor[] = [];

  if (words > 120) f.push({ label: `Long prompt (${words} words)`, pts: 3 });
  else if (words > 40) f.push({ label: `Medium-length prompt (${words} words)`, pts: 1.5 });

  if (/```|\b(function|def|class|select|insert|regex|sql|bug|error|stack trace|typescript|python|query)\b|=>/i.test(t))
    f.push({ label: "Asks for or contains code", pts: 2 });

  const reasoning = lower.match(/\b(prove|derive|analy[sz]e|compare|trade-?offs?|design|architect\w*|optimi[sz]e|evaluate|critique|justify)\b/g) ?? [];
  if (reasoning.length) f.push({ label: `Reasoning words: ${[...new Set(reasoning)].slice(0, 3).join(", ")}`, pts: Math.min(3, reasoning.length * 1.5) });

  const questions = (t.match(/\?/g) ?? []).length;
  if (/step[- ]by[- ]step|\bthen\b.*\bthen\b|\bfirst\b.*\bthen\b/i.test(t) || questions > 1)
    f.push({ label: "Several steps or questions", pts: 1.5 });

  if (/\d\s*[-+*/^=]\s*\d|\b(integral|equation|probability|theorem|irrational|matrix|derivative)\b/i.test(t))
    f.push({ label: "Maths content", pts: 1.5 });

  if (words > 0 && words < 15 && /^(what|who|when|where|which|how many|define)\b/i.test(t))
    f.push({ label: "Short factual question", pts: -1 });

  const total = f.reduce((s, x) => s + x.pts, 0);
  const tier = total < 1.5 ? 0 : total < 3 ? 1 : total < 5.5 ? 2 : 3;
  return { words, tokens: Math.round(words * 1.33), factors: f, total, tier };
}

export default function RouterDemo() {
  const [text, setText] = useState(EXAMPLES[2]!);
  const r = useMemo(() => routePrompt(text), [text]);
  const max = 3;

  return (
    <div className="rounded-sm border border-border bg-background">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-3">
        <p className="label-mono">Route a prompt</p>
        <p className="font-mono text-label text-muted-foreground">Runs in your browser</p>
      </div>
      <div className="grid gap-5 p-4 md:grid-cols-2">
        <div>
          <label htmlFor="router-input" className="label-mono text-muted-foreground">Your prompt</label>
          <textarea
            id="router-input"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1.5 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-body outline-none focus:border-foreground"
          />
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Example prompts">
            {EXAMPLES.map((e, i) => (
              <button key={e} type="button" onClick={() => setText(e)} className={`rounded-sm border px-2 py-0.5 font-mono text-label transition-colors ${text === e ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"}`}>
                Example {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite">
          <p className="label-mono text-muted-foreground">Routed to</p>
          <ol className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {TIERS.map((tier, i) => (
              <li key={tier.name} className={`rounded-sm border px-2 py-2 transition-colors duration-200 ${i === r.tier ? "border-signal bg-signal/10" : "border-border text-muted-foreground"}`}>
                <span className="block font-mono text-label">Tier {i + 1}</span>
                <span className={`block font-serif text-[1.25rem] leading-tight ${i === r.tier ? "text-foreground" : ""}`}>{tier.name}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[14px]">
            <span className="font-medium">{TIERS[r.tier]!.name}</span> — {TIERS[r.tier]!.use.toLowerCase()}.{" "}
            {r.tier < 3 ? <span className="text-muted-foreground">Skips {3 - r.tier} pricier tier{3 - r.tier > 1 ? "s" : ""} versus always using the top model.</span> : <span className="text-muted-foreground">This one needs the top tier.</span>}
          </p>

          <p className="mt-4 label-mono text-muted-foreground">Why · ≈{r.tokens} tokens</p>
          {r.factors.length ? (
            <ul className="mt-2 space-y-1.5">
              {r.factors.map((x) => (
                <li key={x.label} className="grid grid-cols-[1fr_7rem_2.5rem] items-center gap-2 text-[13px]">
                  <span>{x.label}</span>
                  <span className="relative h-1.5 rounded-full bg-muted" aria-hidden>
                    <span className="absolute inset-y-0 left-1/2 w-px bg-border" />
                    <span
                      className={`absolute inset-y-0 rounded-full ${x.pts >= 0 ? "left-1/2 bg-signal" : "right-1/2 bg-muted-foreground"}`}
                      style={{ width: `${(Math.min(Math.abs(x.pts), max) / max) * 50}%` }}
                    />
                  </span>
                  <span className="text-right font-mono text-label">{x.pts > 0 ? "+" : ""}{x.pts}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-muted-foreground">No complexity signals — the cheapest tier is enough.</p>
          )}
        </div>
      </div>
      <p className="border-t border-border px-4 py-2.5 text-[12.5px] text-muted-foreground">
        A simplified version of Tiered's rule-based fallback, for illustration. The real router is an XGBoost model over 403 features.
      </p>
    </div>
  );
}
