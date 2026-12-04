// Legal documents: highlight the section being read in the contents; on the support policy, mark "now" on the support-hours week.
(function(){
  const links = [...document.querySelectorAll('.xd-toc a')], secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .35) k = i; }); links.forEach((a, i) => a.classList.toggle('on', i === k)); };
  addEventListener('scroll', spy, { passive: true }); spy();

  const week = document.querySelector('.xs-week'); if (!week) return;
  const tick = () => {
    const ist = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000), d = ist.getDay(), h = ist.getHours() + ist.getMinutes() / 60;
    const days = week.querySelectorAll('i'); days.forEach(x => x.classList.remove('now')); week.querySelectorAll('em.now').forEach(x => x.classList.remove('now'));
    const open = d > 0 && h >= 9 && h < 18, out = document.getElementById('xsNow');
    if (open){ days[d].classList.add('now'); const ems = days[d].querySelectorAll('em'); ems[Math.min(8, Math.floor(h - 9))].classList.add('now'); }
    const t = ist.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    if (out) out.textContent = open ? `● Open now · ${t} IST` : `Closed now · ${t} IST · opens ${d === 6 && h >= 18 ? 'Monday' : d === 0 ? 'Monday' : h >= 18 ? 'tomorrow' : 'today'} at 09:00`;
  };
  tick(); setInterval(tick, 30000);
})();
