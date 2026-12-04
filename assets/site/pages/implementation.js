/* implementation.html: a go-live countdown runs down while the checklist ticks itself off; then the system goes live.
   Reduced motion (and the HTML default) is the finished state: all items done, "System live". */
(function(){
  const list = document.getElementById('imList'), dg = document.getElementById('imDigits'); if (!list || !dg) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...list.children], clock = dg.closest('.im-clock'), bar = document.getElementById('imBar'), cnt = document.getElementById('imCount');
  const b = dg.querySelectorAll('b');
  const set = (n, f) => { items.forEach((li, i) => li.classList.toggle('done', i < n)); cnt && (cnt.textContent = n + ' / ' + items.length);
    let m = Math.round((1 - f) * (5 * 1440 + 9 * 60 + 40)); b[0].textContent = String(m / 1440 | 0).padStart(2, '0'); b[1].textContent = String((m / 60 | 0) % 24).padStart(2, '0'); b[2].textContent = String(m % 60).padStart(2, '0');
    bar && (bar.style.transform = `scaleX(${f})`); clock.classList.toggle('live', f >= 1); };
  set(items.length, 1);
  if (reduce) return;
  let vis = false, t = 0, last = 0, hold = 0;
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(clock);
  const DUR = 9;
  (function frame(now){ requestAnimationFrame(frame); const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; if (!vis) return;
    if (t >= DUR){ hold += dt; if (hold > 3.5){ t = 0; hold = 0; } return; }
    t += dt; const f = Math.min(1, t / DUR); set(Math.min(items.length, Math.floor(f * (items.length + .999))), f); })(0);
})();
