(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = document.querySelector('.cs-stage');
  if (stage && !reduce) {
    stage.classList.add('arm');
    new IntersectionObserver(function (es, o) {
      es.forEach(function (e) {
        if (e.isIntersecting) { stage.classList.add('go'); }
        stage.style.animationPlayState = e.isIntersecting ? 'running' : 'paused';
      });
    }).observe(stage);
  }
  var view = document.querySelector('.cs-view');
  var steps = document.querySelectorAll('.cs-step');
  if (view && steps.length) {
    view.setAttribute('data-on', 'web');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) view.setAttribute('data-on', e.target.getAttribute('data-v')); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  }
})();
