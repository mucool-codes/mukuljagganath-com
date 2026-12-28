// The one thing both websites share: a thin red line. It comes in from the left edge,
// 64px from the top, and ends in a small bud. On the other site it starts at a bolt and
// leaves by the right edge at the same height. Hover the bud and it becomes the bolt.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function twin({ to, path }) {
  const hero = document.querySelector('.hero');
  hero.insertAdjacentHTML('beforeend', `<svg class="twin" aria-hidden="true"><path class="line"/><circle r="3"/></svg>
  <button class="knot" aria-label="Bud"><svg class="bud" viewBox="0 0 22 22"><path d="M11 1.5C6.6 6 5.4 9.6 6.6 13c.8 2.2 2.5 3.5 4.4 3.500s3.6-1.3 4.4-3.500C16.6 9.6 15.4 6 11 1.500Z" fill="var(--thread,#b94b32)"/><path d="M4 13.500c1.5 4.5 4.2 6.5 7 6.500s5.5-2 7-6.5" fill="none" stroke="var(--thread,#b94b32)" stroke-width="1.5" stroke-linecap="round"/></svg>
  <svg class="bolt" viewBox="0 0 22 22"><path d="M13 1 4.5 12.500H10L8.5 21 17.5 9H12Z" fill="var(--thread,#b94b32)"/></svg></button>`);
  const svg = [...hero.querySelectorAll('.twin')].pop(), line = svg.querySelector('.line'), dot = svg.querySelector('circle'), knot = [...hero.querySelectorAll('.knot')].pop();
  let len = 0;
  const lay = () => {
    const [x, y] = to(), r = Math.min(18, Math.abs(y - 64));
    line.setAttribute('d', path ? path(x, y) : `M0 64H${x - r}q${r} 0 ${r} ${r}V${y - 11}`);
    len = line.getTotalLength();
    knot.style.left = x + 'px'; knot.style.top = y + 'px';
  };
  knot.onclick = () => { knot.classList.toggle('on'); };
  addEventListener('resize', lay); document.fonts?.ready.then(lay); lay();
  // every few seconds something small arrives along the line
  if (calm) dot.remove();
  else (function go(t) {
    if (!dot.isConnected) return;
    const p = (t % 7000) / 2600, on = p < 1, e = p * p * (3 - 2 * p);
    dot.style.opacity = on ? 1 : 0;
    if (on && len) { const q = line.getPointAtLength(e * len); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); }
    requestAnimationFrame(go);
  })(0);
  return lay;
}
