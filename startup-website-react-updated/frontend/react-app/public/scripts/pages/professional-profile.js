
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
  var professionals = {
    '101': { name:'Sophia Carter', title:'Senior UI/UX Designer', rating:4.9, reviews:145, projects:145, rate:'$45/hr', location:'United States',
      about:'Sophia is a senior product designer with 8 years of experience crafting intuitive digital experiences for startups and enterprises alike.',
      skills:'Figma, Adobe XD, Branding, Product Design', experience:'8 years across agency and in-house design roles.',
      certifications:'Google UX Design Certificate', portfolio:'3 featured case studies in fintech and e-commerce.' },
    '102': { name:'Daniel Morgan', title:'Senior Full Stack Developer', rating:4.9, reviews:98, projects:220, rate:'$50/hr', location:'Canada',
      about:'Daniel builds scalable web applications end-to-end, from database architecture to polished front-end interfaces.',
      skills:'React, Django, Python, REST API', experience:'6 years building products for startups and mid-size companies.',
      certifications:'AWS Certified Developer', portfolio:'Led development on 12+ full-stack SaaS products.' },
    '103': { name:'Olivia Bennett', title:'Digital Marketing Strategist', rating:4.8, reviews:76, projects:180, rate:'$38/hr', location:'United Kingdom',
      about:'Olivia helps businesses grow through data-driven marketing strategies across SEO, paid ads, and content.',
      skills:'SEO, Google Ads, Social Media, Analytics', experience:'5 years managing multi-channel marketing campaigns.',
      certifications:'Google Ads Certified, HubSpot Content Marketing', portfolio:'Grown organic traffic 3x for 10+ clients.' }
  };

  var params = new URLSearchParams(window.location.search);
  var id = params.get('id') || '101';
  var p = professionals[id] || professionals['101'];

  document.getElementById('profileContainer').innerHTML =
    '<div class="detail-header"><div class="listing-logo">' + p.name.split(' ').map(function(w){return w[0];}).join('') + '</div>' +
    '<div><h2>' + p.name + '</h2><div class="sub">' + p.title + ' &middot; ' + p.location + '</div></div></div>' +
    '<div class="listing-meta" style="margin-bottom:20px;"><span>★ ' + p.rating + ' (' + p.reviews + ' reviews)</span><span>' + p.projects + ' projects completed</span><span>' + p.rate + '</span></div>' +
    '<div class="detail-section"><h4>About</h4><p>' + p.about + '</p></div>' +
    '<div class="detail-section"><h4>Skills</h4><p>' + p.skills + '</p></div>' +
    '<div class="detail-section"><h4>Portfolio</h4><p>' + p.portfolio + '</p></div>' +
    '<div class="detail-section"><h4>Experience</h4><p>' + p.experience + '</p></div>' +
    '<div class="detail-section"><h4>Certifications</h4><p>' + p.certifications + '</p></div>' +
    '<div class="detail-section"><h4>Reviews</h4><p>"Excellent to work with — delivered on time and exceeded expectations."</p></div>';

  document.getElementById('hireNowLink').href = 'hire-professional.html?id=' + id;
})();
