// PADP case: legend items light up their pin on the annotated builder; the hero assembles again each time it re-enters view.
(function(){
  const pins = document.querySelectorAll('.cp-pin');
  document.querySelectorAll('.cp-legend li').forEach(li => {
    const p = pins[+li.dataset.k]; if (!p) return;
    li.addEventListener('pointerenter', () => p.classList.add('hot'));
    li.addEventListener('pointerleave', () => p.classList.remove('hot'));
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dev = document.querySelector('.cp-dev'); if (!dev || !('IntersectionObserver' in window)) return;
  let seen = false;
  new IntersectionObserver(es => { const e = es[0];
    if (!e.isIntersecting && seen){ dev.querySelectorAll('.cp-a,.cp-f,.cp-btn').forEach(el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }); }
    if (e.isIntersecting) seen = true;
  }).observe(dev);
})();
