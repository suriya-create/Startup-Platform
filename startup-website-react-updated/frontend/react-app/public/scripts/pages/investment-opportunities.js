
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
  var activeFilters = {};
  var startups = [
    { id:'201', name:'AI Productivity Platform', industry:'AI', stage:'Seed', invtype:'Equity', funding:'$500,000', summary:'Building intelligent workplace automation solutions for modern businesses.' },
    { id:'202', name:'Smart Agriculture Startup', industry:'AgriTech', stage:'Series A', invtype:'Equity', funding:'$1.2 Million', summary:'Helping farmers increase productivity using AI-powered crop monitoring.' },
    { id:'203', name:'Digital Health Platform', industry:'HealthTech', stage:'Series A', invtype:'Convertible Note', funding:'$2 Million', summary:'Providing accessible healthcare services through technology-driven solutions.' }
  ];
  var listEl = document.getElementById('oppListings');
  var actionMap = {
    '201': { label:'Connect with Founder', href:'connect-founder.html?startup=201' },
    '202': { label:'Schedule Meeting', href:'schedule-investor-meeting.html?startup=202' },
    '203': { label:'Invest Now', href:'invest-now.html?startup=203' }
  };
  function render(){
    var filtered = startups.filter(function(s){
      if(activeFilters.industry && s.industry !== activeFilters.industry) return false;
      if(activeFilters.stage && s.stage !== activeFilters.stage) return false;
      if(activeFilters.invtype && s.invtype !== activeFilters.invtype) return false;
      return true;
    });
    listEl.innerHTML = filtered.map(function(s){
      var act = actionMap[s.id];
      return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + s.name.slice(0,2).toUpperCase() + '</div>' +
        '<div class="listing-info"><h4>' + s.name + '</h4><div class="sub">' + s.industry + ' &middot; ' + s.stage + '</div></div></div>' +
        '<div class="listing-meta"><span>Funding: ' + s.funding + '</span><span>' + s.invtype + '</span></div>' +
        '<div class="sub">' + s.summary + '</div>' +
        '<div class="listing-actions"><a href="startup-details.html?id=' + s.id + '">View Business</a><a href="' + act.href + '" class="primary">' + act.label + '</a></div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No startups match these filters.</p>';
  }
  document.querySelectorAll('.filter-sidebar .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      var group = chip.dataset.filter;
      document.querySelectorAll('.filter-sidebar .option-chip[data-filter="' + group + '"]').forEach(function(c){ c.classList.remove('selected'); });
      if(activeFilters[group] === chip.dataset.value){ delete activeFilters[group]; }
      else{ chip.classList.add('selected'); activeFilters[group] = chip.dataset.value; }
      render();
    });
  });
  render();
})();
