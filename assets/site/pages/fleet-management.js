// fleet-management.html — illustrative live fleet map: streets, routes, moving vehicles, a route deviation and a geofence
(function(){
  const cv = document.getElementById('flCv'); if (!cv) return;
  const box = document.getElementById('flMap'), x = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, PR = 1, MW = 0, streets = [], on = true;

  // seeded random so the city is the same on every visit
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // routes in map-space (0..1), where map-space covers the visible map area left of the vehicle list
  const ROUTES = [
    { id: 'TRK-214', pts: [[.04,.78],[.18,.70],[.30,.56],[.44,.52],[.58,.40],[.72,.30],[.88,.26],[.97,.18]], v: [[.42, 'TRK-214', 'ETA 14:32'], [.08], [.78]] , sp: .018 },
    { id: 'VAN-031', pts: [[.10,.12],[.20,.24],[.24,.40],[.36,.62],[.50,.74],[.66,.80],[.82,.86]], v: [[.30, 'VAN-031', 'Stop 4 of 7'], [.70]], sp: .022 },
    { id: 'R3', pts: [[.02,.38],[.16,.42],[.34,.34],[.50,.22],[.62,.12],[.74,.06]], v: [[.15], [.55], [.85]], sp: .026 },
    { id: 'R4', pts: [[.40,.96],[.46,.80],[.56,.62],[.70,.56],[.86,.58],[.96,.48]], v: [[.25], [.65]], sp: .02 },
  ];
  const DEV = { plan: [[.60,.92],[.70,.78],[.78,.66],[.84,.50],[.88,.38]], act: [[.60,.92],[.70,.78],[.74,.72],[.66,.62],[.62,.56]] };
  const DEPOTS = [[.10,.12,'Depot North'], [.88,.26,'Eastern depot']];

  function prep(pts){ const P = pts.map(([a, b]) => [a * MW, b * H]); const L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, T: L[L.length - 1] }; }
  function at(r, s){ s = ((s % 1) + 1) % 1; const d = s * r.T; let i = 1; while (i < r.L.length - 1 && r.L[i] < d) i++;
    const k = (d - r.L[i - 1]) / ((r.L[i] - r.L[i - 1]) || 1), a = r.P[i - 1], b = r.P[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
  function smooth(P){ x.beginPath(); x.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length - 1; i++){ const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; x.quadraticCurveTo(P[i][0], P[i][1], mx, my); }
    x.lineTo(P[P.length - 1][0], P[P.length - 1][1]); }

  let R = [], D = null;
  function size(){
    W = cv.clientWidth; H = cv.clientHeight; PR = Math.min(devicePixelRatio || 1, 2); cv.width = W * PR; cv.height = H * PR;
    const side = box.querySelector('.fl-side'), sideAbs = side && getComputedStyle(side).position === 'absolute';
    MW = sideAbs ? W - side.offsetWidth - 30 : W;
    seed = 7; streets = [];
    const nx = Math.round(W / 70), ny = Math.round(H / 64);
    for (let i = 0; i <= nx; i++){ const bx = (i + rnd() * .5) * W / nx, line = []; for (let j = 0; j <= 6; j++) line.push([bx + (rnd() - .5) * 26, j * H / 6]); streets.push([line, rnd() < .18]); }
    for (let j = 0; j <= ny; j++){ const by = (j + rnd() * .5) * H / ny, line = []; for (let i = 0; i <= 8; i++) line.push([i * W / 8, by + (rnd() - .5) * 22]); streets.push([line, rnd() < .18]); }
    R = ROUTES.map(r => Object.assign({}, r, prep(r.pts)));
    D = { plan: prep(DEV.plan), act: prep(DEV.act) };
  }

  function label(px, py, a, b, warn){
    x.font = '500 11px "JetBrains Mono", monospace'; const w = Math.max(x.measureText(a).width, b ? x.measureText(b).width : 0) + 20, h = b ? 40 : 24;
    let lx = px + 14, ly = py - h - 10; if (lx + w > MW - 6) lx = px - w - 14; if (ly < 52) ly = py + 14;
    x.fillStyle = warn ? 'rgba(234,241,255,.12)' : 'rgba(2,6,15,.82)'; x.strokeStyle = warn ? 'rgba(255,255,255,.6)' : 'rgba(92,200,255,.45)'; x.lineWidth = 1;
    x.beginPath(); x.roundRect ? x.roundRect(lx, ly, w, h, 8) : x.rect(lx, ly, w, h); x.fill(); x.stroke();
    x.fillStyle = '#EAF1FF'; x.fillText(a, lx + 10, ly + 16); if (b){ x.fillStyle = warn ? '#fff' : '#5CC8FF'; x.font = '400 10.5px "JetBrains Mono", monospace'; x.fillText(b, lx + 10, ly + 32); }
  }

  function draw(t){
    x.setTransform(PR, 0, 0, PR, 0, 0); x.clearRect(0, 0, W, H);
    // river
    x.beginPath(); x.moveTo(-20, H * .9); x.bezierCurveTo(W * .25, H * .82, W * .35, H * 1.02, W * .62, H * .98); x.lineTo(W * .62, H + 40); x.lineTo(-20, H + 40); x.closePath();
    x.fillStyle = 'rgba(0,129,255,.07)'; x.fill();
    // streets
    for (const [s, major] of streets){ x.beginPath(); s.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
      x.strokeStyle = major ? 'rgba(234,241,255,.075)' : 'rgba(234,241,255,.035)'; x.lineWidth = major ? 2.2 : 1; x.stroke(); }
    // geofence around eastern depot
    const ed = [DEPOTS[1][0] * MW, DEPOTS[1][1] * H];
    x.setLineDash([4, 5]); x.strokeStyle = 'rgba(65,242,195,.55)'; x.lineWidth = 1; x.beginPath(); x.arc(ed[0], ed[1], 46, 0, 6.283); x.stroke(); x.setLineDash([]);
    x.fillStyle = 'rgba(65,242,195,.05)'; x.fill();
    // routes
    for (const r of R){ smooth(r.P); x.strokeStyle = 'rgba(0,129,255,.22)'; x.lineWidth = 7; x.stroke(); smooth(r.P); x.strokeStyle = 'rgba(92,200,255,.55)'; x.lineWidth = 1.6; x.stroke(); }
    // deviation: planned (dashed) vs actual (white)
    x.setLineDash([5, 6]); smooth(D.plan.P); x.strokeStyle = 'rgba(92,200,255,.5)'; x.lineWidth = 1.4; x.stroke(); x.setLineDash([]);
    smooth(D.act.P); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 1.8; x.stroke();
    // depots
    x.font = '400 10.5px "JetBrains Mono", monospace';
    for (const [a, b, n] of DEPOTS){ const px = a * MW, py = b * H; x.fillStyle = 'rgba(2,6,15,.9)'; x.strokeStyle = '#5CC8FF'; x.lineWidth = 1.4; x.beginPath(); x.rect(px - 6, py - 6, 12, 12); x.fill(); x.stroke();
      x.fillStyle = 'rgba(234,241,255,.55)'; const tw = x.measureText(n.toUpperCase()).width; x.fillText(n.toUpperCase(), px + 12 + tw > MW - 8 ? px - 12 - tw : px + 12, py + 22); }
    // vehicles
    const labels = [];
    for (const r of R) for (const v of r.v){ const s = v[0] + t * r.sp, [px, py] = at(r, s), [tx, ty] = at(r, s - .05);
      const g = x.createLinearGradient(tx, ty, px, py); g.addColorStop(0, 'rgba(92,200,255,0)'); g.addColorStop(1, 'rgba(191,230,255,.9)');
      x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(tx, ty); x.lineTo(px, py); x.stroke();
      x.fillStyle = 'rgba(92,200,255,.25)'; x.beginPath(); x.arc(px, py, 9, 0, 6.283); x.fill();
      x.fillStyle = '#EAF1FF'; x.beginPath(); x.arc(px, py, 4, 0, 6.283); x.fill();
      if (v[1] && (MW > 640 || v[1] === 'TRK-214')) labels.push([px, py, v[1], v[2], false]); }
    // the off-route vehicle, pulsing
    const dv = at(D.act, .78 + .12 * Math.sin(t * .35)), pulse = (t * .8) % 1;
    x.strokeStyle = `rgba(255,255,255,${(1 - pulse) * .8})`; x.lineWidth = 1.5; x.beginPath(); x.arc(dv[0], dv[1], 8 + pulse * 26, 0, 6.283); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(dv[0], dv[1], 5, 0, 6.283); x.fill();
    labels.push([dv[0], dv[1], 'TRK-118', 'Off planned route', true]);
    for (const l of labels) label(...l);
  }

  let last = reduce ? 12 : 0;
  size(); draw(last);
  document.fonts && document.fonts.ready.then(() => draw(last));
  addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(() => { size(); draw(last); }, 150); });
  if (reduce) return;
  new IntersectionObserver(es => on = es[0].isIntersecting).observe(box);
  const t0 = performance.now();
  (function loop(now){ requestAnimationFrame(loop); if (!on) return; last = (now - t0) / 1000; draw(last); })(t0);
})();
