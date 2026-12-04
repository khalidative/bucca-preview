// School management: a cursor sweeps the academic year and lights each event as it passes; the student record follows the story.
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yr = document.querySelector('.p-school .sc-year');
  if (yr){
    const evs = [...yr.querySelectorAll('.sc-ev')], dots = [...yr.querySelectorAll('.sc-att i')], rd = yr.querySelector('.sc-read');
    const M = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const set = t => {
      yr.style.setProperty('--t', t.toFixed(4)); const m = t * 12; let cur = null;
      evs.forEach(e => { const a = +e.dataset.a, w = parseFloat(e.style.getPropertyValue('--w')); e.classList.toggle('lit', a <= m); const now = a <= m && m <= a + w + .15; e.classList.toggle('now', now); if (now) cur = e; });
      dots.forEach((d, i) => d.classList.toggle('lit', i / 6 <= m));
      if (rd){ rd.textContent = t >= 1 ? 'Mar · promotion run complete' : M[Math.min(11, Math.floor(m))] + (cur ? ' · ' + cur.textContent : ' · classes in session'); }
    };
    if (reduce) set(1);
    else {
      let vis = false, t0 = null, raf = 0; const D = 14000, HOLD = 2600;
      const loop = ts => { raf = 0; if (!vis){ t0 = null; return; } if (t0 === null) t0 = ts - (yr._p || 0) * D; let p = (ts - t0) / D;
        if (p > 1 + HOLD / D){ t0 = ts; p = 0; } yr._p = Math.min(p, 1); set(Math.min(p, 1)); raf = requestAnimationFrame(loop); };
      new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }, { threshold: .15 }).observe(yr);
      set(0);
    }
  }

  // story: highlight the record row for the step in view
  const steps = [...document.querySelectorAll('.p-school .sc-step')], rows = [...document.querySelectorAll('.p-school .sc-rec li')];
  if (steps.length && rows.length){
    steps[0].parentElement.classList.add('js');
    const on = i => { steps.forEach((s, j) => s.classList.toggle('on', j === i)); rows.forEach((r, j) => r.classList.toggle('on', j === i)); };
    on(0);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) on(+e.target.dataset.i); }), { rootMargin: '-45% 0px -50% 0px' });
    steps.forEach(s => io.observe(s));
  }
})();
