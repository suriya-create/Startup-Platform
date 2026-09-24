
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
  var startups = {
    '201': { name:'AI Productivity Platform', founder:'Arjun Mehta', industry:'AI', stage:'Seed', funding:'$500,000',
      overview:'Building intelligent workplace automation solutions for modern businesses.', market:'Targeting mid-size companies seeking AI-driven productivity tools.',
      financials:'Pre-revenue, 6-month runway remaining.', team:'4 team members, founding CTO with prior AI startup exit.',
      action:{ label:'Connect with Founder', href:'connect-founder.html?startup=201' } },
    '202': { name:'Smart Agriculture Startup', founder:'Wanjiru Kamau', industry:'AgriTech', stage:'Series A', funding:'$1.2 Million',
      overview:'Helping farmers increase productivity using AI-powered crop monitoring.', market:'Serving smallholder farmers across East Africa.',
      financials:'$40,000 MRR, growing 15% month-over-month.', team:'9 team members across engineering and field operations.',
      action:{ label:'Schedule Meeting', href:'schedule-investor-meeting.html?startup=202' } },
    '203': { name:'Digital Health Platform', founder:'Aisha Khan', industry:'HealthTech', stage:'Series A', funding:'$2 Million',
      overview:'Providing accessible healthcare services through technology-driven solutions.', market:'Telehealth for underserved communities in South Asia.',
      financials:'$85,000 MRR, 12,000 active patients.', team:'14 team members including clinical advisory board.',
      action:{ label:'Invest Now', href:'invest-now.html?startup=203' } }
  };
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id') || '201';
  var s = startups[id] || startups['201'];

  document.getElementById('startupContainer').innerHTML =
    '<div class="detail-header"><div class="listing-logo">' + s.name.slice(0,2).toUpperCase() + '</div>' +
    '<div><h2>' + s.name + '</h2><div class="sub">' + s.founder + ' &middot; ' + s.industry + '</div></div></div>' +
    '<div class="listing-meta" style="margin-bottom:20px;"><span>' + s.stage + '</span><span>Funding: ' + s.funding + '</span></div>' +
    '<div class="detail-section"><h4>Business Overview</h4><p>' + s.overview + '</p></div>' +
    '<div class="detail-section"><h4>Founder Profile</h4><p>' + s.founder + ' leads product and business strategy as founder and CEO.</p></div>' +
    '<div class="detail-section"><h4>Market Analysis</h4><p>' + s.market + '</p></div>' +
    '<div class="detail-section"><h4>Financial Summary</h4><p>' + s.financials + '</p></div>' +
    '<div class="detail-section"><h4>Funding Requirement</h4><p>' + s.funding + '</p></div>' +
    '<div class="detail-section"><h4>Team</h4><p>' + s.team + '</p></div>';

  document.getElementById('startupActions').innerHTML =
    '<a href="/investment-opportunities" class="gs-btn gs-btn-outline">Back to Opportunities</a>' +
    '<a href="' + s.action.href + '" class="gs-btn gs-btn-primary gs-btn-block">' + s.action.label + '</a>';
})();
