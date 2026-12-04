// Autonomy research hero: an illustrative top-down simulation. A plain-language command is parsed into a task,
// planned into one path per drone, and flown. Reduced motion shows the completed survey.
(function(){
  const box = document.getElementById('auSim'); if (!box) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.getElementById('auCv'), x = cv.getContext('2d'), form = document.getElementById('auForm'), inp = document.getElementById('auIn'),
    hudT = document.getElementById('auTask'), hudC = document.getElementById('auCov'), pre = [...box.querySelectorAll('.au-pre button')];
  const N = 6, SPEED = .11, FIELD = { x: .07, y: .1, w: .5, h: .34 }, SECTOR = { x: .74, y: .66, r: .17 }, POI = { x: .8, y: .6 },
    HOME = { x: .17, y: .84 }, BRIDGE = { x1: .62, y1: .3, x2: .86, y2: .44 };
  let W = 0, H = 0, PR = 1, D = [], task = '', cells = [], found = false, plans = [], auto = !reduce, doneAt = 0, vis = true, last = 0;

  const homeSlot = k => ({ x: HOME.x - .07 + (k % 3) * .07, y: HOME.y - .03 + Math.floor(k / 3) * .07 });
  function reset(){ D = []; for (let k = 0; k < N; k++){ const h = homeSlot(k); D.push({ x: h.x, y: h.y, path: [], seg: 0, trail: [], hd: -1.57 }); } }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function makeCells(kind){
    cells = [];
    if (kind === 'survey') for (let j = 0; j < 12; j++) for (let i = 0; i < 20; i++) cells.push({ x: FIELD.x + (i + .5) * FIELD.w / 20, y: FIELD.y + (j + .5) * FIELD.h / 12, c: 0 });
    if (kind === 'search') for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++){ const p = { x: SECTOR.x + i * SECTOR.r / 8, y: SECTOR.y + j * SECTOR.r / 8 * 1.1, c: 0 };
      if (Math.hypot((p.x - SECTOR.x), (p.y - SECTOR.y) / 1.1) <= SECTOR.r) cells.push(p); }
  }
  function plan(kind){
    task = kind; found = false; doneAt = 0; makeCells(kind);
    D.forEach((d, k) => {
      let p = [];
      if (kind === 'survey'){ const lh = FIELD.h / 12; for (let l = 0; l < 2; l++){ const y = FIELD.y + (k * 2 + l + .5) * lh, a = FIELD.x + .01, b = FIELD.x + FIELD.w - .01;
          p.push(l ? { x: b, y } : { x: a, y }, l ? { x: a, y } : { x: b, y }); } p.push(homeSlot(k)); }
      if (kind === 'inspect'){ const side = k < 3 ? -1 : 1, nx = -(BRIDGE.y2 - BRIDGE.y1), ny = BRIDGE.x2 - BRIDGE.x1, L = Math.hypot(nx, ny), o = .045 * side,
          t0 = (k % 3) / 3, t1 = t0 + .33, P = t => ({ x: BRIDGE.x1 + (BRIDGE.x2 - BRIDGE.x1) * t + nx / L * o, y: BRIDGE.y1 + (BRIDGE.y2 - BRIDGE.y1) * t + ny / L * o });
        p = [P(t0), P(t1), P(t0), P(t1), P((t0 + t1) / 2)]; }
      if (kind === 'search'){ const a0 = k / N * 6.283; for (let s = 0; s <= 40; s++){ const a = a0 + s * .26, r = .02 + s / 40 * (SECTOR.r - .02);
          p.push({ x: SECTOR.x + Math.cos(a) * r, y: SECTOR.y + Math.sin(a) * r * 1.1 }); } }
      if (kind === 'home') p = [homeSlot(k)];
      d.path = p; d.seg = 0;
    });
    plans = D.map(d => [{ x: d.x, y: d.y }, ...d.path]);
    hudT.textContent = 'Task: ' + ({ survey: 'survey north field · grid', inspect: 'inspect bridge · both sides', search: 'search sector B · spiral', home: 'return home' })[kind];
  }
  function parse(s){
    s = s.toLowerCase();
    if (/home|return|land|back/.test(s) && !/survey|field|grid|map/.test(s)) return 'home';
    if (/bridge|inspect|tower|roof/.test(s)) return 'inspect';
    if (/search|sector|find|look|rescue|missing/.test(s)) return 'search';
    if (/survey|field|grid|map|crop|scan/.test(s)) return 'survey';
    return '';
  }
  function step(dt){
    let moving = 0;
    D.forEach(d => {
      if (d.seg < d.path.length){ moving++; const t = d.path[d.seg], dx = t.x - d.x, dy = t.y - d.y, l = Math.hypot(dx, dy), s = SPEED * dt;
        if (l > .0005) d.hd = Math.atan2(dy, dx);
        if (l <= s){ d.x = t.x; d.y = t.y; d.seg++; } else { d.x += dx / l * s; d.y += dy / l * s; } }
      d.trail.push(d.x, d.y); if (d.trail.length > 150) d.trail.splice(0, 2);
      cells.forEach(c => { if (!c.c && Math.abs(c.x - d.x) < .016 && Math.abs(c.y - d.y) < .02) c.c = 1; });
      if (task === 'search' && !found && dist(d, POI) < .03) found = true;
    });
    return moving;
  }
  function status(moving){
    const cov = cells.length ? Math.round(cells.reduce((a, c) => a + c.c, 0) / cells.length * 100) : 0;
    if (task === 'survey') hudC.textContent = moving ? `Coverage ${cov}%` : 'Coverage complete · all home';
    else if (task === 'search') hudC.textContent = found ? 'Point of interest flagged for review' : `Searched ${cov}%`;
    else if (task === 'inspect') hudC.textContent = moving ? 'Inspecting · both sides' : 'Inspection passes complete';
    else hudC.textContent = moving ? 'Returning home' : 'All home';
  }

  function size(){ const r = cv.getBoundingClientRect(); PR = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * PR; cv.height = H * PR; }
  function draw(t){
    x.setTransform(PR, 0, 0, PR, 0, 0); x.clearRect(0, 0, W, H);
    // grid
    x.strokeStyle = 'rgba(92,200,255,.06)'; x.lineWidth = 1; x.beginPath();
    for (let gx = 0; gx < W; gx += 28){ x.moveTo(gx + .5, 0); x.lineTo(gx + .5, H); } for (let gy = 0; gy < H; gy += 28){ x.moveTo(0, gy + .5); x.lineTo(W, gy + .5); } x.stroke();
    // river
    x.strokeStyle = 'rgba(0,129,255,.22)'; x.lineWidth = Math.max(14, W * .035); x.lineCap = 'round'; x.beginPath();
    x.moveTo(W * 1.02, H * .12); x.bezierCurveTo(W * .78, H * .3, W * .72, H * .4, W * .55, H * .55); x.bezierCurveTo(W * .42, H * .66, W * .45, H * .9, W * .38, H * 1.02); x.stroke();
    // bridge
    x.strokeStyle = task === 'inspect' ? 'rgba(191,230,255,.85)' : 'rgba(234,241,255,.35)'; x.lineWidth = 5; x.lineCap = 'butt'; x.beginPath();
    x.moveTo(BRIDGE.x1 * W, BRIDGE.y1 * H); x.lineTo(BRIDGE.x2 * W, BRIDGE.y2 * H); x.stroke();
    // field
    x.fillStyle = 'rgba(92,200,255,.035)'; x.strokeStyle = task === 'survey' ? 'rgba(92,200,255,.55)' : 'rgba(92,200,255,.22)'; x.lineWidth = 1;
    x.fillRect(FIELD.x * W, FIELD.y * H, FIELD.w * W, FIELD.h * H); x.setLineDash([4, 4]); x.strokeRect(FIELD.x * W + .5, FIELD.y * H + .5, FIELD.w * W, FIELD.h * H);
    // sector
    x.strokeStyle = task === 'search' ? 'rgba(92,200,255,.55)' : 'rgba(92,200,255,.2)'; x.beginPath(); x.ellipse(SECTOR.x * W, SECTOR.y * H, SECTOR.r * W, SECTOR.r * 1.1 * H, 0, 0, 6.283); x.stroke(); x.setLineDash([]);
    // coverage
    const cw = task === 'survey' ? FIELD.w / 20 * W : SECTOR.r / 8 * W, ch = task === 'survey' ? FIELD.h / 12 * H : SECTOR.r / 8 * 1.1 * H;
    cells.forEach(c => { if (c.c){ x.fillStyle = 'rgba(65,242,195,.16)'; x.fillRect(c.x * W - cw / 2 + .5, c.y * H - ch / 2 + .5, cw - 1, ch - 1); } });
    // labels
    x.font = '10.5px "JetBrains Mono", monospace'; x.fillStyle = 'rgba(234,241,255,.55)';
    x.fillText('NORTH FIELD', FIELD.x * W + 8, FIELD.y * H - 7); x.fillText('SECTOR B', (SECTOR.x - .06) * W, (SECTOR.y - SECTOR.r * 1.1) * H - 7);
    x.fillText('BRIDGE', BRIDGE.x2 * W - 20, BRIDGE.y2 * H + 18); x.fillText('HOME', (HOME.x - .1) * W, (HOME.y + .12) * H);
    // home pad
    x.strokeStyle = 'rgba(65,242,195,.5)'; x.beginPath(); x.arc(HOME.x * W, (HOME.y + .005) * H, Math.min(W, H) * .1, 0, 6.283); x.stroke();
    // planned paths
    x.strokeStyle = 'rgba(191,230,255,.12)'; x.lineWidth = 1; x.setLineDash([2, 5]);
    plans.forEach(p => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q.x * W, q.y * H) : x.moveTo(q.x * W, q.y * H)); x.stroke(); }); x.setLineDash([]);
    // trails
    D.forEach(d => { const tr = d.trail, n = tr.length / 2; for (let i = 1; i < n; i++){ x.strokeStyle = `rgba(92,200,255,${(i / n * .6).toFixed(3)})`; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(tr[i * 2 - 2] * W, tr[i * 2 - 1] * H); x.lineTo(tr[i * 2] * W, tr[i * 2 + 1] * H); x.stroke(); } });
    // point of interest
    if (found){ const r = 10 + 5 * Math.sin(t * 4); x.strokeStyle = 'rgba(65,242,195,.9)'; x.lineWidth = 1.5; x.beginPath(); x.arc(POI.x * W, POI.y * H, r, 0, 6.283); x.stroke();
      x.fillStyle = 'rgba(65,242,195,.95)'; x.fillText('POINT OF INTEREST', POI.x * W - 50, POI.y * H - 18); }
    // drones
    D.forEach((d, k) => { const px = d.x * W, py = d.y * H, g = x.createRadialGradient(px, py, 0, px, py, 18); g.addColorStop(0, 'rgba(92,200,255,.45)'); g.addColorStop(1, 'rgba(92,200,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, 18, 0, 6.283); x.fill();
      x.save(); x.translate(px, py); x.rotate(d.hd + .785); x.strokeStyle = '#BFE6FF'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(-6, -6); x.lineTo(6, 6); x.moveTo(6, -6); x.lineTo(-6, 6); x.stroke();
      x.fillStyle = '#EAF1FF'; [[-6, -6], [6, 6], [6, -6], [-6, 6]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 2.3, 0, 6.283); x.fill(); }); x.restore();
      x.fillStyle = 'rgba(234,241,255,.6)'; x.fillText('D' + (k + 1), px + 9, py - 8); });
  }
  function frame(now){
    requestAnimationFrame(frame); if (!vis) { last = now; return; }
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const m = step(dt); status(m); draw(now / 1000);
    if (!m && auto){ if (!doneAt) doneAt = now; else if (now - doneAt > 3500){ const order = ['survey', 'inspect', 'search', 'home'], nx = order[(order.indexOf(task) + 1) % 4]; run(pre.find(b => b.dataset.c === nx).textContent, true); } }
  }
  let typer = 0;
  function run(text, typed){
    const k = parse(text); clearInterval(typer);
    pre.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === k));
    if (!k){ hudT.textContent = 'Not understood'; hudC.textContent = 'Try: survey, inspect, search or return home'; return; }
    const go = () => { plan(k); if (reduce){ // a still frame mid-task: the fleet spread over its work, most of it done
        const stop = { survey: .8, search: .9, inspect: .6, home: 1 }[k]; let g = 0, m = 1, tot = D.reduce((a, d) => a + d.path.length, 0);
        while (m && g++ < 4000){ m = step(.05); const cov = cells.length ? cells.reduce((a, c) => a + c.c, 0) / cells.length : D.reduce((a, d) => a + d.seg, 0) / tot; if (cov >= stop) break; }
        status(m); draw(1); } };
    if (typed && !reduce){ let i = 0; inp.value = ''; typer = setInterval(() => { inp.value = text.slice(0, ++i); if (i >= text.length){ clearInterval(typer); go(); } }, 26); }
    else { inp.value = text; go(); }
  }
  form.addEventListener('submit', e => { e.preventDefault(); auto = false; run(inp.value, false); });
  pre.forEach(b => b.addEventListener('click', () => { auto = false; run(b.textContent, true); }));
  size(); reset();
  addEventListener('resize', () => { size(); if (reduce) draw(1); });
  run(inp.value, false);
  if (reduce) return;
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(box);
  requestAnimationFrame(frame);
})();
