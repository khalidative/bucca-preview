(function () {
  var hero = document.querySelector('.sh-hero');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { hero.classList.toggle('play', e.isIntersecting); });
  }).observe(hero);
})();
