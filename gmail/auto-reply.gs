/**
 * mukuljagganath.com: automatic acknowledgement for website enquiries.
 *
 * Runs inside Google Apps Script (script.google.com) on your own Gmail account.
 * Every 5 minutes it looks for new enquiry emails sent by the website (via Web3Forms),
 * sends the visitor a short "thanks, I got your message" email from your Gmail,
 * and labels the enquiry so it is never acknowledged twice.
 *
 * Setup (once):
 *   1. Paste this file into a new project at script.google.com.
 *   2. Select the function "setup" and click Run. Allow the Gmail permissions.
 *   That's it. "setup" creates the labels and the 5-minute timer.
 *
 * To stop it: select "stopAutoReply" and click Run.
 */

// ---------- Settings you can edit ----------
const CONFIG = {
  myName: "Mukul Jagganath N",
  myEmail: "mukuljagganath@gmail.com",
  site: "https://mukuljagganath.com",
  subjectTag: "[mukuljagganath.com]",
  labelAll: "Enquiries",
  labelDone: "Enquiries/Acknowledged",
  lookBackDays: 3,     // only acknowledge enquiries newer than this
  maxPerRun: 20,       // safety cap per 5-minute run
};

// ---------- Entry points ----------

/** Run once by hand: creates labels and the 5-minute trigger. */
function setup() {
  getOrCreateLabel_(CONFIG.labelAll);
  getOrCreateLabel_(CONFIG.labelDone);
  stopAutoReply(); // remove old triggers so we never end up with duplicates
  ScriptApp.newTrigger("acknowledgeEnquiries").timeBased().everyMinutes(5).create();
  acknowledgeEnquiries(); // process anything already waiting
  Logger.log("Auto-reply is on. It checks for new enquiries every 5 minutes.");
}

/** Run by hand to switch the auto-reply off. */
function stopAutoReply() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === "acknowledgeEnquiries")
    .forEach((t) => ScriptApp.deleteTrigger(t));
}

/** Called by the timer every 5 minutes. */
function acknowledgeEnquiries() {
  const all = getOrCreateLabel_(CONFIG.labelAll);
  const done = getOrCreateLabel_(CONFIG.labelDone);
  const query =
    `subject:"${CONFIG.subjectTag}" newer_than:${CONFIG.lookBackDays}d ` +
    `-label:${labelQuery_(CONFIG.labelDone)} -in:sent -in:trash -in:spam`;
  const threads = GmailApp.search(query, 0, CONFIG.maxPerRun);

  threads.forEach((thread) => {
    const msg = thread.getMessages()[0];
    const enquiry = parseEnquiry_(msg.getSubject(), msg.getPlainBody(), msg.getReplyTo());
    thread.addLabel(all);

    if (!enquiry) {
      Logger.log(`Skipped (could not read sender): ${msg.getSubject()}`);
      thread.addLabel(done); // don't keep retrying an unreadable email
      return;
    }

    const { subject, body } = composeReply_(enquiry);
    GmailApp.sendEmail(enquiry.email, subject, body, {
      name: CONFIG.myName,
      replyTo: CONFIG.myEmail,
    });
    thread.addLabel(done);
    thread.markImportant();
    Logger.log(`Acknowledged ${enquiry.type} enquiry from ${enquiry.email}`);
  });
}

// ---------- Helpers (pure functions, testable outside Gmail) ----------

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/**
 * Reads the visitor's details. The website sets the subject to
 *   "[mukuljagganath.com] Hiring enquiry from {name} @ {company}"  or
 *   "[mukuljagganath.com] Project enquiry from {name}"
 * and Web3Forms sets Reply-To to the visitor's email (with the body as a fallback).
 */
function parseEnquiry_(subject, plainBody, replyTo) {
  const m = /(Hiring|Project) enquiry from (.+?)(?: @ (.+))?\s*$/i.exec(subject || "");
  if (!m) return null;

  let email = extractEmail_(replyTo);
  if (!email) {
    const b = /(?:^|\n)\s*email\s*[:\n]\s*([^\s<>"]+@[^\s<>"]+)/i.exec(plainBody || "");
    email = b ? b[1].trim() : "";
  }
  if (!EMAIL_RE.test(email)) return null;
  if (email.toLowerCase() === CONFIG.myEmail.toLowerCase()) return null; // never reply to myself

  return {
    type: m[1].toLowerCase() === "hiring" ? "hiring" : "project",
    name: clean_(m[2], 60),
    company: m[3] ? clean_(m[3], 80) : "",
    email,
  };
}

function extractEmail_(s) {
  if (!s) return "";
  const angle = /<([^>]+)>/.exec(s);
  return (angle ? angle[1] : s).trim();
}

/** Strips anything that isn't plain text and caps the length (visitor input is untrusted). */
function clean_(s, max) {
  return String(s).replace(/[<>\r\n\t]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function firstName_(name) {
  const first = (name || "").split(" ")[0];
  return first || "there";
}

function composeReply_(e) {
  const hi = `Hi ${firstName_(e.name)},`;
  const sign = `\n\nBest,\n${CONFIG.myName}\nB.Tech CSE, VIT Vellore · ${CONFIG.site.replace("https://", "")}`;
  const note = `\n\n—\nThis is an automatic confirmation that your message reached me. I'll follow up personally.`;

  if (e.type === "hiring") {
    const at = e.company ? ` at ${e.company}` : "";
    return {
      subject: `Thanks for reaching out${at} — Mukul Jagganath`,
      body:
        `${hi}\n\nThank you for getting in touch about an opportunity${at}. ` +
        `I've received your message and will reply within 24 hours.\n\n` +
        `If it helps in the meantime, tailored resumes (Software Engineer, Backend and AI/ML) ` +
        `are on ${CONFIG.site}.` +
        sign + note,
    };
  }
  return {
    subject: "Thanks for your project enquiry — Mukul Jagganath",
    body:
      `${hi}\n\nThanks for telling me about your project. I've received your message and ` +
      `will reply within 24 hours, usually with a few questions so I can scope it properly.\n\n` +
      `You can see examples of my recent work on ${CONFIG.site}.` +
      sign + note,
  };
}

function getOrCreateLabel_(name) {
  return GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name);
}

/** Gmail search syntax for nested labels: "Enquiries/Acknowledged" -> "enquiries-acknowledged". */
function labelQuery_(name) {
  return name.toLowerCase().replace(/[\/\s]+/g, "-");
}

// Lets the helpers be unit-tested with Node outside Apps Script (ignored by Google).
if (typeof module !== "undefined") {
  module.exports = { parseEnquiry_, composeReply_, labelQuery_, clean_, CONFIG };
}
