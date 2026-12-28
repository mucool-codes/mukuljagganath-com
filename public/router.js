// Pages change without a page load: the words change, and the camera flies from where it is to where the next page begins.
// If anything goes wrong, or there is no 3D, links work the ordinary way.
{
const F = window.Flight, root = document.documentElement, calmed = matchMedia('(prefers-reduced-motion: reduce)').matches, here = () => location.pathname.replace(/\/$/, '/index.html').replace(/\.html$/, ''), wait = (ms) => new Promise((r) => setTimeout(r, ms));
if (F && !calmed && !root.classList.contains('flat')) {
const pages = new Map(), get = (u) => { const k = u.pathname; if (!pages.has(k)) pages.set(k, fetch(u.pathname + u.search).then((r) => { if (!r.ok) throw 0; return r.text(); }).catch((e) => { pages.delete(k); throw e; })); return pages.get(k); };
const ours = (a) => { if (!a || a.target || a.hasAttribute('download') || !/\.html($|[?#])/.test(a.getAttribute('href') || '')) return null; const u = new URL(a.href); return u.origin === location.origin ? u : null; };
const KEEP = 'canvas,script,.roam,.film,.view'; let busy = false, at = here();
const top = (y) => window.__lenis ? window.__lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' });
const visit = async (u, { push = true, y = null } = {}) => { if (busy) return; busy = true; const text = get(u);
  try { root.classList.add('away'); const [t] = await Promise.all([text, wait(300)]); const d = new DOMParser().parseFromString(t, 'text/html'); if (!d.body.dataset.route || !d.getElementById('main')) throw 0;
    F.unfilm?.(); F.leave(); F.unroam?.(); document.querySelector('dialog[open]')?.close(); if (push) { try { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', u.href); } catch (e) {} } at = u.pathname.replace(/\/$/, '/index.html').replace(/\.html$/, '');
    const cv = document.getElementById('p'), old = [...document.body.children].filter((e) => !e.matches(KEEP)), kids = [...d.body.children], c = kids.findIndex((e) => e.id === 'p'); old.forEach((e) => e.remove()); let ref = cv; kids.forEach((e, i) => { if (e.matches(KEEP)) return; if (i < c) cv.before(e); else { ref.after(e); ref = e; } });
    const b = document.body; b.className = d.body.className; b.dataset.route = d.body.dataset.route; b.style.cssText = d.body.style.cssText; document.title = d.title; document.querySelector('meta[name=description]')?.setAttribute('content', d.querySelector('meta[name=description]')?.content || ''); root.classList.remove('intro', 'sunny', 'looked');
    const to = u.hash && document.getElementById(u.hash.slice(1)); top(y ?? (to ? to.getBoundingClientRect().top + scrollY : 0)); F.arrive(); if (to && y === null) { top(to.getBoundingClientRect().top + scrollY); F.arrive2?.(); }
    mountSound?.(); mountPage(); mountHome(); mountDare?.(); mountHire?.(); mountForm(); mountPeek(); const h = to || document.querySelector('main h1') || document.getElementById('main'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    await wait(60); root.classList.remove('away'); root.classList.add('landed'); await wait(700); root.classList.remove('landed'); busy = false; }
  catch (e) { location.href = u.href; } };
document.addEventListener('click', (e) => { if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const u = ours(e.target.closest('a')); if (!u) return; e.preventDefault(); if (u.pathname.replace(/\/$/, '/index.html').replace(/\.html$/, '') === at && u.hash) return document.getElementById(u.hash.slice(1)) && F.go(document.getElementById(u.hash.slice(1)).getBoundingClientRect().top + scrollY); visit(u); });
for (const n of ['pointerover', 'focusin']) document.addEventListener(n, (e) => { const u = ours(e.target.closest?.('a')); if (u) get(u).catch(() => {}); }, { passive: true });
try { history.scrollRestoration = 'manual'; } catch (e) {} addEventListener('popstate', (e) => { if (here() === at) return; visit(new URL(location.href), { push: false, y: e.state?.y ?? null }); });
F.visit = (h) => visit(new URL(h, location.href));
}
}
