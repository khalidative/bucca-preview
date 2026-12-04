// Voice agents hero: an illustrative live call. Waveform follows whoever is speaking, the transcript types out,
// and the structured outcome fills in as the agent works. Three sample calls; reduced motion shows the finished call.
(function(){
  const root = document.getElementById('vcCall'); if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.getElementById('vcWave'), cx = cv.getContext('2d'), tr = document.getElementById('vcTr'), out = document.getElementById('vcOut'),
    outF = document.getElementById('vcOutF'), outT = document.getElementById('vcOutT'), outS = document.getElementById('vcOutS'),
    tm = document.getElementById('vcTime'), who = document.getElementById('vcWho'), dir = document.getElementById('vcDir');
  // [kind, speaker, text, gloss, fields revealed after this line]
  const CALLS = [
    { dir: 'Inbound call', who: 'Hospital front desk · English', title: 'Appointment', done: 'booked ✓',
      fields: [['Department', 'Cardiology'], ['Doctor', 'Dr. Rao'], ['Slot', 'Thu 10:30'], ['Patient', 'Meera Iyer'], ['Language', 'English'], ['Follow-up', 'SMS sent']],
      lines: [['caller', 'Caller', 'Hi, can I see a cardiologist this week?', '', [0, 4]], ['agent', 'Agent', 'Of course. May I have the patient’s name?', '', []],
        ['caller', 'Caller', 'Meera Iyer.', '', [3]], ['tool', '', 'hospital.find_slots(cardiology) → 2 free', '', []],
        ['agent', 'Agent', 'Dr. Rao is free Thursday at 10:30. Shall I book it?', '', [1, 2]], ['caller', 'Caller', 'Yes please.', '', []],
        ['tool', '', 'hospital.book(Dr. Rao, Thu 10:30) → confirmed ✓', '', []], ['agent', 'Agent', 'Done. You’ll get an SMS with the details now.', '', [5]]] },
    { dir: 'Inbound call', who: 'School admissions · Tamil', title: 'Admission enquiry', done: 'visit booked ✓',
      fields: [['Enquiry', 'Admission'], ['Class', 'Grade 1'], ['Visit', 'Sat 11:00'], ['Parent', 'Mr. Kumar'], ['Language', 'Tamil'], ['Follow-up', 'Fees sheet sent']],
      lines: [['caller', 'Parent', 'When do admissions for grade one open?', 'Spoken in Tamil', [0, 1, 4]], ['agent', 'Agent', 'They are open now. Would you like to visit the school first?', 'Replied in Tamil', []],
        ['caller', 'Parent', 'Yes, on a Saturday if possible.', 'Spoken in Tamil', []], ['tool', '', 'school.visits.free(Sat) → 11:00, 12:30', '', []],
        ['agent', 'Agent', 'Saturday at 11:00 is free. May I have your name?', 'Replied in Tamil', []], ['caller', 'Parent', 'Kumar.', '', [3]],
        ['tool', '', 'school.visits.book(Kumar, Sat 11:00) → confirmed ✓', '', [2]], ['agent', 'Agent', 'Booked. I’ve also sent you the fee details.', 'Replied in Tamil', [5]]] },
    { dir: 'Outbound call', who: 'Real-estate outreach · English', title: 'Lead', done: 'qualified ✓',
      fields: [['Interest', '2-bed apartment'], ['Budget', 'Captured'], ['Timeline', 'This quarter'], ['Viewing', 'Sun 16:00'], ['Language', 'English'], ['Next', 'Sales team']],
      lines: [['agent', 'Agent', 'Hello, you asked about our two-bedroom apartments. Is now a good time?', '', [0, 4]], ['caller', 'Lead', 'Yes, what do you have in my budget?', '', []],
        ['agent', 'Agent', 'I can check. What range are you looking at, and when would you move?', '', []], ['caller', 'Lead', 'Within my budget, sometime this quarter.', '', [1, 2]],
        ['tool', '', 'crm.listings.match(2-bed, budget) → 3 matches', '', []], ['agent', 'Agent', 'Three fit. Could you view them on Sunday at four?', '', []],
        ['caller', 'Lead', 'Sunday works.', '', [3]], ['tool', '', 'crm.viewing.book(Sun 16:00) → handed to sales ✓', '', [5]]] },
  ];
  let ci = 0, step = 0, typing = null, ch = 0, nextAt = 0, speak = '', lv = .06, t0 = performance.now(), vis = true, raf = 0;
  const tabs = [...root.querySelectorAll('.vc-sc button')];

  function setup(i){
    ci = i; step = 0; typing = null; nextAt = performance.now() + 500; t0 = performance.now(); const C = CALLS[i];
    tr.innerHTML = ''; out.classList.remove('done'); outS.textContent = 'in progress'; outT.textContent = C.title; who.textContent = C.who; dir.textContent = C.dir;
    outF.innerHTML = C.fields.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
    tabs.forEach((b, k) => b.setAttribute('aria-selected', k === i));
  }
  function addMsg(L, full){
    const m = document.createElement('div'); m.className = 'vc-m ' + L[0];
    m.innerHTML = (L[1] ? `<small>${L[1]}</small>` : '') + '<span></span>' + (L[3] ? `<em>${L[3]}</em>` : '');
    tr.appendChild(m); while (tr.children.length > 7) tr.removeChild(tr.firstChild);
    const sp = m.querySelector('span'); if (full) sp.textContent = L[2]; return sp;
  }
  function reveal(L){ L[4].forEach(k => outF.children[k] && outF.children[k].classList.add('on')); }
  function finish(){ out.classList.add('done'); outS.textContent = CALLS[ci].done; }
  function showAll(i){ setup(i); CALLS[i].lines.forEach(L => { addMsg(L, true); reveal(L); }); [...outF.children].forEach(d => d.classList.add('on')); finish(); tm.textContent = '00:48'; }

  function size(){ const r = cv.getBoundingClientRect(), pr = Math.min(devicePixelRatio, 2); cv.width = r.width * pr; cv.height = r.height * pr; cx.setTransform(pr, 0, 0, pr, 0, 0); }
  function wave(t){
    const w = cv.clientWidth, h = cv.clientHeight; cx.clearRect(0, 0, w, h);
    const target = speak === 'caller' ? .55 : speak === 'agent' ? .8 : .06; lv += (target - lv) * .08;
    const n = Math.floor(w / 6), mid = h / 2;
    for (let i = 0; i < n; i++){
      const x = i * 6 + 3, e = Math.sin(i / n * Math.PI);
      const a = (Math.abs(Math.sin(i * .37 + t * 7.3) * Math.cos(i * .11 - t * 3.1)) * .85 + .15) * e * lv;
      const bh = Math.max(2, a * (h - 16));
      cx.fillStyle = speak === 'agent' ? `rgba(92,200,255,${.35 + a * .65})` : `rgba(191,230,255,${.3 + a * .6})`;
      cx.fillRect(x - 1.5, mid - bh / 2, 3, bh);
    }
  }
  function tick(now){
    raf = requestAnimationFrame(tick); const pl = tick.l; tick.l = now; if (!vis) return;
    const C = CALLS[ci], el = (now - t0) / 1000;
    tm.textContent = '00:' + String(Math.min(59, Math.floor(el))).padStart(2, '0');
    if (typing){
      ch += (typing.L[0] === 'tool' ? 110 : 42) * Math.min(.1, (now - (pl || now)) / 1000); typing.sp.textContent = typing.L[2].slice(0, Math.floor(ch));
      if (ch >= typing.L[2].length){ reveal(typing.L); typing = null; speak = ''; nextAt = now + 650; }
    } else if (now > nextAt){
      if (step >= C.lines.length){ finish(); if (now > nextAt + 3800) setup((ci + 1) % CALLS.length); }
      else { const L = C.lines[step++]; ch = 0; typing = { L, sp: addMsg(L, false) }; speak = L[0] === 'tool' ? '' : L[0]; }
    }
    wave(el);
  }
  tabs.forEach((b, i) => b.addEventListener('click', () => reduce ? (showAll(i), wave(1.3)) : setup(i)));
  size(); addEventListener('resize', () => { size(); if (reduce) wave(1.3); });
  if (reduce){ showAll(0); speak = 'agent'; lv = .8; wave(1.3); return; }
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(root);
  setup(0); raf = requestAnimationFrame(tick);
})();
