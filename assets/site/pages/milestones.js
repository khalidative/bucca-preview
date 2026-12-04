// Milestones: horizontal timeline. Desktop with motion: pinned and driven by vertical scroll. Otherwise: native horizontal scroll with buttons.
(function(){
  const run = document.querySelector('.ms-run'); if (!run) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = run.querySelector('.ms-track'), cards = [...track.querySelectorAll('.ms-c')], rail = track.querySelector('.ms-rail');
  const bar = run.querySelector('.ms-prog i'), count = run.querySelector('.ms-count'), fill = document.querySelector('.ms-fill');
  const N = cards.length, pad2 = n => String(n).padStart(2, '0');
  let pinned = false, dist = 0;

  function layout(){
    pinned = !reduce && innerWidth >= 900;
    run.classList.toggle('pinned', pinned);
    track.style.transform = '';
    rail.style.setProperty('--tw', track.scrollWidth + 'px');
    if (pinned){ dist = Math.max(0, track.scrollWidth - innerWidth); run.style.height = (dist + innerHeight) + 'px'; }
    else run.style.height = '';
    update();
  }
  function progress(){
    if (pinned){ const top = run.getBoundingClientRect().top; return dist ? Math.min(1, Math.max(0, -top / dist)) : 0; }
    const m = track.scrollWidth - track.clientWidth; return m > 0 ? track.scrollLeft / m : 0;
  }
  function update(){
    const p = progress();
    if (pinned) track.style.transform = `translate3d(${-p * dist}px,0,0)`;
    bar && (bar.style.transform = `scaleX(${Math.max(.04, p)})`);
    const i = Math.min(N - 1, Math.round(p * (N - 1)));
    count && (count.textContent = pad2(i + 1) + ' / ' + pad2(N));
    fill && (fill.style.transform = `scaleX(${reduce ? 1 : Math.max(.02, p)})`, fill.style.transformOrigin = 'left');
  }
  function go(i){
    i = Math.max(0, Math.min(N - 1, i));
    if (pinned){ const y = scrollY + run.getBoundingClientRect().top + (N > 1 ? i / (N - 1) : 0) * dist; scrollTo({ top: y, behavior: 'smooth' }); }
    else { const c = cards[i]; track.scrollTo({ left: c.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: reduce ? 'auto' : 'smooth' }); }
  }
  const cur = () => Math.round(progress() * (N - 1));
  run.querySelector('.ms-prev').addEventListener('click', () => go(cur() - 1));
  run.querySelector('.ms-next').addEventListener('click', () => go(cur() + 1));
  // hero axis markers jump to their card
  document.querySelectorAll('.ms-m').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1), i = cards.findIndex(c => c.id === id); if (i < 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (pinned) go(i); else { run.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => go(i), reduce ? 0 : 500); }
  }, true));
  addEventListener('scroll', () => pinned && requestAnimationFrame(update), { passive: true });
  track.addEventListener('scroll', () => !pinned && requestAnimationFrame(update), { passive: true });
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight'){ go(cur() + 1); e.preventDefault(); } if (e.key === 'ArrowLeft'){ go(cur() - 1); e.preventDefault(); } });
  track.tabIndex = 0;
  addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 150); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(layout); layout();
})();
