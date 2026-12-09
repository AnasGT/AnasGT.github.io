(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  $('#year').textContent = new Date().getFullYear();

  /* ---------- run a loop only while its element is on screen ---------- */
  function whenVisible(el, start) {
    let running = false;
    const state = { visible: false };
    new IntersectionObserver(([e]) => {
      state.visible = e.isIntersecting;
      if (state.visible && !running) { running = true; start(state).finally(() => (running = false)); }
    }, { threshold: 0.25 }).observe(el);
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, t0 = performance.now();
      const tick = (t) => { const p = Math.min((t - t0) / 1200, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick); cio.unobserve(el);
    });
  });
  $$('[data-count]').forEach((el) => cio.observe(el));

  /* ---------- hero: rotating word ---------- */
  const words = ['ship', 'scale', 'speak Darja', 'matter'];
  const tw = $('#typeWord');
  (async () => {
    if (reduce) return;
    let i = 0;
    while (true) {
      await sleep(2200);
      const w = tw.textContent;
      for (let k = w.length; k >= 0; k--) { tw.textContent = w.slice(0, k); await sleep(45); }
      i = (i + 1) % words.length;
      for (let k = 1; k <= words[i].length; k++) { tw.textContent = words[i].slice(0, k); await sleep(80); }
    }
  })();

  /* ---------- hero: typed code ---------- */
  const code = [
    ['c', '# ships to production, not just notebooks\n'],
    ['k', 'class '], ['f', 'Engineer'], ['', ':\n'],
    ['', '    name    = '], ['s', '"Anas Alasmar"'], ['', '\n'],
    ['', '    based   = '], ['s', '"Algeria"'], ['', '\n'],
    ['', '    focus   = ['], ['s', '"LLM agents"'], ['', ', '], ['s', '"Speech AI"'], ['', ', '], ['s', '"Flutter"'], ['', ']\n'],
    ['', '    langs   = ['], ['s', '"ar"'], ['', ', '], ['s', '"fr"'], ['', ', '], ['s', '"en"'], ['', ']\n\n'],
    ['', '    '], ['k', 'def '], ['f', 'ship'], ['', '(self, idea):\n'],
    ['', '        model = '], ['f', 'train'], ['', '(idea, data='], ['s', '"real"'], ['', ')\n'],
    ['', '        '], ['k', 'return '], ['f', 'product'], ['', '(model, users='], ['n', '∞'], ['', ')\n\n'],
    ['c', '# >>> Engineer().ship("Wajed")\n'],
    ['', '# '], ['n', '✓ deployed'], ['', ' → wajed.food'],
  ];
  const heroCode = $('#heroCode');
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const render = (n) => {
    let left = n, html = '';
    for (const [cls, txt] of code) {
      if (left <= 0) break;
      const part = txt.slice(0, left); left -= txt.length;
      html += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part);
    }
    heroCode.innerHTML = html + (n < total ? '<span class="cursor">▌</span>' : '');
  };
  const total = code.reduce((a, [, t]) => a + t.length, 0);
  if (reduce) render(total);
  else (async () => { await sleep(500); for (let n = 0; n <= total; n += 2) { render(n); await sleep(18); } render(total); })();

  /* ---------- background neural net ---------- */
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(90, Math.floor((W * H) / 16000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
  };
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { ctx.strokeStyle = `rgba(160,120,255,${(1 - d / 130) * .22})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 180) { ctx.strokeStyle = `rgba(76,215,246,${(1 - dm / 180) * .5})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      ctx.fillStyle = dm < 180 ? 'rgba(76,215,246,.9)' : 'rgba(208,188,255,.5)';
      ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 7); ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  if (!reduce) draw();

  /* ---------- spotlight follows pointer ---------- */
  $$('.demo, .tile').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- Orchestra demo ---------- */
  const orch = $('#orchestra .orch-demo');
  const nodes = $$('.node', orch), gate = $('.gate', orch), gateTxt = $('#gateTxt'), log = $('#orchLog');
  const runHead = $('#runHead');
  const pulses = [$('#pulse1'), $('#pulse2'), $('#pulse3')];
  const on = (i) => nodes[i].classList.add('on');
  const addLog = (cls, txt) => { log.innerHTML += `<span class="${cls}">${txt}</span>\n`; const lines = log.innerHTML.split('\n'); if (lines.length > 7) log.innerHTML = lines.slice(-7).join('\n'); };
  const travel = (pathIds, ms) => new Promise((res) => {
    const paths = pathIds.map((id) => $('#' + id));
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / ms, 1);
      paths.forEach((path, k) => {
        const pt = path.getPointAtLength(path.getTotalLength() * p);
        pulses[k].setAttribute('cx', pt.x); pulses[k].setAttribute('cy', pt.y); pulses[k].style.opacity = 1;
      });
      if (p < 1) requestAnimationFrame(step); else { pulses.forEach((c) => (c.style.opacity = 0)); res(); }
    };
    requestAnimationFrame(step);
  });
  whenVisible(orch, async (st) => {
    let veto = false;
    while (st.visible) {
      nodes.forEach((n) => n.classList.remove('on')); gate.classList.remove('ok', 'veto'); gateTxt.textContent = 'checking…'; log.innerHTML = '';
      const amt = veto ? '$95,000' : '$12,400';
      runHead.textContent = `run · "approve a ${amt} purchase"`;
      addLog('info', `▸ request: approve ${amt} purchase`); on(0); await sleep(500);
      await travel(['e1'], 600); on(1); addLog('ag', '  planner → recall 3 similar cases'); await sleep(500);
      addLog('ag', '  planner → DispatchPlan{finance, legal, procurement}'); await sleep(400);
      await travel(['e2', 'e3', 'e4'], 700); [2, 3, 4].forEach(on); addLog('', '  departments running workers in parallel…'); await sleep(900);
      await travel(['e5', 'e6', 'e7'], 700); on(5); await sleep(500);
      if (veto) { gate.classList.add('veto'); gateTxt.textContent = 'VETO · frozen'; addLog('warn', `✗ spend ceiling exceeded (${amt} > $50,000)`); await sleep(500); addLog('warn', '  run frozen → awaiting CFO clearance'); }
      else { gate.classList.add('ok'); gateTxt.textContent = 'passed'; addLog('ok', '✓ compliance + risk overseers passed'); await sleep(500); addLog('ok', '  reporter → final report + audit trail'); }
      veto = !veto; await sleep(3200);
    }
  });

  /* ---------- Wajed demo ---------- */
  const phone = $('#phone'), wStatus = $('#wStatus'), wLabel = $('#wLabel'), bell = $('#bell');
  whenVisible($('#wajed .wajed-demo'), async (st) => {
    while (st.visible) {
      phone.classList.remove('ready'); bell.classList.remove('show'); $('#ws2').classList.remove('on'); $('#ws3').classList.remove('on');
      wLabel.textContent = 'Your order'; wStatus.textContent = 'Preparing…'; await sleep(1800);
      $('#ws2').classList.add('on'); wStatus.textContent = 'Almost there'; await sleep(1800);
      $('#ws3').classList.add('on'); phone.classList.add('ready'); bell.classList.add('show');
      wLabel.textContent = 'Ready!'; wStatus.textContent = 'Come pick it up ✨'; await sleep(3600);
    }
  });

  /* ---------- Waqtach demo ---------- */
  const qNow = $('#qNow'), qAhead = $('#qAhead'), qEta = $('#qEta'), qBar = $('#qBar'), qAlert = $('#qAlert');
  whenVisible($('#waqtach .waq-demo'), async (st) => {
    while (st.visible) {
      for (let n = 14; n <= 19 && st.visible; n++) {
        const ahead = 20 - n;
        qNow.textContent = n; qAhead.textContent = ahead; qEta.textContent = ahead * 7;
        qBar.style.width = `${((n - 13) / 7) * 100}%`;
        qNow.classList.add('bump'); setTimeout(() => qNow.classList.remove('bump'), 300);
        qAlert.classList.toggle('show', ahead <= 2);
        await sleep(1500);
      }
      await sleep(2000); qAlert.classList.remove('show');
    }
  });

  /* ---------- TTS demo ---------- */
  const wave = $('#wave'), kar = $('#karaoke'), ttsTime = $('#ttsTime');
  const BARS = 48;
  for (let i = 0; i < BARS; i++) wave.appendChild(document.createElement('span'));
  const bars = $$('span', wave);
  const sentence = 'السلام عليكم خاوتي إن شاء الله تكونوا بخير وعلى خير القضية نتاعنا لنهار اليوم'.split(' ');
  kar.innerHTML = sentence.map((w) => `<span>${w}</span>`).join(' ');
  const spans = $$('span', kar);
  if (reduce) spans.forEach((s) => s.classList.add('done'));
  whenVisible($('#tts .tts-demo'), async (st) => {
    if (reduce) return;
    while (st.visible) {
      spans.forEach((s) => (s.className = ''));
      for (let w = 0; w < spans.length && st.visible; w++) {
        spans[w].className = 'cur'; if (w) spans[w - 1].className = 'done';
        ttsTime.textContent = `00:${String(Math.floor(w * 0.45)).padStart(2, '0')}`;
        const t0 = performance.now();
        while (performance.now() - t0 < 430) {
          bars.forEach((b, i) => { const c = Math.abs(i - BARS / 2) / (BARS / 2); b.style.height = `${(10 + Math.random() * 90 * (1 - c * .7))}%`; });
          await sleep(90);
        }
      }
      spans[spans.length - 1].className = 'done';
      bars.forEach((b) => (b.style.height = '8%'));
      await sleep(2200);
    }
  });

  /* ---------- Shell ---------- */
  const out = $('#shellOut'), form = $('#shellForm'), inp = $('#shellInput');
  const hist = []; let hi = 0;
  const print = (html) => { out.innerHTML += html + '\n'; out.scrollTop = out.scrollHeight; };
  const links = {
    wajed: 'https://wajed.food', github: 'https://github.com/AnasGT', linkedin: 'https://www.linkedin.com/in/anas-alasmar-a76211302',
    tts: 'https://github.com/AnasGT/text-to-speech_Algerian_Dialect', orchestra: 'https://github.com/MeD-bouzekri/AOT-backend-AI', hanini: 'https://anasgt.github.io/Hanini-website/',
  };
  const cmds = {
    help: () => `<span class="hl">available commands</span>
  whoami        who is anas
  projects      flagship work
  stack         tools I use
  open &lt;name&gt;   wajed · tts · orchestra · hanini · github · linkedin
  contact       get in touch
  hire          …you know you want to
  clear         clear the screen`,
    whoami: () => `<span class="pv">Anas Alasmar</span> — AI engineer &amp; Flutter developer, Algeria.
M1 student in AI. Builds LLM agent systems, speech models for Darja,
and products for real businesses. Speaks ar · fr · en.`,
    projects: () => `<span class="hl">orchestra</span>   multi-agent orchestrator with un-bypassable governance
<span class="hl">wajed</span>       the customer's phone becomes the restaurant pager   <span class="p">● live</span>
<span class="hl">waqtach</span>     live patient queue for Algerian clinics
<span class="hl">tts</span>         text-to-speech fine-tuned for Algerian Darja
→ try <span class="pv">open wajed</span>`,
    stack: () => `ai/ml    python · pytorch · langgraph · xtts · scikit-learn
mobile   flutter · dart · firebase
web      next.js · react · typescript · tailwind
backend  fastapi · node.js · sql · mongodb · docker`,
    contact: () => `email     <a href="mailto:anasalasmar10@gmail.com">anasalasmar10@gmail.com</a>
github    <a href="${links.github}" target="_blank" rel="noopener">github.com/AnasGT</a>
linkedin  <a href="${links.linkedin}" target="_blank" rel="noopener">in/anas-alasmar</a>`,
    hire: () => `<span class="p">✓</span> excellent decision. compiling offer…
<span class="p">✓</span> opening mail client → <a href="mailto:anasalasmar10@gmail.com?subject=Let's%20work%20together">anasalasmar10@gmail.com</a>`,
    sudo: () => `<span class="err">nice try.</span> but you can just type <span class="pv">hire</span>.`,
    ls: () => `orchestra/  wajed/  waqtach/  tts/  ml-foundations/  hum121-quiz/  hanini/`,
    clear: () => { out.innerHTML = ''; return null; },
  };
  const run = (raw) => {
    const line = raw.trim(); if (!line) return;
    hist.push(line); hi = hist.length;
    print(`<span class="p">guest@anas:~$</span> <span class="cmd">${esc(line)}</span>`);
    const [c, ...args] = line.toLowerCase().split(/\s+/);
    if (c === 'open' || c === 'cd') {
      const url = links[args[0]];
      if (url) { print(`opening <a href="${url}" target="_blank" rel="noopener">${url}</a> …`); window.open(url, '_blank', 'noopener'); }
      else print(`<span class="err">unknown target.</span> try: ${Object.keys(links).join(' · ')}`);
      return;
    }
    const f = cmds[c];
    if (!f) return print(`<span class="err">command not found: ${esc(c)}</span> — type <span class="pv">help</span>`);
    const r = f(); if (r !== null) print(r);
  };
  print(`<span class="hl">anas-os v2.0</span> — type <span class="pv">help</span> to begin.`);
  form.addEventListener('submit', (e) => { e.preventDefault(); run(inp.value); inp.value = ''; });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hi > 0) { inp.value = hist[--hi]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; }
    if (e.key === 'Tab') {
      e.preventDefault();
      const m = Object.keys(cmds).concat('open').find((k) => k.startsWith(inp.value.trim()));
      if (m && inp.value.trim()) inp.value = m + ' ';
    }
  });
  $('#shellBox').addEventListener('click', (e) => { if (e.target.tagName !== 'A') inp.focus({ preventScroll: true }); });

  /* ---------- Command palette ---------- */
  const pal = $('#palette'), pIn = $('#paletteInput'), pList = $('#paletteList');
  const items = [
    ['Orchestra — multi-agent case study', '#orchestra'], ['Wajed — restaurant pager', '#wajed'], ['Waqtach — clinic queue', '#waqtach'],
    ['Algerian Darja TTS', '#tts'], ['The lab — smaller builds', '#lab'], ['Stack', '#stack'], ['Open the shell', '#shell'], ['Contact', '#contact'],
    ['GitHub ↗', links.github], ['LinkedIn ↗', links.linkedin], ['wajed.food ↗', links.wajed], ['Email me', 'mailto:anasalasmar10@gmail.com'],
  ];
  let sel = 0, filtered = items, lastFocus = null;
  const drawList = () => {
    const q = pIn.value.toLowerCase();
    filtered = items.filter(([t]) => t.toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(filtered.length - 1, 0));
    pList.innerHTML = filtered.map(([t, h], i) => `<li role="option" aria-selected="${i === sel}" class="${i === sel ? 'sel' : ''}" data-i="${i}"><span>${t}</span><span>${h.startsWith('#') ? 'jump' : 'link'}</span></li>`).join('');
  };
  const go = (i) => {
    const it = filtered[i]; if (!it) return; closeP();
    const h = it[1];
    if (h.startsWith('#')) { $(h).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); if (h === '#shell') setTimeout(() => inp.focus({ preventScroll: true }), 600); }
    else if (h.startsWith('mailto')) location.href = h; else window.open(h, '_blank', 'noopener');
  };
  const openP = () => { lastFocus = document.activeElement; pal.hidden = false; pIn.value = ''; sel = 0; drawList(); pIn.focus(); };
  const closeP = () => { pal.hidden = true; lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); };
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openP() : closeP(); }
    else if (!pal.hidden) {
      if (e.key === 'Escape') closeP();
      if (e.key === 'ArrowDown') { sel = (sel + 1) % filtered.length; drawList(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { sel = (sel - 1 + filtered.length) % filtered.length; drawList(); e.preventDefault(); }
      if (e.key === 'Enter') { go(sel); e.preventDefault(); }
    }
  });
  pIn.addEventListener('input', () => { sel = 0; drawList(); });
  pList.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) go(+li.dataset.i); });
  pal.addEventListener('click', (e) => { if (e.target === pal) closeP(); });
  $('#openPalette').addEventListener('click', openP);

  /* ---------- nav: highlight current section ---------- */
  const navLinks = $$('.nav nav a');
  const sio = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => sio.observe(s));
})();
