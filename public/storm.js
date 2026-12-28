// The storm in the middle of the night. It comes in over the lake, sits on the wall and the forest, and is gone by dawn.
// Now and then lightning takes something down. It gets back up.
window.Storm = (E, { knock, mend, calm, rand = Math.random }) => {
  const { clamp, lerp, smooth, mixM, STORM } = Engine; let next = 3.5, bolt = null, flash = 0;
  const zone = (y) => smooth((y - 262) / 50) * (1 - smooth((y - 344) / 44));
  const strike = (c, F, t) => { let x, y, foot; if (c[1] < 352) { x = Math.round(clamp(c[0] + (rand() - .5) * 46, -30, 30)); y = 365; foot = 24 + Math.round(rand() * 12); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) if (i * i + j * j < 5 + rand() * 2 && foot + j < 45) knock(x + i, foot + j, 2); y = 361; }
    else { const s = rand() > .5 ? 1 : -1; y = clamp(c[1] + 48 + rand() * 40, 384, 640); x = Math.round((window.Flight?.road(y) || 0) + s * (15 + rand() * 14)); const h = E.hit([x + .5, y + .5, 66], [0, 0, -1]); foot = h && h.m !== 'water' ? h.p[2] : 2; if (h && h.m !== 'water') mend.hit(h.c, [0, 0, -1], 3); }
    const P = [], walk = (X, Z, lo, w, br) => { let q = X; for (let z = Z; z > lo; z--) { P.push([q, z, w]); if (rand() < .42) q += rand() > .5 ? 1 : -1; if (z < 20 && !br) q += Math.sign(x - q) * (rand() < .7 ? 1 : 0); if (br && rand() < .05) return; if (!br && z > 24 && rand() < .09) walk(q + (rand() > .5 ? 1 : -1), z - 1, z - 16, .4, 1); } }; walk(x + Math.round((rand() - .5) * 16), 68, foot, .8); bolt = { P, y, x, foot, t: 0 }; flash = 1; };
  const at = (x, y, z) => { const P = []; let q = x; for (let k = 68; k > z; k--) { P.push([q, k, .8]); if (rand() < .4) q += rand() > .5 ? 1 : -1; if (k < z + 14) q += Math.sign(x - q) * (rand() < .8 ? 1 : 0); } bolt = { P, y, x, foot: z, t: 0 }; flash = 1; };
  return { at, get flash() { return flash; }, strike: (c, F, t) => strike(c, F, t), zone,
    step(dt, t, k, cam, F, st) { st.rain = calm ? 0 : k; if (k > .001) st.mood = mixM(st.mood, { ...STORM, win: st.mood.win }, k); if (calm) return;
      if (k > .75) { next -= dt; if (next < 0) { strike(cam, F, t); next = 8 + rand() * 7; } }
      // one soft flash each time, never a flicker
      flash *= Math.exp(-dt * 3.4); if (flash > .01) { const f = flash * k, m = { ...st.mood }, C = [.62, .74, 1.1]; m.amb = m.amb.map((v, i) => v + C[i] * f * .75); m.low = m.low.map((v, i) => v + C[i] * f * .55); m.mid = m.mid.map((v, i) => v + C[i] * f * .22); m.fog = m.fog.map((v, i) => v + C[i] * f * .16); m.glow = m.glow.map((v, i) => v + C[i] * f * .5); st.mood = m; }
      if (bolt) { bolt.t += dt; const a = clamp(1.25 - bolt.t * 2.6); if (a <= 0) bolt = null; else { for (const [x, z, w] of bolt.P) st.blocks.push({ p: [x + .5, bolt.y + .5, z + .5], s: [w, w, 1], c: [.80, .90, 1.2], e: 5 * a, a: Math.min(1, a * 1.4) }); st.halos.push([[bolt.x, bolt.y - 1, bolt.foot], [.7, .85, 1.3], 1.6 * a, 22], [[bolt.x, bolt.y - 1, 48], [.5, .65, 1.1], .7 * a, 34]); } } } };
};
