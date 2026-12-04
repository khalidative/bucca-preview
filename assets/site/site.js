// Inner pages: smooth scroll, reveals, card spotlight, and the dot-matrix hero (the Bucca mark drawn in light, rippling under the cursor).
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, MOB = innerWidth < 900;

  // smooth scroll, like the homepage
  let lenis = null;
  if (window.Lenis && !reduce){ lenis = new Lenis({ lerp: .1, smoothWheel: true }); (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now()); }
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const h = a.getAttribute('href'); if (h.length < 2) return; const el = document.querySelector(h); if (!el) return;
    e.preventDefault(); document.body.classList.remove('menu-open'); lenis ? lenis.scrollTo(el, { offset: -100 }) : el.scrollIntoView({ behavior: 'smooth' }); }));
  if (location.hash){ const el = document.querySelector(location.hash); if (el) setTimeout(() => lenis ? lenis.scrollTo(el, { offset: -100, immediate: true }) : el.scrollIntoView(), 60); }

  // phone menu
  const mb = document.getElementById('menuBtn');
  mb && mb.addEventListener('click', () => { const o = document.body.classList.toggle('menu-open'); mb.setAttribute('aria-expanded', o); });
  addEventListener('keydown', e => e.key === 'Escape' && document.body.classList.remove('menu-open'));

  // scroll progress line in the dock
  const np = document.getElementById('navprog');
  const prog = () => { const m = document.documentElement.scrollHeight - innerHeight; np && (np.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`); };
  addEventListener('scroll', prog, { passive: true }); prog();

  // reveal on scroll
  let pend = [...document.querySelectorAll('.rv')], ticking = false;
  pend.forEach(el => el.style.transitionDelay = ((+el.dataset.d || 0) * .08) + 's');
  const reveal = () => { ticking = false; const lim = innerHeight * .93; pend = pend.filter(el => { if (el.getBoundingClientRect().top < lim){ el.classList.add('in'); return false; } return true; }); };
  addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(reveal); } }, { passive: true });
  addEventListener('resize', reveal); reveal(); setTimeout(reveal, 300);

  // spotlight that follows the cursor across cards
  document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - b.left) + 'px'); c.style.setProperty('--my', (e.clientY - b.top) + 'px'); }));

  // giant footer word: fit to width
  const fw = document.getElementById('fword');
  const fit = () => { if (!fw) return; fw.style.fontSize = '100px'; fw.style.fontSize = (100 * fw.parentElement.clientWidth / fw.scrollWidth) + 'px'; };
  document.fonts ? document.fonts.ready.then(fit) : fit(); addEventListener('resize', fit);

  // hero: a field of dots; the Bucca mark lives in it as brighter dots; the cursor lifts and parts them
  const cv = document.querySelector('.hero canvas.dots'); if (!cv) return;
  const x = cv.getContext('2d'), hero = cv.parentElement, S = MOB ? 12 : 13;
  let W = 0, H = 0, PR = 1, D = [], mk = null, on = true, mouse = { x: -999, y: -999, k: 0, tk: 0 };
  const im = new Image(); im.onload = () => { mk = im; build(); }; im.src = cv.dataset.mark || 'assets/img/mark.svg';
  function build(){ W = cv.clientWidth; H = cv.clientHeight; PR = Math.min(devicePixelRatio, 2); cv.width = W * PR; cv.height = H * PR; D = [];
    const nx = Math.ceil(W / S), ny = Math.ceil(H / S); let mask = null;
    if (mk){ // rasterise the mark onto the same grid, at the right of the hero
      const sz = Math.min(H * .78, W * (MOB ? .8 : .42)), cx = MOB ? W * .62 : W * .76, cy = H * (MOB ? .3 : .44), c = document.createElement('canvas'); c.width = nx; c.height = ny;
      const g = c.getContext('2d'); g.drawImage(mk, (cx - sz / 2) / S, (cy - sz / 2) / S, sz / S, sz / S); mask = g.getImageData(0, 0, nx, ny).data; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const m = mask ? mask[(j * nx + i) * 4 + 3] / 255 : 0; D.push(i * S + S / 2, j * S + S / 2, m, Math.random()); } }
  build(); addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(build, 150); });
  hero.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.tk = 1; });
  hero.addEventListener('pointerleave', () => mouse.tk = 0);
  new IntersectionObserver(es => on = es[0].isIntersecting).observe(hero);
  const t0 = performance.now(); let born = 0;
  (function frame(now){ requestAnimationFrame(frame); if (!on) return; const t = (now - t0) / 1000; born = Math.min(1, t / 2.2);
    mouse.k += (mouse.tk - mouse.k) * .08;
    x.setTransform(PR, 0, 0, PR, 0, 0); x.clearRect(0, 0, W, H);
    for (let q = 0; q < D.length; q += 4){ let px = D[q], py = D[q + 1]; const m = D[q + 2], r = D[q + 3];
      const w = .5 + .5 * Math.sin(px * .012 + py * .008 - t * .9) * Math.cos(py * .014 - t * .5);
      const dx = px - mouse.x, dy = py - mouse.y, dd = dx * dx + dy * dy, f = Math.exp(-dd / 14000) * mouse.k;
      if (f > .01){ const l = Math.sqrt(dd) || 1; px += dx / l * f * 10; py += dy / l * f * 10; }
      const reveal = Math.min(1, Math.max(0, born * 1.6 - r * .6));                // dots arrive in a scattered fade
      let a = (.05 + .16 * w * w) * reveal + m * (.55 + .45 * w) * reveal * (.7 + .3 * Math.sin(t * 1.3 + r * 30)) + f * .55;
      if (a < .02) continue;
      const rad = .65 + m * 1.35 + f * 1.4;
      x.fillStyle = m > .3 ? `rgba(${200 - 80 * w | 0},${225 + 20 * w | 0},255,${Math.min(1, a).toFixed(3)})` : `rgba(92,200,255,${Math.min(1, a).toFixed(3)})`;
      x.beginPath(); x.arc(px, py, rad, 0, 6.283); x.fill(); }
  })(performance.now());
})();
