// PADP: each definition line lights up the part of the form it produces (cycling while on screen, or on hover); the security demo switches role.
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ed = document.querySelector('.pd-ed');
  if (ed){
    const lines = [...ed.querySelectorAll('.pd-code li')];
    const light = i => { lines.forEach((l, j) => l.classList.toggle('hot', j === i)); const t = lines[i] && lines[i].dataset.t;
      ed.querySelectorAll('.pd-out [data-t]').forEach(el => el.classList.toggle('hot', !!t && el.dataset.t === t)); };
    let k = 2, hold = false, vis = true;
    lines.forEach((l, i) => { l.addEventListener('pointerenter', () => { hold = true; light(i); }); l.addEventListener('pointerleave', () => hold = false); });
    light(reduce ? 7 : 2);
    if (!reduce){
      new IntersectionObserver(es => vis = es[0].isIntersecting).observe(ed);
      setInterval(() => { if (hold || !vis) return; k = (k + 1) % lines.length; light(k); }, 1400);
    }
  }
  const demo = document.querySelector('.pd-demo');
  if (demo){
    const roles = JSON.parse(demo.dataset.roles), btns = demo.querySelectorAll('.pd-roles button'), del = demo.querySelector('.pd-ops .x, .pd-ops span:last-child');
    const set = r => { btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.r === r));
      demo.querySelectorAll('.pd-row').forEach(row => { const m = roles[r][row.dataset.f] || ''; row.classList.toggle('hide', m === 'hide'); row.classList.toggle('lock', m === 'lock'); });
      if (del){ const can = r !== 'Clerk'; del.className = can ? 'ok' : 'x'; } };
    btns.forEach(b => b.addEventListener('click', () => set(b.dataset.r)));
    set('Clerk');
  }
})();
