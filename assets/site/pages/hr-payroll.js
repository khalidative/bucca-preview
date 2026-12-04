// HR & payroll: the payroll run console steps through attendance, leave, gross, deductions and payslips; role tabs; module scroller.
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // payroll run
  const run = document.querySelector('.p-hr .hr-run');
  if (run){
    const steps = [...run.querySelectorAll('.hr-step')], cells = [...run.querySelectorAll('td.c')], st = run.querySelector('.hr-status span');
    const msg = ['Reading attendance register…', 'Applying approved leave…', 'Calculating gross pay…', 'Applying deductions…', 'Generating payslips…', 'Run complete · payslips ready for approval'];
    const set = k => {
      run.dataset.stage = k;
      steps.forEach((s, i) => { s.classList.toggle('done', i < k); s.classList.toggle('on', i === k); });
      cells.forEach(c => { const s = +c.dataset.s; c.classList.toggle('show', s < k || (s === k && k < 5)); c.classList.toggle('hot', s === k); });
      if (st) st.textContent = msg[k];
    };
    if (reduce) set(5);
    else {
      let k = 0, vis = false, t = null;
      new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !t) tick(); }, { threshold: .2 }).observe(run);
      function tick(){ t = null; if (!vis) return; set(k); const wait = k === 5 ? 3600 : 1300; k = (k + 1) % 6; t = setTimeout(tick, wait); }
      set(0);
    }
  }

  // role tabs
  const tabs = [...document.querySelectorAll('.p-hr .hr-tab')];
  const pick = i => tabs.forEach((t, j) => { const on = i === j, p = document.getElementById(t.getAttribute('aria-controls'));
    t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (p){ p.hidden = !on; p.classList.toggle('on', on); } });
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d){ const n = (i + d + tabs.length) % tabs.length; pick(n); tabs[n].focus(); } }); });

  // module scroller arrows
  const tr = document.querySelector('.p-hr .hr-track');
  if (tr){
    const by = d => { const c = tr.querySelector('.hr-card'); tr.scrollBy({ left: d * ((c ? c.offsetWidth : 360) + 16), behavior: reduce ? 'auto' : 'smooth' }); };
    const p = document.querySelector('.p-hr .hr-prev'), n = document.querySelector('.p-hr .hr-next');
    p && p.addEventListener('click', () => by(-1)); n && n.addEventListener('click', () => by(1));
  }
})();
