// Loading screen: the halo fills as the page really loads, but never faster than the eye can follow, so it always reads as a
// count from 0 to 100 with its stages. Inner pages hide it themselves; the homepage drives it through window.__load(value, text).
(function(){
  const L = document.getElementById('loader'); if (!L) return;
  const pct = document.getElementById('ldPct'), txt = document.getElementById('ltx'), t0 = performance.now(), REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MIN = REDUCE ? 0 : 1500;   // the count from 0 to 100 takes at least this long
  const STAGES = [[0, 'Connecting'], [.22, 'Loading styles'], [.45, 'Setting type'], [.68, 'Drawing the scene'], [.9, 'Almost there']];
  let p = 0, target = .08, label = null, shown = -1, last = performance.now();
  window.__load = (v, t) => { target = Math.max(target, v); if (t && t !== 'Ready') label = t; };
  function tick(){
    if (!L.isConnected) return;
    const cap = MIN ? Math.min(1, (performance.now() - t0) / MIN) : 1, capE = 1 - Math.pow(1 - cap, 2.2);   // time cap, easing out
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;   // time-based, so slow frames never stall it
    const goal = Math.min(target, capE); p += (goal - p) * (1 - Math.exp(-dt * 9)); if (goal - p < .002) p = goal;
    const pv = p.toFixed(3); if (pv !== L._pv){ L._pv = pv; L.style.setProperty('--p', pv); }
    const n = Math.round(p * 100); if (n !== shown){ shown = n; if (pct) pct.textContent = n;
      if (txt){ let s = STAGES[0][1]; for (const [k, v] of STAGES) if (p >= k) s = v; txt.textContent = p >= .999 ? 'Ready' : (label && p > .3 ? label : s); } }
    if (!L.classList.contains('out')) requestAnimationFrame(tick);
  }
  tick();
  if (L.dataset.auto !== '1') return;
  let done = false;
  const finish = () => { if (done) return; done = true; window.__load(1);
    (function wait(){ if (p < .999) return requestAnimationFrame(wait);
      hide(REDUCE ? 0 : 280); })();
    setTimeout(() => hide(0), MIN + 1500); };   // hard fallback
  let hidden = false;
  const hide = ms => setTimeout(() => { if (hidden) return; hidden = true; L.classList.add('out'); dispatchEvent(new Event('loader:done')); setTimeout(() => L.remove(), 950); }, ms);
  addEventListener('DOMContentLoaded', () => window.__load(.4));
  document.fonts && document.fonts.ready.then(() => window.__load(.7));
  if (document.readyState === 'complete') finish(); else addEventListener('load', finish);
  setTimeout(finish, 6000);   // never hold the page hostage to a slow third-party file
})();
