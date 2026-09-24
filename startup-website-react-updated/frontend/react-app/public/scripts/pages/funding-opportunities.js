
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
  var filterGroups = [{"key": "type", "label": "Program Type", "options": ["Accelerator", "Incubator", "Pitch Event", "Competition"]}];
  var items = [{"name": "Innovation Accelerator", "subtitle": "12-week accelerator program", "desc": "Helping startups accelerate product development, market expansion, and customer acquisition.", "tags": ["Accelerator", "Up to $1M"], "filters": {"type": "Accelerator"}}, {"name": "Startup Pitch Challenge", "subtitle": "Annual national pitch competition", "desc": "Present your business idea to investors, mentors, and industry experts.", "tags": ["Competition", "Prize funding"], "filters": {"type": "Competition"}}, {"name": "NextGen Incubator", "subtitle": "6-month incubation program", "desc": "Workspace, mentorship, and seed capital for early-stage founders.", "tags": ["Incubator", "Workspace + Funding"], "filters": {"type": "Incubator"}}, {"name": "Investor Meet & Connect", "subtitle": "Quarterly pitch event", "desc": "Meet active investors and pitch your startup directly.", "tags": ["Pitch Event", "Networking"], "filters": {"type": "Pitch Event"}}];
  var actionLabels = [{label:"View Details",hrefFn:function(it){ return 'funding-details.html?id=101'; }},{label:"Apply Now",primary:true,hrefFn:function(it){ return 'apply-funding.html?program=' + encodeURIComponent(it.name); }}];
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
