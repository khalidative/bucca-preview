(function () {
  var ba = document.querySelector('.mn-ba');
  if (!ba) return;
  var range = ba.querySelector('.mn-range');
  var touched = false;
  function set(v) { ba.style.setProperty('--x', v + '%'); range.value = v; }
  range.addEventListener('input', function () { touched = true; set(+range.value); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // one gentle sweep the first time the comparison comes into view
  var done = false;
  new IntersectionObserver(function (es, o) {
    es.forEach(function (e) {
      if (!e.isIntersecting || done) return;
      done = true; o.disconnect();
      var t0 = null, from = 90, to = 44, dur = 1800;
      set(from);
      function step(t) {
        if (touched) return;
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 3);
        set(Math.round((from + (to - from) * k) * 10) / 10);
        if (p < 1) requestAnimationFrame(step);
      }
      setTimeout(function () { requestAnimationFrame(step); }, 500);
    });
  }, { threshold: .4 }).observe(ba);
})();
