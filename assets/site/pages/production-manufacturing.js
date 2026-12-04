// Production & manufacturing: a production line along the base of the hero. Items move from raw material to dispatch; quality turns them mint.
(function(){
  const cv = document.querySelector('.p-prod .pm-conv'); if (!cv) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = cv.getContext('2d');
  const ST = [['Raw material', .1], ['Mixing', .26], ['Production', .42], ['Quality', .58], ['Stock', .74], ['Dispatch', .9]];
  let W = 0, H = 0, dpr = 1, items = [], off = 0, vis = true, raf = 0, last = 0;
  const mono = () => getComputedStyle(document.documentElement).getPropertyValue('--mono') || 'monospace';

  function size(){
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = W < 700 ? 46 : 64; items = [];
    for (let x = -gap; x < W + gap; x += gap) items.push({ x: x + Math.random() * 8 });
    draw();
  }
  function rr(x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw(){
    ctx.clearRect(0, 0, W, H);
    const sm = W < 700, by = H * .66, sw = sm ? 58 : 118, sh = sm ? 80 : 120, fs = sm ? 8.5 : 10.5;
    // belt
    const bg = ctx.createLinearGradient(0, by - 30, 0, by + 30); bg.addColorStop(0, 'rgba(0,129,255,0)'); bg.addColorStop(.5, 'rgba(0,129,255,.12)'); bg.addColorStop(1, 'rgba(0,129,255,0)'); ctx.fillStyle = bg; ctx.fillRect(0, by - 30, W, 60);
    ctx.strokeStyle = 'rgba(234,241,255,.14)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, by + 14); ctx.lineTo(W, by + 14); ctx.moveTo(0, by - 14); ctx.lineTo(W, by - 14); ctx.stroke();
    ctx.strokeStyle = 'rgba(92,200,255,.22)'; ctx.setLineDash([2, 12]); ctx.lineDashOffset = -off; ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(W, by); ctx.stroke(); ctx.setLineDash([]);
    // stations
    ctx.font = `500 ${fs}px ${mono()}`; ctx.textAlign = 'center';
    ST.forEach(([n, f], i) => {
      const x = W * f; const g = ctx.createLinearGradient(0, by - sh, 0, by + 20);
      g.addColorStop(0, i === 3 ? 'rgba(65,242,195,.16)' : 'rgba(0,129,255,.2)'); g.addColorStop(1, 'rgba(4,9,22,0)');
      ctx.fillStyle = g; rr(x - sw / 2, by - sh, sw, sh + 26, 10); ctx.fill();
      ctx.strokeStyle = i === 3 ? 'rgba(65,242,195,.45)' : 'rgba(92,200,255,.35)'; ctx.stroke();
      ctx.fillStyle = 'rgba(234,241,255,.75)';
      ctx.fillText((sm ? n.split(' ')[0] : n).toUpperCase(), x, by - sh - 12);
      ctx.fillStyle = i === 3 ? '#41F2C3' : '#5CC8FF'; ctx.beginPath(); ctx.arc(x, by - sh + 12, 2.5, 0, 7); ctx.fill();
    });
    // items
    const q = W * ST[3][1];
    items.forEach(it => {
      const s = sm ? 12 : 16, ok = it.x > q;
      ctx.fillStyle = ok ? 'rgba(65,242,195,.85)' : 'rgba(92,200,255,.85)';
      ctx.shadowColor = ok ? 'rgba(65,242,195,.8)' : 'rgba(92,200,255,.8)'; ctx.shadowBlur = 12;
      rr(it.x - s / 2, by - s / 2, s, s, 3); ctx.fill(); ctx.shadowBlur = 0;
    });
  }
  function loop(t){
    raf = 0; if (!vis) return;
    const dt = Math.min(50, t - (last || t)); last = t; const v = dt * .045; off += v;
    const gap = W < 700 ? 46 : 64;
    items.forEach(it => { it.x += v; }); items = items.filter(it => it.x < W + gap);
    const minX = Math.min(...items.map(i => i.x)); if (minX > 0) items.push({ x: minX - gap });
    draw(); raf = requestAnimationFrame(loop);
  }
  size(); addEventListener('resize', size);
  if (!reduce){
    new IntersectionObserver(es => { vis = es[0].isIntersecting; last = 0; if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(cv);
  }
  document.fonts && document.fonts.ready.then(draw);
})();
