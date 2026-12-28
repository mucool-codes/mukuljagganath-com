// the light that travels down "How it works" as you read
{ const st = document.querySelector('.steps'); if (st) { const li = [...st.querySelectorAll('li')], pa = st.querySelector('.path'); st.lit = 0; if (calm) { li.forEach((l) => l.classList.add('on')); st.lit = li.length; } else { let cur = 0, want = 0, go = false;
  const tick = () => { cur += (want - cur) * .14; const done = Math.abs(want - cur) < .0006; if (done) cur = want; pa.style.setProperty('--k', cur.toFixed(4)); const y = cur * st.offsetHeight; let n = 0; li.forEach((l) => { const on = y > l.offsetTop + 24; l.classList.toggle('on', on); n += on; }); st.lit = n; if (done) go = false; else requestAnimationFrame(tick); };
  const read = () => { const b = st.getBoundingClientRect(); want = Math.max(0, Math.min(1, (innerHeight * .62 - b.top) / b.height)); if (!go) { go = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read(); } } }
