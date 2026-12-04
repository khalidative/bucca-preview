// Fleet case: a road network carrying many vehicles (canvas), a live feed, and the sticky dashboard that follows the steps.
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a => () => (a = (a * 16807) % 2147483647) / 2147483647)(42);   // seeded, so every load looks the same

  // ---- map
  const cv = document.querySelector('.cf-map');
  if (cv){
    const x = cv.getContext('2d'); let W = 0, H = 0, PR = 1, roads = [], cars = [], on = true;
    function build(){
      W = cv.clientWidth; H = cv.clientHeight; PR = Math.min(devicePixelRatio || 1, 2); cv.width = W * PR; cv.height = H * PR;
      roads = [];
      for (let y = 40; y < H; y += 46 + rnd() * 60) roads.push({ h: 1, p: y, w: rnd() < .25 ? 2.4 : 1 });
      for (let v = 30; v < W; v += 60 + rnd() * 90) roads.push({ h: 0, p: v, w: rnd() < .25 ? 2.4 : 1 });
      const n = Math.round(W * H / (innerWidth < 900 ? 900 : 620));
      cars = [];
      for (let i = 0; i < n; i++){ const r = roads[(rnd() * roads.length) | 0]; const big = r.w > 2;
        cars.push({ r, s: rnd() * (r.h ? W : H), v: (rnd() < .5 ? -1 : 1) * (12 + rnd() * (big ? 40 : 22)), o: (rnd() - .5) * (big ? 4 : 1.5), k: rnd() < .02 ? 2 : rnd() < .12 ? 1 : 0 }); }
      draw(reduce ? 0 : 0);
    }
    function draw(dt){
      x.setTransform(PR, 0, 0, PR, 0, 0); x.clearRect(0, 0, W, H);
      x.lineCap = 'round';
      for (const r of roads){ x.strokeStyle = r.w > 2 ? 'rgba(92,200,255,.13)' : 'rgba(92,200,255,.06)'; x.lineWidth = r.w > 2 ? 3 : 1; x.beginPath();
        if (r.h){ x.moveTo(0, r.p); x.lineTo(W, r.p); } else { x.moveTo(r.p, 0); x.lineTo(r.p, H); } x.stroke(); }
      for (const c of cars){
        if (dt){ c.s += c.v * dt; const L = c.r.h ? W : H; if (c.s < 0) c.s += L; if (c.s > L) c.s -= L; }
        const px = c.r.h ? c.s : c.r.p + c.o, py = c.r.h ? c.r.p + c.o : c.s;
        if (c.k === 2){ x.fillStyle = 'rgba(92,200,255,.18)'; x.beginPath(); x.arc(px, py, 9, 0, 6.283); x.fill(); x.fillStyle = '#BFE6FF'; x.beginPath(); x.arc(px, py, 2.6, 0, 6.283); x.fill(); continue; }
        const tl = c.v * .35; x.strokeStyle = c.k ? 'rgba(65,242,195,.35)' : 'rgba(92,200,255,.28)'; x.lineWidth = 1.4; x.beginPath();
        x.moveTo(px, py); c.r.h ? x.lineTo(px - tl, py) : x.lineTo(px, py - tl); x.stroke();
        x.fillStyle = c.k ? '#41F2C3' : '#5CC8FF'; x.fillRect(px - 1.2, py - 1.2, 2.4, 2.4);
      }
    }
    build(); addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(build, 200); });
    if (!reduce){
      new IntersectionObserver(es => on = es[0].isIntersecting).observe(cv);
      let last = performance.now();
      (function f(now){ requestAnimationFrame(f); const dt = Math.min(.05, (now - last) / 1000); last = now; if (on) draw(dt); })(last);
    }
  }

  // ---- live feed
  const list = document.querySelector('.cf-rows');
  if (list){
    const st = [['On route', 0], ['On route', 0], ['Idle', 0], ['Arrived', 0], ['Fuel stop', 0], ['Harsh brake', 1], ['Deviation', 1], ['Service due', 1]];
    let id = 0;
    const row = () => { const v = 100 + ((rnd() * 9800) | 0), s = st[(rnd() * st.length) | 0], kmh = s[0] === 'Idle' || s[0] === 'Arrived' ? 0 : 20 + ((rnd() * 70) | 0);
      const li = document.createElement('li'); li.className = s[1] ? 'w' : ''; li.innerHTML = `<b>VH-${String(v).padStart(4, '0')}</b><span>${kmh} km/h</span><em>${s[0]}</em>`; id++; return li; };
    for (let i = 0; i < 12; i++) list.appendChild(row());
    if (!reduce){
      let vis = true; new IntersectionObserver(es => vis = es[0].isIntersecting).observe(list);
      setInterval(() => { if (!vis) return; list.prepend(row()); while (list.children.length > 14) list.lastChild.remove(); }, 650);
    }
  }

  // ---- sticky dashboard follows the step in the middle of the screen
  const panel = document.querySelector('.cf-panel'), steps = [...document.querySelectorAll('.cf-step')], lab = document.querySelector('.cf-ph-s');
  if (panel && steps.length){
    const set = s => { panel.dataset.s = s.dataset.s; steps.forEach(e => e.classList.toggle('on', e === s)); lab && (lab.textContent = s.querySelector('h3').textContent); };
    set(steps[0]);
    const pick = () => { const mid = innerHeight * .5; let best = steps[0], bd = 1e9;
      steps.forEach(s => { const b = s.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < bd){ bd = d; best = s; } });
      if (best.dataset.s !== panel.dataset.s) set(best); };
    addEventListener('scroll', () => requestAnimationFrame(pick), { passive: true });
  }
})();
