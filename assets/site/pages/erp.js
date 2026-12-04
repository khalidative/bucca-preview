// erp.html — a transaction token travels purchasing -> inventory -> finance -> HR -> reports; module tabs
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // tabs
  const tabs = [...document.querySelectorAll('.er-tl button')];
  const pick = b => { tabs.forEach(t => { const on = t === b; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    const p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on; }); };
  tabs.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', e => { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (d){ e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n); } }); });

  // diagram
  const vis = document.getElementById('erVis'), path = document.getElementById('erPath'), tok = document.getElementById('erTok');
  if (!vis || !path || !tok || reduce) return;           // static final state: whole path lit, full log shown
  const log = [...document.querySelectorAll('#erLog li')], order = log.map(l => l.dataset.m);
  const tiles = order.map(m => vis.querySelector(`.er-t[data-m="${m}"]`)), spokes = order.map(m => vis.querySelector(`.er-spk[data-m="${m}"]`));
  const L = path.getTotalLength(), seg = L / (order.length - 1);
  let on = true; new IntersectionObserver(es => on = es[0].isIntersecting).observe(vis);
  const STEP = 1.9, HOLD = 3.2, CYCLE = STEP * (order.length - 1) + HOLD + 1;
  let t = 0, prev = performance.now();
  path.style.strokeDasharray = L;
  (function frame(now){ requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000); prev = now; if (!on) return; t = (t + dt) % CYCLE;
    const p = Math.min(1, Math.max(0, (t - .6) / (STEP * (order.length - 1)))), d = p * L, k = Math.min(order.length - 1, Math.floor(d / seg + .02));
    const pt = path.getPointAtLength(d); tok.setAttribute('cx', pt.x); tok.setAttribute('cy', pt.y);
    tok.style.opacity = t > CYCLE - .6 ? Math.max(0, (CYCLE - t) / .6) : Math.min(1, t / .4);
    path.style.strokeDashoffset = L - d;
    const reached = t < .6 ? -1 : k;
    tiles.forEach((el, i) => { el.classList.toggle('on', i <= reached); el.classList.toggle('now', i === reached && p < 1); });
    spokes.forEach((el, i) => el.classList.toggle('off', i !== reached));
    log.forEach((el, i) => el.classList.toggle('on', i <= reached));
  })(prev);
})();
