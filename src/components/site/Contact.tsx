import { useEffect, useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { contactOptions, profile, web3formsKey } from "@/data/content";
import { SectionLabel } from "./Primitives";
import { useEmail } from "./hooks";
import { Magnetic } from "./Polish";

type Tab = "hiring" | "project";
type Fields = Record<string, string>;

const fieldsFor: Record<Tab, string[]> = {
  hiring: ["name", "email", "company", "role_title", "role_type", "location", "message"],
  project: ["name", "email", "project_type", "budget", "timeline", "message"],
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validate(tab: Tab, v: Fields): Fields {
  const e: Fields = {};
  if (!v["name"]) e["name"] = "Please enter your name";
  if (!v["email"]) e["email"] = "Please enter your email";
  else if (!EMAIL_RE.test(v["email"])) e["email"] = "Please enter a valid email";
  if (tab === "hiring" && !v["company"]) e["company"] = "Please enter your company";
  if (!v["message"] || v["message"].length < 10) e["message"] = "Please add a few more details";
  return e;
}
const labels: Record<string, string> = {
  name: "Name", email: "Email", message: "Message", company: "Company", role_title: "Role title",
  role_type: "Role type", location: "Location / Remote", project_type: "Project type", budget: "Budget range", timeline: "Timeline",
};
const placeholders: Record<string, string> = {
  hiring: "What's the role, and what would I be working on?",
  project: "What are you building, and where do you need help?",
};

export function Contact() {
  const email = useEmail();
  const [tab, setTab] = useState<Tab>("hiring");
  const [f, setF] = useState<Fields>({});
  const [errors, setErrors] = useState<Fields>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sent, setSent] = useState<Fields>({});
  const [bot, setBot] = useState(false);

  // The website builder can hand over a ready-made brief.
  useEffect(() => {
    const onPlan = (e: Event) => {
      const d = (e as CustomEvent<Fields>).detail;
      setTab("project");
      setErrors({});
      setStatus("idle");
      setF((p) => ({ ...p, ...d }));
    };
    window.addEventListener("plan:prefill", onPlan);
    return () => window.removeEventListener("plan:prefill", onPlan);
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setF((p) => ({ ...p, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const data: Fields = Object.fromEntries(
      fieldsFor[tab].map((k) => [k, (f[k] ?? "").trim().slice(0, k === "message" ? 3000 : 200)]).filter(([, v]) => v !== ""),
    );
    const errs = validate(tab, data);
    if (Object.keys(errs).length) {
      setErrors(errs);
      document.getElementById(`contact-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    const v = data as { name: string; email: string; company?: string } & Fields;
    if (bot) { setSent(v); setStatus("sent"); return; } // honeypot: pretend success, send nothing
    setStatus("sending");
    try {
      const key = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined) || web3formsKey;
      if (!key) throw new Error("missing key");
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: tab === "hiring"
            ? `[mukuljagganath.com] Hiring enquiry from ${v.name} @ ${v.company}`
            : `[mukuljagganath.com] Project enquiry from ${v.name}`,
          from_name: "mukuljagganath.com",
          replyto: v.email,
          enquiry_type: tab === "hiring" ? "Hiring" : "Project",
          botcheck: false,
          ...v,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error("failed");
      setSent(v);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const input = "mt-1.5 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-body outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-foreground aria-[invalid=true]:border-destructive";
  const field = (k: string, required = false, type = "text") => (
    <div>
      <label htmlFor={`contact-${k}`} className="label-mono text-muted-foreground">{labels[k]}{required && <span className="text-signal-ink"> *</span>}</label>
      {k === "message" ? (
        <textarea id={`contact-${k}`} rows={Math.min(12, Math.max(5, (f[k] ?? "").split("\n").length + 1))} value={f[k] ?? ""} onChange={set(k)} placeholder={placeholders[tab]} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `err-${k}` : undefined} className={input} />
      ) : (
        <input id={`contact-${k}`} type={type} value={f[k] ?? ""} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `err-${k}` : undefined} autoComplete={k === "name" ? "name" : k === "email" ? "email" : k === "company" ? "organization" : undefined} className={input} />
      )}
      {errors[k] && <p id={`err-${k}`} className="mt-1 font-mono text-label text-destructive">{errors[k]}</p>}
    </div>
  );
  const select = (k: string, opts: string[]) => (
    <div>
      <label htmlFor={`contact-${k}`} className="label-mono text-muted-foreground">{labels[k]}</label>
      <select id={`contact-${k}`} value={f[k] ?? ""} onChange={set(k)} className={input}>
        <option value="">Select</option>
        {opts.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <section id="contact" aria-labelledby="contact-title" className="container-site py-16 md:py-20">
      <SectionLabel n="06" title="Contact" />
      <div className="grid grid-cols-12 gap-x-6 gap-y-10">
        <div className="col-span-12 md:col-span-7">
          <h2 id="contact-title" className="font-serif text-[2.5rem] leading-[1.05] md:text-h2">Let's build something.</h2>
          <p className="mt-3 max-w-[52ch] text-muted-foreground">Hiring for a 2027 role or internship, or need something built? Tell me a little about it and I'll reply by email.</p>
          <div aria-live="polite" className="mt-8">
            <AnimatePresence mode="wait" initial={false}>
              {status === "sent" ? (
                <motion.div key="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="border-t border-foreground pt-6">
                  <p className="text-lead">Thanks {sent["name"]}. I usually reply within 24 hours.</p>
                  <p className="mt-1 text-muted-foreground">Here's what you sent:</p>
                  <dl className="mt-6 border-t border-border">
                    {Object.entries(sent).map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-border py-2">
                        <dt className="label-mono text-muted-foreground">{labels[k]}</dt>
                        <dd className="whitespace-pre-wrap break-words">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-5">
                  <div role="tablist" aria-label="Enquiry type" className="inline-flex rounded-sm border border-foreground/80">
                    {(["hiring", "project"] as Tab[]).map((t) => (
                      <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setErrors({}); }}
                        className={`px-4 py-2 font-mono text-label transition-colors duration-150 ${tab === t ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>
                        {t === "hiring" ? "I'm hiring" : "I have a project"}
                      </button>
                    ))}
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {field("name", true)}
                    {field("email", true, "email")}
                    {tab === "hiring" ? (
                      <>
                        {field("company", true)}
                        {field("role_title")}
                        {select("role_type", contactOptions.roleTypes)}
                        {field("location")}
                      </>
                    ) : (
                      <>
                        {select("project_type", contactOptions.projectTypes)}
                        {select("budget", contactOptions.budgets)}
                        <div className="sm:col-span-2">{field("timeline")}</div>
                      </>
                    )}
                  </div>
                  {field("message", true)}
                  <input type="checkbox" name="botcheck" checked={bot} onChange={(e) => setBot(e.target.checked)} className="hidden" tabIndex={-1} aria-hidden autoComplete="off" />
                  <Magnetic>
                    <button type="submit" disabled={status === "sending"} className="inline-flex h-11 items-center gap-2 rounded-sm bg-signal px-6 font-medium text-signal-foreground hover:opacity-90 disabled:opacity-60">
                      {status === "sending" && <Loader2 size={16} strokeWidth={1.5} className="animate-spin" aria-hidden />}
                      {status === "sending" ? "Sending…" : "Send enquiry"}
                    </button>
                  </Magnetic>
                  {status === "error" && (
                    <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">
                      That didn't send. Please email me directly at{" "}
                      <a className="link-ink" href={email ? `mailto:${email}` : "#"}>{email}</a>.
                    </p>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
        <aside className="col-span-12 md:col-span-4 md:col-start-9" aria-label="Contact details">
          <dl className="border-t border-border font-mono text-label">
            {[
              ["Email", <a key="e" className="link-ink normal-case" href={email ? `mailto:${email}` : "#"}>{email}</a>],
              ["LinkedIn", <a key="l" className="link-ink" href={profile.linkedin} target="_blank" rel="noreferrer">mukul-jagganath ↗</a>],
              ["GitHub", <a key="g" className="link-ink" href={profile.github} target="_blank" rel="noreferrer">mucool-codes ↗</a>],
              ["Based in", profile.location],
              ["Replies", profile.replies],
            ].map(([k, v]) => (
              <div key={k as string} className="border-b border-border py-3">
                <dt className="uppercase tracking-[0.08em] text-muted-foreground">{k}</dt>
                <dd className="mt-1 break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}
