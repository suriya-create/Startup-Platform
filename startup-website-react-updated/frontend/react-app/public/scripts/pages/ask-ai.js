
    document.addEventListener("DOMContentLoaded", () => {

      const slider = document.querySelector(".cases-slider");
      const card = document.querySelector(".case-card");

      const prevBtn = document.getElementById("casesPrevBtn");
      const nextBtn = document.getElementById("casesNextBtn");

      if (!slider || !card || !prevBtn || !nextBtn) {
        console.error("Slider elements not found.");
        return;
      }

      const gap = 40; // Same value as your CSS gap

      function move(direction) {
        const distance = card.offsetWidth + gap;

        slider.scrollBy({
          left: direction * distance,
          behavior: "smooth"
        });
      }

      nextBtn.addEventListener("click", () => move(1));
      prevBtn.addEventListener("click", () => move(-1));

    });

    // animated perspective grid, standing in for the "background video"
    const canvas = document.getElementById('gridCanvas');
    const ctx = canvas.getContext('2d');
    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    function draw() {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const horizon = h * 0.58;
      const vpX = w * 0.5;

      ctx.strokeStyle = 'rgba(99,230,255,0.55)';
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
        ctx.strokeStyle = 'rgba(99,230,255,0.3)';
        ctx.beginPath();
        ctx.moveTo(xFar, horizon);
        ctx.lineTo(xNear, h);
        ctx.stroke();
      }

      t += 0.006;
      requestAnimationFrame(draw);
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

    document.getElementById('prevBtn').addEventListener('click', () => goTo(current - 1));
    document.getElementById('nextBtn').addEventListener('click', () => goTo(current + 1));
    cards.forEach((c, i) => c.addEventListener('click', () => goTo(i)));
    window.addEventListener('resize', render);

    render();

    // ---- models section: simple slide-by-one-card carousel ----
    const modelsTrack = document.getElementById('modelsTrack');
    const modelCards = Array.from(modelsTrack.children);
    let modelsIndex = 0;

    function modelCardStep() {
      return modelCards[0].getBoundingClientRect().width + 18;
    }
    function renderModels() {
      const max = Math.max(0, modelCards.length - 3);
      modelsIndex = Math.max(0, Math.min(max, modelsIndex));
      modelsTrack.style.transform = `translateX(${-modelsIndex * modelCardStep()}px)`;
    }
    document.getElementById('modelsPrev').addEventListener('click', () => { modelsIndex--; renderModels(); });
    document.getElementById('modelsNext').addEventListener('click', () => { modelsIndex++; renderModels(); });

    // ---- remix tabs: switch active state on click ----
    document.querySelectorAll('.remix-tab').forEach(function(tab){
      tab.addEventListener('click', function(){
        document.querySelectorAll('.remix-tab').forEach(function(t){ t.classList.remove('active'); });
        tab.classList.add('active');
      });
    });
    window.addEventListener('resize', renderModels);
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
    window.addEventListener('resize', fitGeminiCanvas);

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
      requestAnimationFrame(drawGemini);
    }
    drawGemini();

    // scatter colored dots + a couple "snake" segments on the neon snake preview
    const snakeArt = document.getElementById('snakeArt');
    const dotColors = ['#4fd67a', '#4fd67a', '#ffffff', '#ffffff', '#ffb347', '#ffb347', '#ff8fd6'];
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
    seg1.style.cssText = 'position:absolute; left:24%; top:56%; width:34px; height:12px; border-radius:8px; background:#ff6fa8; box-shadow:0 0 10px #ff6fa8;';
    snakeArt.appendChild(seg1);
    const seg2 = document.createElement('div');
    seg2.style.cssText = 'position:absolute; left:34%; top:62%; width:44px; height:12px; border-radius:8px; background:#b98fff; box-shadow:0 0 10px #b98fff;';
    snakeArt.appendChild(seg2);

    // scattered starfield for the "Bring your ideas to life" section
    const starsWrap = document.getElementById('ideasStars');
    const starColors = ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#7fd0ff', '#a6e28c'];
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
        requestAnimationFrame(animateHeart);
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
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') closeMenu();
  });
  menu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', closeMenu);
  });
  window.addEventListener('resize', function(){
    if (window.innerWidth > 900) closeMenu();
  });
})();
