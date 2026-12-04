// About: the Bucca mark drawn from the names of our business systems, and the six-element orbit.
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- mark made of system names
  const cv = document.querySelector('.ab-mark canvas');
  if (cv){
    const names = JSON.parse(cv.dataset.names || '[]').map(s => s.toUpperCase());
    const x = cv.getContext('2d'), off = document.createElement('canvas'), o = off.getContext('2d');
    let W = 0, PR = 1, mark = null, on = true, rows = [], mouse = { x: -1e4, y: -1e4 };
    const LH = 10.5, FS = 8.2;
    function size(){
      W = cv.clientWidth; PR = Math.min(devicePixelRatio || 1, 2);
      cv.width = off.width = W * PR; cv.height = off.height = W * PR;
      rows = []; const n = Math.ceil(W / LH) + 1; let k = 0;
      for (let r = 0; r < n; r++){ k = (r * 7 + (r * r) % 5) % names.length; let s = ''; while (s.length < 320){ s += names[k++ % names.length] + ' · '; } rows.push(s.slice((r * 13) % 17)); }
      draw(0);
    }
    function textRows(g, t, alpha, bright){
      g.font = `500 ${FS}px "JetBrains Mono", monospace`; g.textBaseline = 'top';
      for (let r = 0; r < rows.length; r++){
        const dir = r % 2 ? 1 : -1, shift = ((t * 14 * dir) % 400 + 400) % 400;
        const y = r * LH, sh0 = (r * 37) % 90;
        if (bright){
          const g2 = g.createLinearGradient(0, 0, W, W);
          g2.addColorStop(0, 'rgba(227,244,255,1)'); g2.addColorStop(.5, 'rgba(92,200,255,1)'); g2.addColorStop(1, 'rgba(0,129,255,1)');
          g.fillStyle = g2;
        } else g.fillStyle = `rgba(92,200,255,${alpha})`;
        g.fillText(rows[r], -shift - sh0, y);
      }
    }
    function draw(t){
      x.setTransform(PR, 0, 0, PR, 0, 0); x.clearRect(0, 0, W, W);
      textRows(x, t, .05, false);
      if (!mark) return;
      o.setTransform(PR, 0, 0, PR, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, W);
      textRows(o, t, 1, true);
      // a soft light sweeping across the mark
      const sx = reduce ? W * .5 : ((t * .18) % 1.6 - .3) * W;
      o.globalCompositeOperation = 'destination-in';
      const p = W * .04; o.drawImage(mark, p, p, W - 2 * p, W - 2 * p);
      x.globalAlpha = .07; x.drawImage(mark, p, p, W - 2 * p, W - 2 * p); x.globalAlpha = 1; x.drawImage(off, 0, 0, W, W);
      x.globalCompositeOperation = 'lighter';
      const gl = x.createRadialGradient(sx, W * .45, 0, sx, W * .45, W * .45);
      gl.addColorStop(0, 'rgba(92,200,255,.10)'); gl.addColorStop(1, 'rgba(92,200,255,0)');
      x.fillStyle = gl; x.fillRect(0, 0, W, W);
      if (mouse.x > -1e3){ const gm = x.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 120); gm.addColorStop(0, 'rgba(191,230,255,.14)'); gm.addColorStop(1, 'rgba(191,230,255,0)'); x.fillStyle = gm; x.fillRect(0, 0, W, W); }
      x.globalCompositeOperation = 'source-over';
    }
    const im = new Image(); im.onload = () => { mark = im; draw(0); }; im.src = 'assets/img/mark.svg';
    size(); addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 150); });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => draw(0));
    cv.parentElement.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; if (reduce) draw(0); });
    cv.parentElement.addEventListener('pointerleave', () => { mouse.x = -1e4; if (reduce) draw(0); });
    if (!reduce){
      new IntersectionObserver(es => on = es[0].isIntersecting).observe(cv);
      const t0 = performance.now();
      (function f(now){ requestAnimationFrame(f); if (on && mark) draw((now - t0) / 1000); })(t0);
    }
  }

  // ---- six elements: orbit nodes and the list highlight each other
  const nodes = [...document.querySelectorAll('.ab-node')], items = [...document.querySelectorAll('.ab-six-list li')];
  const pick = k => { nodes.forEach(n => { const s = n.dataset.k === String(k); n.classList.toggle('on', s); n.setAttribute('aria-pressed', s); }); items.forEach(i => i.classList.toggle('on', i.dataset.k === String(k))); };
  nodes.forEach(n => { n.addEventListener('click', () => pick(n.dataset.k)); n.addEventListener('pointerenter', () => pick(n.dataset.k)); });
  items.forEach(i => i.addEventListener('pointerenter', () => pick(i.dataset.k)));
  if (nodes.length) pick(0);
})();
