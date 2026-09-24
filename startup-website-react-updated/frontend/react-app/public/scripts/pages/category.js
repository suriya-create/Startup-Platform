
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
  var categoryData = {
    developers: { title:'Development & IT', sub:'Build websites, software, mobile apps, APIs, enterprise systems, and cloud solutions.',
      subcats:['Frontend Developers','Backend Developers','Full Stack Developers','Software Engineers'] },
    'ai-experts': { title:'Artificial Intelligence', sub:'AI applications, automation, machine learning, chatbots, and intelligent business solutions.',
      subcats:['AI Engineers','ML Engineers','Prompt Engineers','LLM Specialists','Data Scientists'] },
    designers: { title:'Design & Creative', sub:'Creative professionals delivering beautiful digital experiences, branding, and visual communication.',
      subcats:['UI Designers','UX Designers','Graphic Designers','Product Designers','Motion Designers'] },
    marketing: { title:'Marketing & Growth', sub:"Experts helping businesses increase visibility, traffic, leads, and sales.",
      subcats:['SEO','Digital Marketing','Social Media','Performance Marketing','Branding'] },
    writers: { title:'Writing & Translation', sub:'Professional writers, editors, translators, technical writers, and content creators.',
      subcats:['Content Writers','Copywriters','Technical Writers','Translators'] },
    finance: { title:'Finance & Accounting', sub:'Accounting, auditing, taxation, payroll, and financial consulting services.',
      subcats:['Accountants','Financial Analysts','Tax Consultants','Auditors'] },
    consultants: { title:'Business Consulting', sub:'Business strategy, operations, startup guidance, and organizational growth.',
      subcats:['Business Consultants','Startup Advisors','Legal Consultants','HR Consultants'] },
    engineers: { title:'Engineering', sub:'Mechanical, civil, electrical, industrial, and manufacturing professionals.',
      subcats:['Civil Engineers','Mechanical Engineers','Electrical Engineers','Robotics Engineers'] },
    specialists: { title:'Customer Support & Specialists', sub:'Cybersecurity, cloud, DevOps, QA testing, and blockchain specialists.',
      subcats:['Cybersecurity','Cloud','DevOps','QA Testing','Blockchain'] }
  };

  var params = new URLSearchParams(window.location.search);
  var type = params.get('type') || 'developers';
  var data = categoryData[type] || categoryData.developers;

  document.getElementById('categoryTitle').textContent = data.title;
  document.getElementById('categorySubtitle').textContent = data.sub;

  var subCatGrid = document.getElementById('subCatGrid');
  data.subcats.forEach(function(sc){
    var count = Math.floor(Math.random()*300)+40;
    var card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></div><h4>' + sc + '</h4><p>' + count + ' professionals</p>';
    subCatGrid.appendChild(card);
  });

  var samplePros = [
    { name:'Sophia Carter', title: data.subcats[0], rating:4.9, rate:'$45/hr' },
    { name:'Daniel Morgan', title: data.subcats[Math.min(1,data.subcats.length-1)], rating:4.8, rate:'$50/hr' },
    { name:'Olivia Bennett', title: data.subcats[Math.min(2,data.subcats.length-1)], rating:4.7, rate:'$38/hr' }
  ];
  var proContainer = document.getElementById('categoryProfessionals');
  proContainer.innerHTML = samplePros.map(function(p, idx){
    return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + p.name.split(' ').map(function(w){return w[0];}).join('') + '</div>' +
      '<div class="listing-info"><h4>' + p.name + '</h4><div class="sub">' + p.title + '</div></div></div>' +
      '<div class="listing-meta"><span>★ ' + p.rating + '</span><span>' + p.rate + '</span></div>' +
      '<div class="listing-actions"><a href="professional-profile.html?id=10' + (idx+1) + '">View Profile</a><a href="hire-professional.html?id=10' + (idx+1) + '" class="primary">Hire Now</a></div></div>';
  }).join('');
})();
