// Company group: mark animated visuals (.co-anim) as on/off screen so CSS animations only run while visible.
(function(){
  const els = document.querySelectorAll('.co-anim'); if (!els.length) return;
  if (!('IntersectionObserver' in window)){ els.forEach(e => e.classList.add('on')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '60px' });
  els.forEach(e => io.observe(e));
})();
