// Quick checks for the Gmail auto-reply helpers. Run: node gmail/auto-reply.test.cjs
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const vm = require("vm");

const code = fs.readFileSync(path.join(__dirname, "auto-reply.gs"), "utf8");
const sandbox = { module: { exports: {} } };
vm.runInNewContext(code, sandbox);
const { parseEnquiry_, composeReply_, labelQuery_ } = sandbox.module.exports;

// Hiring enquiry, Reply-To in "Name <email>" form
let e = parseEnquiry_(
  "[mukuljagganath.com] Hiring enquiry from Priya Sharma @ Acme Labs",
  "Name: Priya Sharma\nEmail: priya@acme.com",
  "Priya Sharma <priya@acme.com>",
);
assert.deepStrictEqual({ ...e }, { type: "hiring", name: "Priya Sharma", company: "Acme Labs", email: "priya@acme.com" });
let r = composeReply_(e);
assert.ok(r.subject.includes("at Acme Labs"));
assert.ok(r.body.startsWith("Hi Priya,"));

// Project enquiry, no Reply-To: falls back to the body
e = parseEnquiry_("[mukuljagganath.com] Project enquiry from Ravi", "Name: Ravi\nEmail:\nravi@example.in\nBudget: Not sure", "");
assert.strictEqual(e.type, "project");
assert.strictEqual(e.email, "ravi@example.in");
assert.ok(composeReply_(e).subject.includes("project enquiry"));

// Never replies to self; rejects junk and unrelated subjects
assert.strictEqual(parseEnquiry_("[mukuljagganath.com] Project enquiry from X", "", "mukuljagganath@gmail.com"), null);
assert.strictEqual(parseEnquiry_("[mukuljagganath.com] Project enquiry from X", "", "not-an-email"), null);
assert.strictEqual(parseEnquiry_("Your invoice", "", "a@b.com"), null);

// Hostile name is flattened to plain text
e = parseEnquiry_("[mukuljagganath.com] Project enquiry from <script>alert(1)</script>", "", "a@b.co");
assert.ok(!/[<>]/.test(e.name));

assert.strictEqual(labelQuery_("Enquiries/Acknowledged"), "enquiries-acknowledged");
console.log("All auto-reply checks passed.");
