// The homepage cursor, for inner pages: dot + fluid ring (stretches with speed, wraps buttons magnetically) + soft glow.
(function(){
  if (!matchMedia('(hover:hover)').matches) return;
  const de = document.documentElement, glow = document.createElement('div'), cur = document.createElement('div');
  glow.className = 'glow'; glow.setAttribute('aria-hidden', 'true');
  cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<div class="c-ring"><i></i></div><div class="c-dot"><i></i></div>';
  document.body.append(glow, cur);
  const ringW = cur.querySelector('.c-ring'), ringI = ringW.querySelector('i'), dotW = cur.querySelector('.c-dot');
  const C = { x: -200, y: -200, rx: -200, ry: -200, gx: -200, gy: -200, a: 0, calm: 0, ease: 0 };
  addEventListener('pointermove', e => { if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!de.classList.contains('cur-on')){ C.rx = C.gx = e.clientX; C.ry = C.gy = e.clientY; }
    de.classList.add('cur-on'); glow.classList.add('on'); C.x = e.clientX; C.y = e.clientY; }, { passive: true });
  const off = () => { de.classList.remove('cur-on'); glow.classList.remove('on'); }; document.addEventListener('pointerleave', off); addEventListener('blur', off);
  let domS = '', curS = null, mag = null;
  const MAG = '.btn,.links a,.menu,.logo,.chip,.band a';
  document.addEventListener('pointerover', e => { const el = e.target.closest('a,button,summary,label,[role="button"],input,textarea,select');
    domS = !el ? '' : el.matches('input[type="text"],input[type="search"],input:not([type]),textarea') ? 'text' : 'link';
    const m = el && el.matches(MAG) ? el : null;
    if (m !== mag){ if (mag && !m) C.calm = 1; mag = m; cur.classList.toggle('mag', !!m);
      if (m){ const r = m.getBoundingClientRect(); ringI.style.width = (r.width + 16) + 'px'; ringI.style.height = (r.height + 16) + 'px'; } else ringI.style.width = ringI.style.height = ''; } });
  // magnetic buttons: they lean toward the cursor and spring back
  document.querySelectorAll('.btn').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transition = 'transform .4s cubic-bezier(.22,.8,.12,1)';
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transition = 'transform .8s cubic-bezier(.34,1.56,.64,1)'; b.style.transform = ''; }); });
  let last = performance.now();
  (function tick(now){ requestAnimationFrame(tick); const dt = Math.min((now - last) / 1000, .05); last = now; const k = 1 - Math.exp(-dt * 16);
    let tx = C.x, ty = C.y; if (mag && mag.isConnected){ const r = mag.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; tx = cx + (C.x - cx) * .18; ty = cy + (C.y - cy) * .18; }
    const px = C.rx, py = C.ry; C.rx += (tx - C.rx) * k; C.ry += (ty - C.ry) * k;
    const vx = C.rx - px, vy = C.ry - py, sp = Math.hypot(vx, vy); if (sp > .4) C.a = Math.atan2(vy, vx) * 57.2958;
    C.calm = Math.max(0, C.calm - dt / .6); const still = !!mag || C.calm > 0 || domS === 'text';
    const st = still ? 0 : Math.min(sp / 34, .42) * (C.ease = Math.min(1, C.ease + dt * 2.5)); if (still) C.ease = 0;
    ringW.style.transform = `translate3d(${C.rx}px,${C.ry}px,0) rotate(${still ? 0 : C.a}deg) scale(${1 + st},${1 - st * .55})`;
    dotW.style.transform = `translate3d(${C.x}px,${C.y}px,0)`;
    const gk = 1 - Math.exp(-dt * 5); C.gx += (C.x - C.gx) * gk; C.gy += (C.y - C.gy) * gk; glow.style.transform = `translate3d(${C.gx}px,${C.gy}px,0)`;
    if (domS !== curS){ curS = domS; cur.dataset.s = domS; } })(last);
})();
