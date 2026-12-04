// Hospital management: a patient moves through the five stations; department hub explorer.
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const jr = document.querySelector('.p-hosp .hp-jr');
  if (jr){
    const sts = [...jr.querySelectorAll('.hp-st')], rail = jr.querySelector('.hp-rail');
    const set = k => { // k = active station; k === n means finished
      sts.forEach((s, i) => { s.classList.toggle('done', i < k || k === sts.length); s.classList.toggle('on', i === k); });
      jr.classList.toggle('fin', k === sts.length);
      rail && rail.style.setProperty('--p', Math.min(1, k / (sts.length - 1)).toFixed(3));
    };
    if (reduce) set(sts.length);
    else {
      let k = 0, vis = false, t = null;
      new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !t) tick(); }, { threshold: .2 }).observe(jr);
      function tick(){ t = null; if (!vis) return; set(k); const w = k === sts.length ? 3200 : 1500; k = (k + 1) % (sts.length + 1); t = setTimeout(tick, w); }
      set(0);
    }
  }

  // department hub
  const nodes = [...document.querySelectorAll('.p-hosp .hp-node')], infos = [...document.querySelectorAll('.p-hosp .hp-info')], lines = [...document.querySelectorAll('.p-hosp .hp-lines line')];
  const pick = i => { nodes.forEach((n, j) => { n.classList.toggle('on', i === j); n.setAttribute('aria-pressed', i === j); });
    infos.forEach((n, j) => n.classList.toggle('on', i === j)); lines.forEach((n, j) => n.classList.toggle('on', i === j)); };
  nodes.forEach((n, i) => n.addEventListener('click', () => pick(i)));
  if (nodes.length) pick(0);
})();
