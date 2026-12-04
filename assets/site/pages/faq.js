// FAQ: live search across questions and answers, with highlighting; topic nav follows the reader.
(function(){
  const q = document.getElementById('xfQ'), items = [...document.querySelectorAll('.xf-list details')], groups = [...document.querySelectorAll('.xf-g')], empty = document.querySelector('.xf-empty');
  items.forEach(d => { d._s = d.querySelector('summary').innerHTML; d._a = d.querySelector('p').innerHTML; });
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const mark = (html, re) => html.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, txt) => tag || txt.replace(re, '<mark>$&</mark>'));
  function run(){
    const v = q.value.trim(), re = v ? new RegExp(esc(v), 'gi') : null; let shown = 0;
    items.forEach(d => {
      const hit = !re || re.test(d.textContent); re && (re.lastIndex = 0);
      d.hidden = !hit; if (hit) shown++;
      d.querySelector('summary').innerHTML = re && hit ? mark(d._s, re) : d._s;
      d.querySelector('p').innerHTML = re && hit ? mark(d._a, re) : d._a;
      if (re && hit && v.length > 2) d.open = true; else if (!v) d.open = false;
      d.classList.add('in');
    });
    groups.forEach(g => g.hidden = ![...g.querySelectorAll('details')].some(d => !d.hidden));
    empty.hidden = shown > 0;
  }
  q.addEventListener('input', run);
  document.querySelectorAll('.xf-quick button').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; run(); q.focus(); }));
  const nav = [...document.querySelectorAll('.xf-nav a[href^="#"]')];
  const spy = () => { let k = 0; groups.forEach((g, i) => { if (!g.hidden && g.getBoundingClientRect().top < innerHeight * .4) k = i; }); nav.forEach((a, i) => a.classList.toggle('on', i === k)); };
  addEventListener('scroll', spy, { passive: true }); spy();
})();
