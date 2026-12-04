/* industries.html: turns the full list of industries into an explorer (index + one detail panel). Without JS every industry is listed. */
(function(){
  const ix = document.getElementById('ix'); if (!ix) return;
  const arts = [...ix.querySelectorAll('.ix-art')], idx = [...ix.querySelectorAll('.ix-idx a')];
  const ids = arts.map(a => a.id);
  const pick = id => { if (!ids.includes(id)) return false; arts.forEach(a => a.classList.toggle('on', a.id === id)); idx.forEach(a => { const o = a.dataset.i === id; a.classList.toggle('on', o); o ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); return true; };
  ix.classList.add('js');
  pick(ids.includes(location.hash.slice(1)) ? location.hash.slice(1) : ids[0]);
  // capture phase, so the right panel is visible before site.js scrolls to it
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1); if (pick(id) && history.replaceState) history.replaceState(null, '', '#' + id); }, true);
  addEventListener('hashchange', () => pick(location.hash.slice(1)));
})();
