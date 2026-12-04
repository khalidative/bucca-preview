/* iot.html: a sensor network on a city grid, packets flowing to gateways and on to the platform, with telemetry ticking into a log. */
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // light the layer in the sticky stack that matches the block in view
  const blks = document.querySelectorAll('.iot-blk'), lay = document.querySelectorAll('.iot-layer');
  if (blks.length){ lay.length && lay[lay.length - 1].classList.add('on'); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) lay.forEach(l => l.classList.toggle('on', l.dataset.l === e.target.dataset.l)); }), { rootMargin: '-45% 0px -45% 0px' });
    blks.forEach(b => io.observe(b)); }
  const cv = document.getElementById('iotMap'); if (!cv) return;
  const x = cv.getContext('2d');
  let W = 0, H = 0, PR = 1, on = true;
  // normalised layout
  const GW = [[.22, .62], [.55, .4], [.82, .68]], PLAT = [.5, .1];
  const N = [[.07,.35,'s'],[.12,.82,'s'],[.3,.88,'a'],[.34,.5,'s'],[.17,.48,'a'],[.4,.7,'s'],[.08,.6,'s'],[.27,.3,'s'],
             [.46,.22,'s'],[.62,.24,'a'],[.68,.5,'s'],[.48,.56,'s'],[.6,.62,'s'],[.7,.36,'s'],[.38,.36,'a'],
             [.75,.84,'s'],[.9,.52,'s'],[.93,.84,'a'],[.86,.3,'s'],[.66,.88,'s'],[.96,.66,'s']];
  const nearest = p => { let b = 0, bd = 9; GW.forEach((g, i) => { const d = (g[0]-p[0])**2 + (g[1]-p[1])**2; if (d < bd){ bd = d; b = i; } }); return b; };
  N.forEach(n => n.g = nearest(n));
  // vehicle route along streets
  const ROUTE = [[.02,.74],[.25,.74],[.25,.44],[.58,.44],[.58,.78],[.98,.78]];
  const segLen = []; let total = 0; for (let i = 1; i < ROUTE.length; i++){ const l = Math.hypot(ROUTE[i][0]-ROUTE[i-1][0], ROUTE[i][1]-ROUTE[i-1][1]); segLen.push(l); total += l; }
  const along = f => { let d = f * total; for (let i = 0; i < segLen.length; i++){ if (d <= segLen[i]){ const k = d / segLen[i], a = ROUTE[i], b = ROUTE[i+1]; return [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k]; } d -= segLen[i]; } return ROUTE[ROUTE.length-1]; };
  const P = (p) => [p[0] * W, p[1] * H];
  let packets = [];

  function size(){ W = cv.clientWidth; H = cv.clientHeight; PR = Math.min(devicePixelRatio || 1, 2); cv.width = W * PR; cv.height = H * PR; }
  function streets(){
    x.strokeStyle = 'rgba(92,200,255,.06)'; x.lineWidth = 1;
    for (let i = 1; i < 12; i++){ const gx = i / 12 * W; x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
    for (let j = 1; j < 8; j++){ const gy = j / 8 * H; x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    x.strokeStyle = 'rgba(191,230,255,.12)'; x.lineWidth = 6; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); ROUTE.forEach((p, i) => { const q = P(p); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.stroke();
    x.strokeStyle = 'rgba(191,230,255,.05)'; x.lineWidth = 14;
    x.beginPath(); x.moveTo(0, H * .2); x.bezierCurveTo(W * .3, H * .1, W * .6, H * .32, W, H * .18); x.stroke();
  }
  function links(){
    x.lineWidth = 1; x.setLineDash([2, 4]);
    N.forEach(n => { const a = P(n), b = P(GW[n.g]); x.strokeStyle = 'rgba(92,200,255,.16)'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); });
    x.setLineDash([]);
    GW.forEach(g => { const a = P(g), b = P(PLAT); x.strokeStyle = 'rgba(92,200,255,.32)'; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(a[0], b[1] + 30, b[0], b[1] + 14); x.stroke(); });
  }
  function nodes(t){
    N.forEach((n, i) => { const p = P(n), col = n[2] === 'a' ? '191,230,255' : '92,200,255', ph = (t * .6 + i * .37) % 1;
      if (!reduce || i % 3 === 0){ x.strokeStyle = `rgba(${col},${(reduce ? .35 : .5 * (1 - ph)).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.arc(p[0], p[1], 4 + (reduce ? 7 : ph * 14), 0, 6.283); x.stroke(); }
      x.fillStyle = `rgb(${col})`; x.beginPath(); n[2] === 'a' ? x.rect(p[0] - 3, p[1] - 3, 6, 6) : x.arc(p[0], p[1], 3, 0, 6.283); x.fill(); });
    GW.forEach((g, i) => { const p = P(g); x.fillStyle = 'rgba(2,6,15,.9)'; x.strokeStyle = '#5CC8FF'; x.lineWidth = 1.5;
      x.beginPath(); x.arc(p[0], p[1], 11, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = '#5CC8FF'; x.beginPath(); x.arc(p[0], p[1], 3.5, 0, 6.283); x.fill();
      x.font = '500 9.5px "JetBrains Mono", monospace'; x.fillStyle = 'rgba(234,241,255,.55)'; x.textAlign = 'center'; x.fillText('GW-0' + (i + 1), p[0], p[1] + 25); });
    const pl = P(PLAT); const g = x.createRadialGradient(pl[0], pl[1] + 10, 0, pl[0], pl[1] + 10, 70); g.addColorStop(0, 'rgba(0,129,255,.35)'); g.addColorStop(1, 'rgba(0,129,255,0)');
    x.fillStyle = g; x.fillRect(pl[0] - 80, pl[1] - 60, 160, 140);
    x.fillStyle = 'rgba(2,6,15,.85)'; x.strokeStyle = 'rgba(92,200,255,.6)'; x.lineWidth = 1; rr(pl[0] - 62, pl[1] - 2, 124, 30, 9); x.fill(); x.stroke();
    x.font = '500 10px "JetBrains Mono", monospace'; x.fillStyle = '#BFE6FF'; x.textAlign = 'center'; x.fillText('PLATFORM', pl[0], pl[1] + 17);
  }
  function rr(a, b, w, h, r){ x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function vehicle(f){ const v = P(along(f)); const gl = x.createRadialGradient(v[0], v[1], 0, v[0], v[1], 16); gl.addColorStop(0, 'rgba(65,242,195,.5)'); gl.addColorStop(1, 'rgba(65,242,195,0)');
    x.fillStyle = gl; x.fillRect(v[0] - 16, v[1] - 16, 32, 32); x.fillStyle = '#41F2C3'; x.beginPath(); x.arc(v[0], v[1], 4, 0, 6.283); x.fill(); return v; }
  function drawPackets(){ packets.forEach(k => { const a = k.leg ? P(GW[k.g]) : k.from, b = k.leg ? P(PLAT).map((v, i) => i ? v + 14 : v) : P(GW[k.g]);
      const px = a[0] + (b[0] - a[0]) * k.t, py = a[1] + (b[1] - a[1]) * k.t;
      x.fillStyle = k.leg ? '#BFE6FF' : '#5CC8FF'; x.shadowColor = '#5CC8FF'; x.shadowBlur = 10; x.beginPath(); x.arc(px, py, 2.4, 0, 6.283); x.fill(); x.shadowBlur = 0; }); }

  // log
  const log = document.getElementById('iotLog');
  const T = [['GPS-114', () => 'route 12 · ' + (30 + Math.random() * 30 | 0) + ' km/h'], ['TEMP-07', () => 'line 2 oven · ' + (180 + Math.random() * 5).toFixed(1) + ' °C'],
             ['ALARM-03', () => 'smoke sensor · clear'], ['METER-21', () => 'flow · ' + (2.8 + Math.random()).toFixed(1) + ' m³/h'], ['DOOR-05', () => 'cold room · closed'],
             ['VIB-02', () => 'pump B · ' + (3.6 + Math.random()).toFixed(1) + ' mm/s'], ['TEMP-12', () => 'cold room · ' + (2 + Math.random() * 2).toFixed(1) + ' °C'], ['ALARM-09', () => 'door sensor · armed']];
  let clock = 9 * 3600 + 14 * 60 + 6;
  const hms = s => [s / 3600 | 0, (s / 60 | 0) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':');
  function addLog(){ if (!log) return; clock += 1; const r = T[Math.random() * T.length | 0], v = r[1](), warn = r[0] === 'VIB-02' && parseFloat(v.split('· ')[1]) > 4.2;
    const li = document.createElement('li'); li.innerHTML = `<time>${hms(clock)}</time><b>${r[0]}</b><span>${v}</span><i class="${warn ? 'check' : 'ok'}">${warn ? 'check' : 'ok'}</i>`;
    log.appendChild(li); while (log.children.length > 8) log.removeChild(log.firstChild); }

  size();
  function staticFrame(){ x.setTransform(PR, 0, 0, PR, 0, 0); x.clearRect(0, 0, W, H); streets(); links();
    packets = [{ from: P(N[3]), g: N[3].g, t: .55, leg: 0 }, { from: P(N[10]), g: N[10].g, t: .4, leg: 0 }, { g: 2, t: .5, leg: 1 }, { from: P(N[15]), g: N[15].g, t: .6, leg: 0 }, { g: 0, t: .3, leg: 1 }];
    drawPackets(); nodes(0); vehicle(.62); }
  if (reduce){ const redo = () => { size(); staticFrame(); }; redo(); addEventListener('load', redo); setTimeout(redo, 400); document.fonts && document.fonts.ready.then(redo); addEventListener('resize', redo); return; }

  addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 120); });
  new IntersectionObserver(es => on = es[0].isIntersecting).observe(cv);
  let last = performance.now(), emit = 0, vf = 0, ping = 0;
  (function frame(now){ requestAnimationFrame(frame); if (!on) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
    emit -= dt; if (emit <= 0){ emit = .28 + Math.random() * .35; const n = N[Math.random() * N.length | 0]; packets.push({ from: P(n), g: n.g, t: 0, leg: 0 }); }
    vf = (vf + dt * .045) % 1; ping -= dt;
    x.setTransform(PR, 0, 0, PR, 0, 0); x.clearRect(0, 0, W, H); streets(); links();
    const v = vehicle(vf);
    if (ping <= 0){ ping = 1.4; packets.push({ from: v, g: nearest(along(vf)), t: 0, leg: 0 }); }
    packets.forEach(k => { k.t += dt * (k.leg ? 1.1 : 1.4); if (k.t >= 1){ if (!k.leg){ k.leg = 1; k.t = 0; } else { k.done = 1; addLog(); } } });
    packets = packets.filter(k => !k.done);
    drawPackets(); nodes(t);
  })(last);

})();
