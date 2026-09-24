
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
  var filterGroups = [{"key": "type", "label": "Sponsor Type", "options": ["Corporate", "Technology Partner", "Education Partner", "Media Partner", "Event Sponsor"]}];
  var items = [{"name": "Nexora Labs", "subtitle": "Corporate technology sponsor", "desc": "Supporting early-stage startups with cloud credits and technical mentorship.", "tags": ["Corporate", "Technology Support"], "filters": {"type": "Corporate"}}, {"name": "CloudBridge Partners", "subtitle": "Technology infrastructure partner", "desc": "Offering discounted cloud infrastructure to sponsored startups.", "tags": ["Technology Partner"], "filters": {"type": "Technology Partner"}}, {"name": "EduNext Foundation", "subtitle": "Education partner", "desc": "Sponsoring student-led startups and campus innovation programs.", "tags": ["Education Partner"], "filters": {"type": "Education Partner"}}, {"name": "Startup Weekly Media", "subtitle": "Media partner", "desc": "Providing press coverage and visibility for sponsored startups.", "tags": ["Media Partner"], "filters": {"type": "Media Partner"}}];
  var actionLabels = [{label:"View Details",hrefFn:function(it){ return 'funding-details.html?id=101'; }},{label:"Contact Sponsor",href:"#"},{label:"Request Sponsorship",primary:true,href:"/sponsor-onboarding"}];
  var activeFilters = {};

  var sidebar = document.getElementById('filterSidebar');
  filterGroups.forEach(function(group){
    var h4 = document.createElement('h4');
    h4.textContent = group.label;
    sidebar.appendChild(h4);
    group.options.forEach(function(opt){
      var chip = document.createElement('div');
      chip.className = 'option-chip';
      chip.dataset.filter = group.key;
      chip.dataset.value = opt;
      chip.textContent = opt;
      chip.addEventListener('click', function(){
        sidebar.querySelectorAll('.option-chip[data-filter="' + group.key + '"]').forEach(function(c){ c.classList.remove('selected'); });
        if(activeFilters[group.key] === opt){ delete activeFilters[group.key]; }
        else{ chip.classList.add('selected'); activeFilters[group.key] = opt; }
        render();
      });
      sidebar.appendChild(chip);
    });
  });

  var listEl = document.getElementById('browseListings');
  function render(){
    var filtered = items.filter(function(it){
      return Object.keys(activeFilters).every(function(k){
        return !it.filters[k] || it.filters[k] === activeFilters[k];
      });
    });
    listEl.innerHTML = filtered.map(function(it){
      return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + it.name.slice(0,2).toUpperCase() + '</div>' +
        '<div class="listing-info"><h4>' + it.name + '</h4><div class="sub">' + it.subtitle + '</div></div></div>' +
        '<div class="listing-meta">' + it.tags.map(function(t){ return '<span>' + t + '</span>'; }).join('') + '</div>' +
        '<div class="sub">' + it.desc + '</div>' +
        '<div class="listing-actions">' + actionLabels.map(function(a){
          return '<a href="' + (a.hrefFn ? a.hrefFn(it) : a.href) + '" class="' + (a.primary ? 'primary' : '') + '">' + a.label + '</a>';
        }).join('') + '</div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No results match these filters.</p>';
  }
  render();
})();
