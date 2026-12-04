(function () {
  var vis = document.querySelector('.an-vis');
  if (!vis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var body = document.getElementById('acBody');
  var lines = vis.querySelectorAll('.an-l'), sats = vis.querySelectorAll('.an-s'), pulses = vis.querySelectorAll('.an-p');
  var calls = [
    [0, 'POST', '/payments/charges', '201 Created', '{ "status": "paid" }'],
    [1, 'GET', '/maps/geocode?q=depot', '200 OK', '{ "lat": …, "lng": … }'],
    [3, 'POST', '/erp/invoices', '201 Created', '{ "invoice": "INV-…" }'],
    [4, 'GET', '/legacy/customers/AN-1042', '200 OK', '{ "name": "Al Noor Textiles" }'],
    [2, 'POST', '/messages/sms', '202 Accepted', '{ "queued": true }'],
    [5, 'POST', '/agent/tasks', '202 Accepted', '{ "state": "awaiting approval" }'],
    [6, 'POST', '/analytics/events', '204 No Content', ''],
    [3, 'GET', '/erp/stock?item=…', '200 OK', '{ "on_hand": … }']
  ];
  var ends = [].map.call(lines, function (l) { var m = l.getAttribute('d').match(/-?[\d.]+/g).map(Number); return m; });
  pulses.forEach(function (p) { p.style.display = 'none'; });
  var running = false, i = 0, timer = null, raf = null;
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function row(c) {
    var d = document.createElement('div'); d.className = 'ac-x';
    d.innerHTML = '<div class="ac-req"><b class="m-' + c[1].toLowerCase() + '">' + c[1] + '</b><span>' + esc(c[2]) + '</span></div><div class="ac-res"><em>' + c[3] + '</em><code>' + esc(c[4]) + '</code></div>';
    return d;
  }
  function fly(k, back, done) {
    var e = ends[k], p = pulses[k], t0 = null, dur = 650;
    p.style.display = ''; p.classList.toggle('res', back);
    function step(t) {
      if (!t0) t0 = t;
      var q = Math.min(1, (t - t0) / dur); if (back) q = 1 - q;
      p.setAttribute('cx', e[0] + (e[2] - e[0]) * q); p.setAttribute('cy', e[1] + (e[3] - e[1]) * q);
      if ((t - t0) < dur) raf = requestAnimationFrame(step); else { p.style.display = 'none'; done && done(); }
    }
    raf = requestAnimationFrame(step);
  }
  function next() {
    if (!running) return;
    var c = calls[i++ % calls.length], k = c[0];
    lines[k].classList.add('on');
    fly(k, false, function () {
      sats[k].classList.add('on');
      setTimeout(function () {
        fly(k, true, function () {
          lines[k].classList.remove('on'); sats[k].classList.remove('on');
          body.insertBefore(row(c), body.firstChild);
          while (body.children.length > 3) body.removeChild(body.lastChild);
          timer = setTimeout(next, 600);
        });
      }, 250);
    });
  }
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting && !running) { running = true; next(); }
      else if (!e.isIntersecting && running) { running = false; clearTimeout(timer); cancelAnimationFrame(raf);
        lines.forEach(function (l) { l.classList.remove('on'); }); sats.forEach(function (s) { s.classList.remove('on'); }); pulses.forEach(function (p) { p.style.display = 'none'; }); }
    });
  }).observe(vis);
})();
