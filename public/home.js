// The front page only: the day you can turn, and the words that take turns at a stop.
window.mountHome = () => {
if (!document.getElementById('sun')) return; const F = window.Flight, $ = (q) => document.querySelector(q), sun = $('#sun'), beats = [...document.querySelectorAll('.beat')], root = document.documentElement, { clamp, lerp } = window.Engine || {};
if (F) {
const words = (v) => v < -60 ? 'Morning' : v < -15 ? 'Afternoon' : v < 25 ? 'Sunset' : v < 60 ? 'Dusk' : 'Night', out = sun.closest('.day').querySelector('b');
const show = () => { const v = +sun.value; out.textContent = words(v); sun.setAttribute('aria-valuetext', words(v)); sun.style.setProperty('--k', ((v + 100) / 2) + '%'); }; show();
sun.oninput = () => { F.sun ||= {}; F.sun.h = sun.value / 100; show(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) F.frame(); };
if (!F.told) { F.told = 1; F.mend.on((k, n) => { const d = $('.dare'); if (!d) return; if (k === 'hit') { d.dataset.n = n; d.textContent = `You broke ${n} blocks. Give it a second.`; } if (k === 'back') d.textContent = 'It’s putting itself back.'; if (k === 'done') d.textContent = 'Good as new. That’s how I build software.'; }); }
F.after = (v, S) => { if (F.sun && S > innerHeight * 1.2) { F.sun = null; sun.value = -100; show(); }
  for (const b of beats) { const f = b.closest('.stop').f ?? 0; b.classList.toggle('off', !(f >= +b.dataset.a && f <= +b.dataset.z)); } };
}
};
mountHome();
// everything a busy reader needs, on one screen
document.addEventListener('click', (e) => { const d = document.getElementById('brief'); if (!d) return; if (e.target.closest('#quick')) { d.showModal(); document.documentElement.classList.add('briefed'); window.__lenis?.stop(); } else if (d.open && (e.target === d || e.target.closest('.bc') || e.target.closest('#brief a[href="#contact"]'))) d.close(); }, true);
document.addEventListener('close', (e) => { if (e.target.id === 'brief') document.documentElement.classList.remove('briefed'), window.__lenis?.start(); }, true);
