(function () {
  // Everything lives in this function scope. The old file declared top-level const/let
  // (canvas, ctx, gap, ...) which stay global after the <script> tag is removed, so the second
  // visit to this page threw "Identifier 'canvas' has already been declared" and NOTHING worked.
  var alive = true;
  var abort = new AbortController();
  var SIG = { signal: abort.signal };
  // usePageScript() runs these when the page unmounts: stops animation loops and removes
  // the window/document listeners so nothing is duplicated on the next visit.
  (window.__pageCleanups = window.__pageCleanups || []).push(function () { alive = false; abort.abort(); });

    // ---- apple-slider-controls: case-study slider (prev / next + progress dots) ----
    // Runs immediately: React injects this script after the page has already loaded,
    // so a DOMContentLoaded listener (the old code) never fired and the buttons were dead.
    (function () {
      const slider = document.getElementById('slider');
      const prevBtn = document.getElementById('casesPrevBtn');
      const nextBtn = document.getElementById('casesNextBtn');
      const caseCards = slider ? Array.from(slider.querySelectorAll('.case-card')) : [];
      const dots = Array.from(document.querySelectorAll('.slider-progress .dot'));
      if (!slider || !prevBtn || !nextBtn || caseCards.length === 0) return;

      function maxScroll() { return Math.max(0, slider.scrollWidth - slider.clientWidth); }
      // distance between the left edge of two neighbouring cards (card width + CSS gap)
      function step() {
        return caseCards.length > 1
          ? caseCards[1].offsetLeft - caseCards[0].offsetLeft
          : caseCards[0].offsetWidth;
      }
      function currentIndex() {
        const max = maxScroll();
        if (max <= 1 || slider.scrollLeft <= 1) return 0;
        if (slider.scrollLeft >= max - 1) return caseCards.length - 1;
        return Math.min(caseCards.length - 1, Math.round(slider.scrollLeft / step()));
      }
      // keeps the dots and the prev/next enabled state in step with the real scroll position
      function sync() {
        const idx = currentIndex();
        dots.forEach((d, i) => d.classList.toggle('active', i === idx));
        prevBtn.disabled = slider.scrollLeft <= 1;
        nextBtn.disabled = slider.scrollLeft >= maxScroll() - 1;
      }
      function moveTo(left) {
        slider.scrollTo({ left: Math.max(0, Math.min(maxScroll(), left)), behavior: 'smooth' });
      }
      nextBtn.addEventListener('click', () => {
        const st = step();
        moveTo((Math.floor(slider.scrollLeft / st + 0.02) + 1) * st);
      });
      prevBtn.addEventListener('click', () => {
        const st = step();
        moveTo((Math.ceil(slider.scrollLeft / st - 0.02) - 1) * st);
      });
      slider.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync, SIG);
      sync();
    })();

    // animated perspective grid, standing in for the "background video"
    const canvas = document.getElementById('gridCanvas');
    const ctx = canvas.getContext('2d');
    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize, SIG);

    let t = 0;
    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const horizon = h * 0.58;
      const vpX = w * 0.5;

      ctx.strokeStyle = 'rgba(35,109,180,0.55)';
      ctx.lineWidth = 1;

      // horizontal lines moving toward viewer
      const rows = 10;
      for (let i = 0; i < rows; i++) {
        const progress = ((i + t) % rows) / rows;
        const y = horizon + progress * (h - horizon);
        const alpha = progress;
        ctx.strokeStyle = `rgba(99,230,255,${0.15 + alpha * 0.5})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // vertical converging lines
      const cols = 12;
      for (let i = -cols / 2; i <= cols / 2; i++) {
        const xFar = vpX + i * (w / cols) * 0.25;
        const xNear = vpX + i * (w / cols) * 1.6;
        ctx.strokeStyle = 'rgba(35,109,180,0.3)';
        ctx.beginPath();
        ctx.moveTo(xFar, horizon);
        ctx.lineTo(xNear, h);
        ctx.stroke();
      }

      t += 0.006;
      if (alive) requestAnimationFrame(draw);
    }
    draw();

    // scatter stars in galaxy card
    const galaxy = document.getElementById('galaxyArt');
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.opacity = (0.3 + Math.random() * 0.7).toFixed(2);
      galaxy.appendChild(s);
    }

    document.querySelector('.get-started').addEventListener('click', () => {
      alert('Demo build — connect this to your real sign-up flow.');
    });

    // ---- carousel: prev/next actually move the active card ----
    const track = document.getElementById('track');
    const cards = Array.from(track.querySelectorAll('.card'));
    const wrap = track.parentElement; // .track-wrap
    let current = cards.findIndex(c => c.classList.contains('active'));
    if (current === -1) current = 2;

    const prevHero = document.getElementById('prevBtn');
    const nextHero = document.getElementById('nextBtn');

    function activeWidth() { return window.innerWidth <= 480 ? 230 : (window.innerWidth <= 900 ? 350 : 360); }
    function sideWidth() { return window.innerWidth <= 480 ? 180 : (window.innerWidth <= 900 ? 260 : 280); }
    const gap = 18;

    const stageCaptions = [
      'Ask AI to create a startup business plan and learning roadmap.',
      'Create a massive multiplayer first-person laser tag game',
      'Simulate a galaxy collision with particle-based physics',
      'Render a slow-drifting deep-sea documentary scene',
      'Create an alarm clock that makes unique sounds',
      'Write and draw the first issue of a rooftop hero comic',
      'Compose an immersive audiovisual piece set in Tokyo'
    ];
    const stageCaptionText = document.getElementById('stageCaptionText');

    function render() {
      cards.forEach((c, i) => c.classList.toggle('active', i === current));
      prevHero.disabled = current <= 0;
      nextHero.disabled = current >= cards.length - 1;

      if (stageCaptionText && stageCaptions[current]) {
        stageCaptionText.textContent = stageCaptions[current];
      }

      // width of everything before the current card, using post-toggle widths
      let before = 0;
      cards.forEach((c, i) => {
        if (i < current) before += (i === current ? activeWidth() : sideWidth()) + gap;
      });

      const wrapCenter = wrap.offsetWidth / 2;
      const shift = wrapCenter - before - activeWidth() / 2;
      track.style.transition = 'transform .5s cubic-bezier(.22,.9,.32,1)';
      track.style.transform = `translateX(${shift}px)`;
    }

    function goTo(i) {
      current = Math.max(0, Math.min(cards.length - 1, i));
      render();
    }

    prevHero.addEventListener('click', () => goTo(current - 1));
    nextHero.addEventListener('click', () => goTo(current + 1));
    cards.forEach((c, i) => c.addEventListener('click', () => goTo(i)));
    window.addEventListener('resize', render, SIG);

    render();

    // ---- models-nav: "Explore Our Featured AI Products" prev / next ----
    const modelsTrack = document.getElementById('modelsTrack');
    const modelCards = Array.from(modelsTrack.children);
    const modelsPrev = document.getElementById('modelsPrev');
    const modelsNext = document.getElementById('modelsNext');
    let modelsIndex = 0;

    function modelCardStep() {
      return modelCards[0].getBoundingClientRect().width + 18;
    }
    // how many cards fit in the visible window at the current screen size (3 desktop, fewer on small screens)
    function modelsVisible() {
      const wrapW = modelsTrack.parentElement.getBoundingClientRect().width;
      return Math.max(1, Math.floor((wrapW + 18) / modelCardStep() + 0.02));
    }
    function renderModels() {
      const max = Math.max(0, modelCards.length - modelsVisible());
      modelsIndex = Math.max(0, Math.min(max, modelsIndex));
      modelsTrack.style.transform = `translateX(${-modelsIndex * modelCardStep()}px)`;
      modelsPrev.disabled = modelsIndex <= 0;
      modelsNext.disabled = modelsIndex >= max;
    }
    modelsPrev.addEventListener('click', () => { modelsIndex--; renderModels(); });
    modelsNext.addEventListener('click', () => { modelsIndex++; renderModels(); });

    // ---- remix-tabs: Featured / Chat / Vocial / Startup / Skills ----
    // A tab's data-filter picks the cards whose data-category matches; "featured" shows every card.
    // Only one tab is selected at a time and the previous category's cards are hidden.
    const remixTabs = Array.from(document.querySelectorAll('.remix-tab'));
    const remixCards = Array.from(document.querySelectorAll('.remix-grid .remix-card'));
    function selectRemixTab(tab) {
      const filter = tab.dataset.filter;
      remixTabs.forEach(function (t) {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      remixCards.forEach(function (card) {
        const show = filter === 'featured' || card.dataset.category === filter;
        card.style.display = show ? '' : 'none';
      });
    }
    remixTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectRemixTab(tab); });
    });
    const initialRemix = remixTabs.find(function (t) { return t.classList.contains('active'); });
    if (initialRemix) selectRemixTab(initialRemix);

    window.addEventListener('resize', renderModels, SIG);
    renderModels();

    // Gemini 3 particle mark, animated dot cluster forming a "3"
    const geminiArt = document.getElementById('geminiArt');
    const gCanvas = document.createElement('canvas');
    geminiArt.appendChild(gCanvas);
    const gCtx = gCanvas.getContext('2d');

    function fitGeminiCanvas() {
      gCanvas.width = geminiArt.offsetWidth;
      gCanvas.height = geminiArt.offsetHeight;
    }
    fitGeminiCanvas();
    window.addEventListener('resize', fitGeminiCanvas, SIG);

    // sample points along a "3" path
    function threePoints(n) {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const p = i / n;
        let x, y;
        if (p < 0.33) {
          const a = p / 0.33;
          x = 0.32 + Math.sin(a * Math.PI) * 0.28;
          y = 0.18 + a * 0.28;
        } else if (p < 0.5) {
          const a = (p - 0.33) / 0.17;
          x = 0.42 + a * 0.1;
          y = 0.46 + a * 0.04;
        } else if (p < 0.83) {
          const a = (p - 0.5) / 0.33;
          x = 0.32 + Math.sin(a * Math.PI) * 0.30;
          y = 0.5 + a * 0.32;
        } else {
          const a = (p - 0.83) / 0.17;
          x = 0.34 + a * 0.06;
          y = 0.82 + a * 0.02;
        }
        pts.push({ x, y });
      }
      return pts;
    }
    const basePts = threePoints(140);
    let gt = 0;
    function drawGemini() {
      const w = gCanvas.width, h = gCanvas.height;
      gCtx.clearRect(0, 0, w, h);
      basePts.forEach((pt, i) => {
        const wob = Math.sin(gt * 0.02 + i) * 3;
        const x = pt.x * w + wob;
        const y = pt.y * h + Math.cos(gt * 0.017 + i) * 3;
        const r = 1.4 + Math.sin(gt * 0.03 + i) * 0.6;
        gCtx.beginPath();
        gCtx.arc(x, y, Math.max(0.6, r), 0, Math.PI * 2);
        gCtx.fillStyle = `rgba(190,215,255,${0.55 + Math.sin(gt * 0.05 + i) * 0.35})`;
        gCtx.fill();
      });
      gt += 1;
      if (alive) requestAnimationFrame(drawGemini);
    }
    drawGemini();

    // scatter colored dots + a couple "snake" segments on the neon snake preview
    const snakeArt = document.getElementById('snakeArt');
    const dotColors = ['#049949', '#049949', '#ffffff', '#ffffff', '#F9B21D', '#F9B21D', '#CADCED'];
    for (let i = 0; i < 10; i++) {
      const d = document.createElement('div');
      d.className = 'snake-dot';
      d.style.left = (8 + Math.random() * 84) + '%';
      d.style.top = (20 + Math.random() * 70) + '%';
      d.style.background = dotColors[i % dotColors.length];
      d.style.boxShadow = `0 0 8px 1px ${dotColors[i % dotColors.length]}`;
      snakeArt.appendChild(d);
    }
    // two little snake-segment shapes for flavor
    const seg1 = document.createElement('div');
    seg1.style.cssText = 'position:absolute; left:24%; top:56%; width:34px; height:12px; border-radius:8px; background:#E42527; box-shadow:0 0 10px #E42527;';
    snakeArt.appendChild(seg1);
    const seg2 = document.createElement('div');
    seg2.style.cssText = 'position:absolute; left:34%; top:62%; width:44px; height:12px; border-radius:8px; background:#CADCED; box-shadow:0 0 10px #CADCED;';
    snakeArt.appendChild(seg2);

    // scattered starfield for the "Bring your ideas to life" section
    const starsWrap = document.getElementById('ideasStars');
    const starColors = ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#CADCED', '#049949'];
    for (let i = 0; i < 160; i++) {
      const s = document.createElement('div');
      s.className = 'star';
      const size = Math.random() < 0.15 ? 3 : (Math.random() < 0.5 ? 1.5 : 2);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.opacity = (0.25 + Math.random() * 0.75).toFixed(2);
      s.style.background = starColors[Math.floor(Math.random() * starColors.length)];
      starsWrap.appendChild(s);
    }

    // heart-shaped animated bar visualizer for the alarm clock card
    const heartBars = document.getElementById('heartBars');
    if (heartBars) {
      const barCount = 24;
      const heartProfile = [];
      for (let i = 0; i < barCount; i++) {
        const x = (i / (barCount - 1)) * 2 - 1; // -1..1
        // rough heart-curve height profile
        const h = Math.max(0.15, Math.pow(1 - Math.abs(x), 0.6) * (1 - Math.abs(x) * 0.15));
        heartProfile.push(h);
      }
      const barEls = heartProfile.map(h => {
        const b = document.createElement('div');
        b.className = 'bar';
        heartBars.appendChild(b);
        return { el: b, base: h };
      });
      let hbT = 0;
      function animateHeart() {
        barEls.forEach((b, i) => {
          const wobble = 0.15 * Math.sin(hbT * 0.08 + i * 0.6);
          const h = Math.max(4, (b.base + wobble) * 56);
          b.el.style.height = h + 'px';
        });
        hbT += 1;
        if (alive) requestAnimationFrame(animateHeart);
      }
      animateHeart();
    }

  

/* ---- next block ---- */


(function(){
  var btn = document.querySelector('.ai-hub-hamburger');
  var menu = document.querySelector('.ai-hub-mobile-menu');
  if(!btn || !menu) return;

  function openMenu(){
    btn.classList.add('open');
    menu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu(){
    btn.classList.remove('open');
    menu.classList.remove('open');
    document.body.style.overflow = '';
  }
  function toggleMenu(){
    menu.classList.contains('open') ? closeMenu() : openMenu();
  }

  btn.addEventListener('click', function(e){
    e.stopPropagation();
    toggleMenu();
  });
  menu.addEventListener('click', function(e){ e.stopPropagation(); });
  document.addEventListener('click', function(e){
    if (menu.classList.contains('open') && !menu.contains(e.target) && e.target !== btn){
      closeMenu();
    }
  }, SIG);
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') closeMenu();
  }, SIG);
  menu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', closeMenu);
  });
  window.addEventListener('resize', function(){
    if (window.innerWidth > 900) closeMenu();
  }, SIG);
})();
})();
