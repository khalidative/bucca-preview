// solutions.html — constellation highlighting, catalogue filter and search
(function(){
  const svg = document.querySelector('.sc-svg'), cap = document.getElementById('scCap');
  if (svg){
    const nodes = [...svg.querySelectorAll('.sc-n')];
    const lit = id => {
      svg.classList.add('focus');
      const rel = new Set([id]);
      svg.querySelectorAll('.sc-x').forEach(p => { const on = p.dataset.a === id || p.dataset.b === id; p.classList.toggle('hi', on); if (on){ rel.add(p.dataset.a); rel.add(p.dataset.b); } });
      svg.querySelectorAll('.sc-l').forEach(p => p.classList.toggle('hi', p.dataset.a === id));
      nodes.forEach(n => n.classList.toggle('hi', rel.has(n.dataset.id)));
      const n = nodes.find(n => n.dataset.id === id);
      if (cap && n) cap.textContent = n.querySelector('title').textContent + (rel.size > 1 ? ' · often run with ' + (rel.size - 1) + ' more' : '');
    };
    const clear = () => { svg.classList.remove('focus'); svg.querySelectorAll('.hi').forEach(e => e.classList.remove('hi')); if (cap) cap.textContent = 'Hover a system · click to open'; };
    nodes.forEach(n => { n.addEventListener('pointerenter', () => lit(n.dataset.id)); n.addEventListener('focus', () => lit(n.dataset.id)); n.addEventListener('pointerleave', clear); n.addEventListener('blur', clear); });
  }

  const btns = [...document.querySelectorAll('.sc-f button')], q = document.getElementById('scQ'), none = document.getElementById('scNone');
  const groups = [...document.querySelectorAll('.sc-grp')], items = [...document.querySelectorAll('.sx')];
  let f = 'all';
  const apply = () => {
    const t = (q && q.value || '').trim().toLowerCase(); let shown = 0;
    items.forEach(it => { const ok = (f === 'all' || it.dataset.g === f) && (!t || it.dataset.t.includes(t)); it.hidden = !ok; if (ok){ shown++; it.classList.add('in'); } });
    groups.forEach(g => g.hidden = !g.querySelector('.sx:not([hidden])'));
    if (none) none.hidden = shown > 0;
    svg && svg.querySelectorAll('.sc-n').forEach(n => n.classList.toggle('dim', f !== 'all' && n.dataset.g !== f));
  };
  btns.forEach(b => b.addEventListener('click', () => { f = b.dataset.f; btns.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); apply();
    const cat = document.getElementById('catalogue'); if (cat && cat.getBoundingClientRect().top < -50) cat.scrollIntoView(); }));
  q && q.addEventListener('input', apply);
})();
