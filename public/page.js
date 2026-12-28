// quiet things every page does: smooth wheel, pictures that drift as you pass, lines that rise once
{
const still = new URLSearchParams(location.search).has('still');
let lenis = null; if (window.Lenis && !calm && !still && matchMedia('(pointer:fine)').matches) window.__lenis = lenis = new Lenis({ lerp: .105, anchors: false });
if (lenis) { const f = (t) => { lenis.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }); window.mountPage = () => { io.disconnect(); document.querySelectorAll('.rise').forEach((e) => io.observe(e)); twin({ to: () => [innerWidth - (innerWidth < 820 ? 34 : 70), 64], path: (x) => `M0 64H${x - 12}` });
  const a = document.querySelector('.where [data-mail]'); if (a) { const m = ['mukuljagganath', 'gmail.com'].join('@'); a.href = 'mailto:' + m; a.textContent = m; } }; mountPage();
}
