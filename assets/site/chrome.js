// Shared site chrome: the mega menu (desktop), the accordion menu (phone). Used by the homepage and every inner page.
(function(){
  const mega = document.getElementById('mega'); if (!mega) return;
  const inner = mega.querySelector('.mega-in'), trig = [...document.querySelectorAll('.links a.mt[data-mega]')], panels = [...mega.querySelectorAll('.mp')];
  const HOVER = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let cur = null, t = 0, raf = 0;

  function open(id){
    clearTimeout(t); if (cur === id) return; cur = id;
    trig.forEach(a => a.setAttribute('aria-expanded', a.dataset.mega === id));
    panels.forEach(p => p.classList.toggle('on', p.dataset.panel === id));
    const a = trig.find(a => a.dataset.mega === id), mb = mega.getBoundingClientRect(), ab = a.getBoundingClientRect();
    inner.style.setProperty('--gx', ((ab.left + ab.width / 2 - mb.left) / mb.width * 100).toFixed(1) + '%');
    mega.classList.add('open'); startDots();
  }
  function close(){ cur = null; mega.classList.remove('open'); trig.forEach(a => a.setAttribute('aria-expanded', 'false')); cancelAnimationFrame(raf); raf = 0; }
  const later = () => { clearTimeout(t); t = setTimeout(close, 180); };

  trig.forEach(a => {
    if (HOVER){ a.addEventListener('pointerenter', () => open(a.dataset.mega)); a.addEventListener('pointerleave', later); }
    a.addEventListener('click', e => { if (!HOVER || cur !== a.dataset.mega){ if (!HOVER){ e.preventDefault(); cur === a.dataset.mega ? close() : open(a.dataset.mega); } } });
    a.addEventListener('keydown', e => { if (e.key === 'ArrowDown'){ e.preventDefault(); open(a.dataset.mega); const f = mega.querySelector('.mp.on a'); f && f.focus(); } });
  });
  mega.addEventListener('pointerenter', () => clearTimeout(t));
  mega.addEventListener('pointerleave', () => HOVER && later());
  mega.addEventListener('focusout', e => { if (!mega.contains(e.relatedTarget) && !trig.includes(e.relatedTarget)) later(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur){ const a = trig.find(a => a.dataset.mega === cur); close(); a && a.focus(); } });
  addEventListener('scroll', () => cur && HOVER && !mega.matches(':hover') && close(), { passive: true });
  document.addEventListener('pointerdown', e => { if (cur && !mega.contains(e.target) && !trig.some(a => a.contains(e.target))) close(); });

  // a quiet dot-matrix shimmer behind the panel's feature block (only while the panel is open)
  function startDots(){ if (raf) return; const t0 = performance.now();
    (function frame(now){ raf = requestAnimationFrame(frame);
      const c = mega.querySelector('.mp.on .mp-f canvas'); if (!c) return; const w = c.clientWidth, h = c.clientHeight, pr = Math.min(devicePixelRatio, 2);
      if (c.width !== w * pr){ c.width = w * pr; c.height = h * pr; } const x = c.getContext('2d'); x.setTransform(pr, 0, 0, pr, 0, 0); x.clearRect(0, 0, w, h);
      const s = 14, tt = (now - t0) / 1000;
      for (let j = s / 2; j < h; j += s) for (let i = s / 2; i < w; i += s){
        const v = .5 + .5 * Math.sin(i * .028 + j * .02 - tt * 1.4) * Math.cos(j * .03 + tt * .7), a = Math.pow(v, 3) * (j / h);
        if (a < .03) continue; x.fillStyle = `rgba(92,200,255,${(a * .9).toFixed(3)})`; x.beginPath(); x.arc(i, j, .6 + a * 1.4, 0, 6.283); x.fill(); }
    })(performance.now());
  }

  // phone menu: only one group open at a time
  const mm = document.getElementById('mmenu');
  if (mm) mm.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { if (d.open) mm.querySelectorAll('details').forEach(o => o !== d && (o.open = false)); }));
})();
