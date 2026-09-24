
(function(){
  function initTopBarLayout(){
    var topBar = document.querySelector('.navbar-top');
    if(!topBar) return;
    var topBarPos = window.getComputedStyle(topBar).position;
    var barHeight = (topBarPos === 'fixed' || topBarPos === 'sticky') ? topBar.offsetHeight : 0;

    var all = document.querySelectorAll('body *');
    for (var i=0; i<all.length; i++){
      var el = all[i];
      if (el === topBar || topBar.contains(el)) continue;
      var cs = window.getComputedStyle(el);
      if ((cs.position === 'fixed' || cs.position === 'sticky')){
        var currentTop = parseFloat(cs.top);
        if (isNaN(currentTop) || currentTop > 200) continue;
        if (el.dataset.origTop === undefined){
          el.dataset.origTop = currentTop;
        }
        el.style.top = (parseFloat(el.dataset.origTop) + barHeight) + 'px';
      }
    }

    if (!document.body.dataset.origPad){
      var bodyCS = window.getComputedStyle(document.body);
      document.body.dataset.origPad = parseFloat(bodyCS.paddingTop) || 0;
    }
    document.body.style.paddingTop = (parseFloat(document.body.dataset.origPad) + barHeight) + 'px';
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', initTopBarLayout);
  } else {
    initTopBarLayout();
  }
  window.addEventListener('resize', initTopBarLayout);
  window.addEventListener('load', initTopBarLayout);

  // Keep layout in sync if the top bar's height changes after first paint
  // (e.g. web fonts finishing load, images loading, text reflow).
  if (window.ResizeObserver){
    document.addEventListener('DOMContentLoaded', function(){
      var topBar = document.querySelector('.navbar-top');
      if (topBar){
        new ResizeObserver(initTopBarLayout).observe(topBar);
      }
    });
  }
})();


/* ---- next block ---- */


(function(){
  function relocateHamburger(){
    var burger = document.querySelector('header.navbar .hamburger');
    var slot = document.querySelector('.mobile-bottom-hamburger-slot');
    if (burger && slot && burger.parentElement !== slot){
      slot.appendChild(burger);
    }
  }
  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', relocateHamburger);
  } else {
    relocateHamburger();
  }
})();


/* ---- next block ---- */


        (function () {
            var burger = document.querySelector('.hamburger');
            var menu = document.querySelector('.mobile-menu');
            var overlay = document.querySelector('.mobile-menu-overlay');
            if (!burger || !menu || !overlay) return;

            function openMenu() {
                menu.classList.add('open');
                overlay.classList.add('open');
                burger.classList.add('open');
                burger.setAttribute('aria-expanded', 'true');
                document.body.style.overflow = 'hidden';
            }
            function closeMenu() {
                menu.classList.remove('open');
                overlay.classList.remove('open');
                burger.classList.remove('open');
                burger.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            }
            function toggleMenu() {
                menu.classList.contains('open') ? closeMenu() : openMenu();
            }

            burger.setAttribute('role', 'button');
            burger.setAttribute('tabindex', '0');
            burger.setAttribute('aria-expanded', 'false');
            burger.setAttribute('aria-label', 'Toggle navigation menu');

            burger.addEventListener('click', toggleMenu);
            burger.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMenu(); }
            });
            overlay.addEventListener('click', closeMenu);
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') closeMenu();
            });
            menu.querySelectorAll('a').forEach(function (link) {
                link.addEventListener('click', closeMenu);
            });
            window.addEventListener('resize', function () {
                if (window.innerWidth > 768) closeMenu();
            });
        })();
    

/* ---- next block ---- */


        (function () {
            var searchBtn = document.querySelector('.nav-utility .icon-btn');
            var searchPanel = document.querySelector('.search-panel');
            var searchForm = document.querySelector('.search-panel form');
            var searchInput = document.querySelector('.search-panel input[type="text"]');
            if (!searchBtn || !searchPanel || !searchForm || !searchInput) return;

            var searchIndex = [
                { url: '/', keywords: ['home', 'startup', 'main', 'opportunity', 'platform'] },
                { url: '/about-us', keywords: ['about', 'vision', 'mission', 'team', 'story', 'company'] },
                { url: '/skills', keywords: ['skill', 'skills', 'freelance', 'freelancer', 'hire', 'talent', 'portfolio', 'developer', 'designer', 'marketplace', 'work'] },
                { url: '/startup', keywords: ['startup', 'startups', 'business', 'idea', 'ideas', 'plan', 'launch', 'entrepreneur'] },
                { url: '/funding', keywords: ['fund', 'funding', 'grant', 'loan', 'sponsor', 'sponsorship', 'venture', 'capital', 'money', 'finance'] },
                { url: '/mentors', keywords: ['mentor', 'mentors', 'mentorship', 'coach', 'guidance', 'advice'] },
                { url: '/investors', keywords: ['invest', 'investor', 'investors', 'investment', 'angel'] },
                { url: '/community', keywords: ['community', 'network', 'connect', 'group', 'forum', 'discussion'] },
                { url: '/events', keywords: ['event', 'events', 'gallery', 'conference', 'workshop', 'meetup', 'pitch'] },
                { url: '/contact-us', keywords: ['contact', 'support', 'help', 'reach', 'email', 'phone', 'office'] }
            ];

            function openPanel() {
                searchPanel.classList.add('open');
                searchBtn.classList.add('active');
                setTimeout(function () { searchInput.focus(); }, 220);
            }
            function closePanel() {
                searchPanel.classList.remove('open');
                searchBtn.classList.remove('active');
            }
            function togglePanel(e) {
                e.preventDefault();
                e.stopPropagation();
                searchPanel.classList.contains('open') ? closePanel() : openPanel();
            }

            function runSearch(query) {
                var q = query.trim().toLowerCase();
                if (!q) return;
                var best = null, bestScore = 0;
                searchIndex.forEach(function (entry) {
                    entry.keywords.forEach(function (kw) {
                        if (q.indexOf(kw) !== -1 || kw.indexOf(q) !== -1) {
                            var score = kw.length;
                            if (score > bestScore) { bestScore = score; best = entry.url; }
                        }
                    });
                });
                window.AppAPI.navigate(best || '/skills');
            }

            searchBtn.addEventListener('click', togglePanel);
            searchForm.addEventListener('submit', function (e) {
                e.preventDefault();
                runSearch(searchInput.value);
            });
            document.addEventListener('click', function (e) {
                if (searchPanel.classList.contains('open') &&
                    !searchPanel.contains(e.target) &&
                    !searchBtn.contains(e.target)) {
                    closePanel();
                }
            });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') closePanel();
            });
        })();
    
