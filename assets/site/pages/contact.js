// Contact: build a project brief from the chips and note, and keep the mailto link in step. Nothing is sent from the page.
(function(){
  const MAIL = 'support@bucca.tech', $ = id => document.getElementById(id);
  const go = $('xcGo'), subj = $('xcSubj'), body = $('xcBody'), msg = $('xcMsg'), count = $('xcCount');
  const picked = g => [...document.querySelectorAll(`.chip[data-g="${g}"][aria-pressed="true"]`)].map(b => b.textContent);
  function update(){
    const need = picked('need'), stage = picked('stage')[0], when = picked('when')[0], note = msg.value.trim();
    const s = 'Project enquiry' + (need.length ? ': ' + need.slice(0, 2).join(' + ') + (need.length > 2 ? ' + more' : '') : '');
    const lines = ['Hello Bucca Tech,', ''];
    if (need.length) lines.push('We need: ' + need.join(', ') + '.');
    if (stage) lines.push('Where we are: ' + stage + '.');
    if (when) lines.push('Timing: ' + when + '.');
    if (note) lines.push('', note);
    lines.push('', 'Thanks,', '');
    subj.textContent = s; body.textContent = lines.join('\n');
    go.href = `mailto:${MAIL}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(lines.join('\n'))}`;
    const n = [need.length, stage, when, note].filter(Boolean).length; count.textContent = `${n} of 4 answered`;
  }
  document.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    if (b.dataset.multi !== '1') document.querySelectorAll(`.chip[data-g="${b.dataset.g}"]`).forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', on); update();
  }));
  // ?need=<chip label> preselects a need (links from the homepage and service pages)
  const pre = new URLSearchParams(location.search).get('need');
  if (pre) document.querySelectorAll('.chip[data-g="need"]').forEach(b => { if (b.textContent.trim().toLowerCase() === pre.toLowerCase()) b.setAttribute('aria-pressed', 'true'); });
  msg.addEventListener('input', update); update();

  // Hyderabad clock and support-hours week
  const tEl = $('xcTime'), st = $('xcState'), days = document.querySelectorAll('.xc-week i');
  const tick = () => {
    const ist = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000), d = ist.getDay(), h = ist.getHours() + ist.getMinutes() / 60;
    tEl.textContent = ist.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    days.forEach((x, i) => x.classList.toggle('now', i === d));
    const open = d > 0 && h >= 9 && h < 18;
    st.textContent = open ? 'We are in support hours right now (Monday to Saturday, 9:00 to 18:00 IST).' : 'Outside support hours right now. Briefs sent now are read first thing next working day.';
  };
  tick(); setInterval(tick, 30000);
})();
