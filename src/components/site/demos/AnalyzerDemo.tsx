import { useMemo, useState } from "react";
import { AlertCircle, Check } from "lucide-react";

/**
 * In-browser rule checks modelled on the Analyzer's fallback engine:
 * Flesch Reading Ease, hook strength, hashtags, CTA, shouting, line breaks, bare links, emoji.
 */

const SAMPLE = `I am really excited to share that after a lot of hard work over the summer I have finally finished building my new referral platform project.

It handles click attribution, commissions and payouts, and the fraud model can fail without ever blocking anyone's money.

#backend #python #fastapi #postgres #react #machinelearning #opentowork #coding`;

function syllables(word: string) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

function emojiCount(text: string) {
  const seg = typeof Intl !== "undefined" && "Segmenter" in Intl
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment)
    : Array.from(text);
  return seg.filter((g) => /\p{Extended_Pictographic}/u.test(g)).length;
}

type Check = { ok: boolean; label: string; tip?: string };

export function analyzePost(text: string) {
  const t = text.trim();
  const noTags = t.replace(/#[\p{L}\p{N}_]+/gu, " ").replace(/https?:\/\/\S+/g, " ");
  const words = noTags.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const sentences = Math.max(1, (noTags.match(/[.!?]+(\s|$)/g) ?? []).length);
  const syl = words.reduce((s, w) => s + syllables(w), 0);
  const flesch = words.length ? Math.round(206.835 - 1.015 * (words.length / sentences) - 84.6 * (syl / words.length)) : 0;
  const hashtags = (t.match(/#[\p{L}\p{N}_]+/gu) ?? []).length;
  const emoji = emojiCount(t);
  const firstLine = t.split("\n").find((l) => l.trim())?.trim() ?? "";
  const hookWords = firstLine.split(/\s+/).filter(Boolean).length;
  const strongHook = hookWords > 0 && (hookWords <= 12 || /\?|\d/.test(firstLine));
  const cta =
    /\b(comment below|drop a comment|share (this|it|with)|follow (me|for|along)|subscribe|sign up|dm me|link in bio|click (the|here)|tag a|save (this|it)|let me know|what do you think|would you|repost)\b/i.test(t) ||
    /\?\s*(\n|#|$)/.test(t);
  const shouty = (noTags.match(/\b[A-Z]{3,}\b/g) ?? []).filter((w) => !/^(API|SQL|AI|ML|CEO|USA|UK|HTML|CSS|LLM|PDF|URL)$/.test(w)).length;
  const links = (t.match(/https?:\/\/\S+/g) ?? []).length;

  const checks: Check[] = [
    strongHook
      ? { ok: true, label: `Opening line is punchy (${hookWords} words)` }
      : { ok: false, label: `Opening line is ${hookWords} words`, tip: "Cut it under 12 words, or open with a question or a number." },
    cta
      ? { ok: true, label: "Has a call to action" }
      : { ok: false, label: "No call to action", tip: "End with a question or ask readers to comment, share or follow." },
    hashtags === 0
      ? { ok: false, label: "No hashtags", tip: "Add 1–3 specific hashtags so the post can be found." }
      : hashtags > 5
        ? { ok: false, label: `${hashtags} hashtags`, tip: "Trim to the 3–5 most specific ones; long tag walls read as spam." }
        : { ok: true, label: `${hashtags} hashtag${hashtags > 1 ? "s" : ""}` },
    shouty >= 3
      ? { ok: false, label: `${shouty} words in ALL CAPS`, tip: "All caps reads as shouting; keep it for one word at most." }
      : { ok: true, label: "No shouting" },
    t.length > 280 && !t.includes("\n")
      ? { ok: false, label: "One long block of text", tip: "Break it into short paragraphs so it scans on a phone." }
      : { ok: true, label: "Easy to scan" },
    links > 0 && words.length < 8
      ? { ok: false, label: "Link with little context", tip: "Say what the link is and why it's worth a click." }
      : { ok: true, label: links ? "Links have context" : "No bare links" },
  ];
  return { flesch, words: words.length, hashtags, emoji, checks };
}

function band(score: number) {
  if (score >= 70) return "easy to read";
  if (score >= 50) return "fairly readable";
  return "hard to read";
}

export default function AnalyzerDemo() {
  const [text, setText] = useState(SAMPLE);
  const a = useMemo(() => analyzePost(text), [text]);
  const passed = a.checks.filter((c) => c.ok).length;

  return (
    <div className="rounded-sm border border-border bg-background">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-3">
        <p className="label-mono">Check a post</p>
        <p className="font-mono text-label text-muted-foreground">Runs in your browser</p>
      </div>
      <div className="grid gap-5 p-4 md:grid-cols-2">
        <div>
          <label htmlFor="analyzer-input" className="label-mono text-muted-foreground">Paste a post</label>
          <textarea
            id="analyzer-input"
            rows={9}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1.5 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-body outline-none focus:border-foreground"
          />
        </div>
        <div aria-live="polite">
          <dl className="grid grid-cols-4 border-y border-border">
            {[
              ["Readability", String(a.flesch)],
              ["Words", String(a.words)],
              ["Hashtags", String(a.hashtags)],
              ["Emoji", String(a.emoji)],
            ].map(([k, v], i) => (
              <div key={k} className={`py-2.5 ${i ? "border-l border-border pl-2.5" : ""}`}>
                <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">{k}</dt>
                <dd className="mt-1 font-mono text-[1.25rem] leading-none">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Flesch Reading Ease {a.flesch}: {band(a.flesch)}. {passed}/{a.checks.length} checks pass.
          </p>
          <ul className="mt-3 space-y-2">
            {a.checks.map((c) => (
              <li key={c.label} className="grid grid-cols-[1.25rem_1fr] gap-1.5 text-[13.5px] leading-snug">
                {c.ok
                  ? <Check aria-label="Pass" size={15} strokeWidth={1.75} className="mt-0.5 text-signal" />
                  : <AlertCircle aria-label="Suggestion" size={15} strokeWidth={1.75} className="mt-0.5 text-destructive" />}
                <span>
                  {c.label}
                  {c.tip && <span className="block text-muted-foreground">{c.tip}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="border-t border-border px-4 py-2.5 text-[12.5px] text-muted-foreground">
        Rule checks modelled on the Analyzer's fallback engine. The full app also reads PDFs and images and asks Gemini for suggestions.
      </p>
    </div>
  );
}
