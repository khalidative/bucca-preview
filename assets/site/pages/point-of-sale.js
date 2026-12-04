// point-of-sale.html — receipt prints line by line and each line moves stock; sticky sale story; unit switcher
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // unit switcher
  const ub = [...document.querySelectorAll('.ps-ut button')], up = [...document.querySelectorAll('.ps-up')];
  ub.forEach(b => b.addEventListener('click', () => { ub.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    up.forEach(p => p.hidden = p.dataset.u !== b.dataset.u); }));

  // sticky story: highlight the step nearest the middle of the screen
  const flow = [...document.querySelectorAll('#psFlow li')], steps = [...document.querySelectorAll('.ps-st')];
  if (flow.length && steps.length){
    const upd = () => { const mid = innerHeight * .5; let best = 0, bd = 1e9;
      steps.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd){ bd = d; best = i; } });
      flow.forEach((f, i) => f.classList.toggle('on', i <= best)); };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  // receipt -> stock
  const pr = document.getElementById('psPrint'); if (!pr || reduce) return;     // static final state: full receipt, stock already moved
  const lines = [...document.querySelectorAll('#psLines li')], tot = document.getElementById('psTot'), re = document.getElementById('psRe');
  const rows = [...document.querySelectorAll('#psStock li')], ok = document.querySelector('.ps-ok');
  const fmt = n => n.toLocaleString('en-US');
  const setRow = (r, v) => { r.querySelector('b i').textContent = fmt(v); const rl = +r.dataset.r; r.querySelector('.ps-m i').style.setProperty('--w', Math.min(100, v / (rl * 3) * 100) + '%'); r.classList.toggle('low', v < rl); };
  const reset = () => { lines.forEach(l => l.classList.remove('on')); tot.classList.remove('on'); re.classList.add('off'); ok.style.opacity = 0; rows.forEach(r => { setRow(r, +r.dataset.a); r.classList.remove('hit'); }); };
  const tween = (r, a, b) => { const t0 = performance.now(); (function f(n){ const k = Math.min(1, (n - t0) / 700); setRow(r, Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); })(t0); };
  let timers = [], running = false;
  const run = () => { running = true; reset(); let t = 700;
    lines.forEach(l => { timers.push(setTimeout(() => { l.classList.add('on'); const r = rows.find(x => x.dataset.k === l.dataset.k);
      if (r){ rows.forEach(x => x.classList.remove('hit')); r.classList.add('hit'); tween(r, +r.dataset.a, +r.dataset.b); } }, t)); t += 1100; });
    timers.push(setTimeout(() => { tot.classList.add('on'); ok.style.opacity = 1; rows.forEach(x => x.classList.remove('hit')); }, t));
    timers.push(setTimeout(() => re.classList.remove('off'), t + 700));
    timers.push(setTimeout(run, t + 6500)); };
  const stop = () => { timers.forEach(clearTimeout); timers = []; running = false; };
  reset();
  new IntersectionObserver(es => { if (es[0].isIntersecting){ if (!running) run(); } else stop(); }).observe(pr);
})();
