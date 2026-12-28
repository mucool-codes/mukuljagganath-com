// The contact form. It reaches Mukul through the same mail service as his current site; if that can't be
// reached, it opens the visitor's own mail app with everything filled in, so nothing they wrote is lost.
window.mountForm = () => {
if (!document.getElementById('mail')) return; const KEY = '5daec81d-09c9-4b2c-80ca-67df14c6cdf7', to = ['mukuljagganath', 'gmail.com'].join('@'); // put together here so address collectors don't find it in the page
const f = document.getElementById('mail'), out = f.querySelector('output'), btn = f.querySelector('button.main'), a = document.querySelector('[data-mail]'), copy = document.querySelector('.copy');
a.href = 'mailto:' + to; a.textContent = to;
copy.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(to); ok = true; } catch (e) { const r = document.createRange(); r.selectNodeContents(a); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch (e) {} if (ok) s.removeAllRanges(); } copy.textContent = ok ? 'Copied' : 'Selected'; setTimeout(() => copy.textContent = 'Copy', 2200); };
const E = f.elements, need = [[E.name, 'Add your name first.'], [E.email, 'That email address doesn’t look right.'], [E.message, 'Write a message first.']];
need.forEach(([e]) => e.addEventListener('input', () => { e.removeAttribute('aria-invalid'); out.textContent = ''; }));
f.onsubmit = async (e) => { e.preventDefault(); if (btn.disabled) return; for (const [i, t] of need) if (!i.value.trim() || !i.checkValidity()) { i.setAttribute('aria-invalid', 'true'); i.focus(); out.textContent = t; return; }
  if (E.botcheck.checked) return; const d = { name: E.name.value.trim(), email: E.email.value.trim(), message: E.message.value.trim() }; btn.disabled = true; btn.textContent = 'Sending'; out.textContent = '';
  try { const c = new AbortController(), k = setTimeout(() => c.abort(), 12000); const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: KEY, subject: 'Portfolio message from ' + d.name, from_name: d.name, replyto: d.email, botcheck: false, ...d }) }); clearTimeout(k); if (!(await r.json()).success) throw 0;
    f.classList.add('sent'); btn.textContent = 'Sent'; out.textContent = `Thank you, ${d.name}. It’s on its way.`; f.querySelectorAll('input,textarea').forEach((i) => i.readOnly = true); }
  catch (x) { btn.disabled = false; btn.textContent = 'Send'; const m = `mailto:${to}?subject=${encodeURIComponent('Hello from ' + d.name)}&body=${encodeURIComponent(d.message + '\n\n' + d.name + '\n' + d.email)}`; out.innerHTML = 'The form can’t be reached from here. <a>Send it from your own email</a>'; out.querySelector('a').href = m; } };
};
mountForm();
