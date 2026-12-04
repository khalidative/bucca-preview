// AI hub: flow diagram (paused off-screen and in reduced motion) and the "anatomy of an agent" tabs.
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ah-diag svg').forEach(svg => {
    if (reduce){ svg.pauseAnimations(); svg.setCurrentTime(1.1); return; }
    new IntersectionObserver(es => es[0].isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations()).observe(svg);
  });

  const list = document.querySelector('.ah-tl'); if (!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const select = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(b));
    b.addEventListener('keydown', e => { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); });
  });
})();
