/* ux-design.html: the hero cycles wireframe -> prototype -> interface; buttons pick a stage. Reduced motion rests on the finished interface. */
(function(){
  const fan = document.getElementById('uxFan'); if (!fan) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fr = fan.querySelectorAll('.ux-fr'), bt = fan.querySelectorAll('.ux-steps button');
  let cur = 2, timer = null, vis = true;
  const show = s => { cur = s; fr.forEach(f => f.classList.toggle('on', +f.dataset.s === s)); bt.forEach(b => { const o = +b.dataset.s === s; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); };
  show(reduce ? 2 : 0);
  bt.forEach(b => b.addEventListener('click', () => { clearInterval(timer); timer = null; show(+b.dataset.s); }));
  if (reduce) return;
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(fan);
  timer = setInterval(() => { if (vis) show((cur + 1) % 3); }, 2600);
})();
