// Agentic workflows hero: an illustrative agent run. Goal -> plan -> tool calls -> record fields -> human approval -> update.
// Reduced motion shows the finished run.
(function(){
  const con = document.getElementById('fwCon'); if (!con) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const log = document.getElementById('fwLog'), plan = [...document.querySelectorAll('#fwPlan li')], rec = [...document.querySelectorAll('#fwRec > div')],
    appr = document.getElementById('fwAppr'), apprT = document.getElementById('fwApprT'), st = document.getElementById('fwState');
  // [cls, symbol, html, plan step active, record fields to fill, special]
  const EV = [
    ['', '→', 'Supplier contract received, 14 pages', 0],
    ['call', '◇', '<em>documents.read</em>("supplier-contract.pdf")', 0],
    ['res', '↳', '14 pages · 3 parties · 2 schedules', 0],
    ['call', '◇', '<em>extract_terms</em>(contract)', 1],
    ['res', '↳', 'payment terms, start date, renewal, liabilities', 1, [1, 2]],
    ['flag', '!', 'Flagged: auto-renewal, 90-day notice', 1, [3], 'flag'],
    ['call', '◇', '<em>erp.vendors.search</em>("Northwind")', 2],
    ['res', '↳', 'no match · new vendor', 2, [0]],
    ['call', '◇', '<em>erp.vendors.draft</em>({ … })', 3, [4]],
    ['res', '↳', 'draft saved · nothing committed', 3],
    ['call', '◇', '<em>approvals.request</em>(finance)', 4, [], 'wait'],
    ['', '⏸', 'Waiting for human approval', 4],
    ['ok', '✓', 'Approved by finance', 5, [], 'ok'],
    ['call', '◇', '<em>erp.vendors.commit</em>(draft)', 5],
    ['ok', '✓', 'Vendor record created in ERP', 6, [5], 'done'],
  ];
  let i = 0, timer = 0, vis = true, sec = 0;
  function reset(){ i = 0; sec = 0; log.innerHTML = ''; plan.forEach(p => p.className = ''); rec.forEach(r => r.className = '');
    appr.className = 'fw-appr'; apprT.textContent = 'Not requested yet'; st.textContent = 'running'; st.className = ''; }
  function apply(e){
    const [cls, sym, html, ps, fields, sp] = e; sec += cls === 'res' ? 1 : 2;
    const d = document.createElement('div'); d.className = 'fw-ln ' + cls;
    d.innerHTML = `<time>00:${String(sec).padStart(2, '0')}</time><b>${sym}</b><span>${html}</span>`; log.appendChild(d);
    while (log.children.length > 13) log.removeChild(log.firstChild);
    plan.forEach((p, k) => p.className = k < ps ? 'done' : k === ps ? 'on' + (sp === 'wait' || (ps === 4 && sp !== 'ok') ? ' wait' : '') : '');
    (fields || []).forEach(f => rec[f] && rec[f].classList.add('on'));
    if (sp === 'flag') rec[3].classList.add('flag');
    if (sp === 'wait'){ appr.className = 'fw-appr wait'; apprT.textContent = 'Waiting: finance to approve the vendor draft'; st.textContent = 'paused for approval'; }
    if (sp === 'ok'){ appr.className = 'fw-appr ok'; apprT.textContent = 'Approved by finance · reasoning and source pages attached'; st.textContent = 'running'; }
    if (sp === 'done'){ plan.forEach(p => p.className = 'done'); rec[5].classList.add('ok'); st.textContent = 'complete ✓'; st.className = 'ok'; }
  }
  function step(){
    clearTimeout(timer); if (!vis) return;
    if (i >= EV.length){ timer = setTimeout(() => { reset(); step(); }, 5000); return; }
    const e = EV[i++]; apply(e);
    timer = setTimeout(step, e[5] === 'wait' ? 1400 : e[1] === '⏸' ? 2400 : e[0] === 'res' ? 700 : 1050);
  }
  reset();
  if (reduce){ EV.forEach(apply); return; }
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !vis){ vis = true; step(); } else if (!v){ vis = false; clearTimeout(timer); } }).observe(con);
  timer = setTimeout(step, 700);
})();
