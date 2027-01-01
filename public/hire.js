// "What are you hiring for?": the camera pulls back until the whole world is in view, and the work that fits is lit up.
{
const F = window.Flight; if (F) F.world = { p: [345, 350, 470], q: [0, 350, -30], l: 20, y: .09, t: { p: [620, 352, 1210], q: [0, 352, 0], l: 21, x: 0, y: .1 } };
window.mountHire = () => {
const el = document.getElementById('hire'); if (!el) return; const B = [...el.querySelectorAll('.hb button')], W = [...el.querySelectorAll('.hw')], live = F && !document.documentElement.classList.contains('flat'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let now = -1, open = false, k = 0, seen = 0; const up = {}, tags = {};
const AT = { referrai: [0, 150, 34, 62], tiered: [6, 300, 46, 96], triage: [0, 366, 48, 60], trustgraph: [4, 470, 8, 122], analyzer: [0, 668, 40, 70], ledgerpay: [36, 254, 32, 62], quantedge: [-45, 262, 30, 74], signalforge: [16, 590, 46, 78] }, NAME = {}; el.querySelectorAll('.hw a[data-k]').forEach((a) => { NAME[a.dataset.k] = a.textContent; });
B.forEach((b, i) => b.onclick = () => { now = i; seen = 1; B.forEach((e, j) => e.setAttribute('aria-pressed', j === i)); W.forEach((w, j) => { w.hidden = j !== i; }); F?.sound?.bell?.(74 + i * 2, .06); });
el.querySelectorAll('[data-say]').forEach((a) => a.addEventListener('click', () => { const t = document.querySelector('#contact textarea'); if (t && (!t.value || t.dataset.said === t.value)) { t.value = t.dataset.said = 'Hi Mukul. ' + a.dataset.say + ' '; } }));
if (!live) return; const layer = document.createElement('div'); layer.className = 'pins'; layer.setAttribute('aria-hidden', 'true'); for (const id in AT) { up[id] = 0; const s = tags[id] = document.createElement('span'); s.textContent = NAME[id]; layer.append(s); } el.querySelector('section').prepend(layer);
const VIEW = { map: 1, ...F.world, h: 3, fog: .1, y: .1 };
F.act2 = (t, st, G, dt) => { const on = el.classList.contains('on') && !F.roam && !F.aiming?.film; if (on !== open) { open = on; if (on) { F.weather = 0; F.aim(VIEW); } else if (F.aiming === VIEW) { F.weather = null; F.aim(null); } layer.classList.toggle('on', on); } if (!on) return;
  const { clamp, smooth, lerp } = Engine, fit = now < 0 ? [] : [...W[now].querySelectorAll('a[data-k]')].map((a) => a.dataset.k), K = window.Tour.kit(st, 1); K.k = 1; const s = calm ? 1 : Math.min(1, dt * 3.2);
  for (const id in AT) { const want = fit.includes(id) ? 1 : 0; up[id] += (want - up[id]) * s; const u = up[id], [x, y, z, h] = AT[id], T = F.tall ? 2.6 : 1, H = F.tall ? h * 1.6 : h; if (u > .02) { K.B([x, y, z + H * u / 2], [2.2 * T, 2.2 * T, H * u], [1, .74, .36], 2.4, 0, .85); K.B([x, y, z + H * u / 2], [5 * T, 5 * T, H * u], [1, .6, .24], .8, 0, .16); K.H([x, y, z + 4], [1, .62, .26], 1.1 * u, 40 * T); K.H([x, y, z + H * u], [1, .8, .5], .9 * u, 15 * T); }
    const q = F.E.toScreen([x, y, z + H * u]), e = tags[id]; e.style.opacity = clamp(u * 1.6 - .6); e.style.transform = `translate(${q[0].toFixed(1)}px,${(q[1] - 12).toFixed(1)}px) translate(-50%,-100%)`; }
  const dim = (id) => now < 0 ? 1 : lerp(.12, 1.25, up[id]); for (const [n, id] of [['win', 'referrai'], ['t', 'tiered'], ['road', 'trustgraph'], ['lib', 'analyzer'], ['b', 'ledgerpay'], ['q', 'quantedge'], ['g', 'signalforge']]) if (G[n]) for (let i = 0; i < Math.max(G[n].length, 30); i++) G[n][i] = (G[n][i] ?? 1) * dim(id); };
};
mountHire();
}
