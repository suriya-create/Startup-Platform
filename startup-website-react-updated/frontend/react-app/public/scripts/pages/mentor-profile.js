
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
  var mentors = {
    '101': { name:'Dr. Sophia Carter', title:'Startup Advisor & Angel Investor', bio:'15+ years mentoring founders through fundraising, growth, and leadership challenges.', experience:'15+ years, 120 startups mentored', industries:'SaaS, FinTech, Consumer', skills:'Startup Growth, Fundraising, Leadership', sessionTypes:'One-on-one, Group Sessions', availability:'Weekdays, Mornings', action:{ label:'Book Session', href:'book-session.html?mentor=101' } },
    '102': { name:'Michael Anderson', title:'Technology Mentor', bio:'Software architect helping technical founders build scalable, maintainable products.', experience:'18+ years, Software Architect', industries:'Technology, Cloud, Enterprise', skills:'React, Python, Django, Cloud Computing', sessionTypes:'One-on-one', availability:'Weekends, Evenings', action:{ label:'Connect', href:'connect-mentor.html?mentor=102' } },
    '103': { name:'Emily Johnson', title:'Marketing & Brand Consultant', bio:'Helps startups build brand strategy and drive sustainable growth through digital channels.', experience:'12+ years, Digital Growth Expert', industries:'E-commerce, Consumer Brands', skills:'SEO, Branding, Digital Marketing', sessionTypes:'One-on-one, Workshops', availability:'Weekdays, Afternoons', action:{ label:'Schedule Meeting', href:'schedule-meeting.html?mentor=103' } }
  };
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id') || '101';
  var m = mentors[id] || mentors['101'];

  document.getElementById('mentorContainer').innerHTML =
    '<div class="detail-header"><div class="listing-logo">' + m.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2) + '</div>' +
    '<div><h2>' + m.name + '</h2><div class="sub">' + m.title + '</div></div></div>' +
    '<div class="detail-section"><h4>Biography</h4><p>' + m.bio + '</p></div>' +
    '<div class="detail-section"><h4>Experience</h4><p>' + m.experience + '</p></div>' +
    '<div class="detail-section"><h4>Industries</h4><p>' + m.industries + '</p></div>' +
    '<div class="detail-section"><h4>Skills</h4><p>' + m.skills + '</p></div>' +
    '<div class="detail-section"><h4>Session Types</h4><p>' + m.sessionTypes + '</p></div>' +
    '<div class="detail-section"><h4>Availability</h4><p>' + m.availability + '</p></div>' +
    '<div class="detail-section"><h4>Reviews</h4><p>"Incredibly insightful sessions — helped us avoid major early mistakes."</p></div>';

  document.getElementById('profileActions').innerHTML =
    '<a href="/find-mentor" class="gs-btn gs-btn-outline">Back to Mentors</a>' +
    '<a href="' + m.action.href + '" class="gs-btn gs-btn-primary gs-btn-block">' + m.action.label + '</a>';
})();
