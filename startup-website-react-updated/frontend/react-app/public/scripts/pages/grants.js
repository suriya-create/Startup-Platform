(function(){
  var filterGroups = [{"key": "type", "label": "Grant Type", "options": ["Government", "Innovation", "Research", "Women Founder", "Student"]}];
  var items = [{"name": "National Innovation Grant", "subtitle": "Government-backed grant", "desc": "Supporting technology-driven startups solving national priority challenges.", "tags": ["Government", "Up to $100,000"], "filters": {"type": "Government"}}, {"name": "Women Founders Grant", "subtitle": "Grant for women-led startups", "desc": "Non-dilutive funding to support women entrepreneurs.", "tags": ["Women Founder", "Up to $50,000"], "filters": {"type": "Women Founder"}}, {"name": "Student Startup Grant", "subtitle": "Grant for student entrepreneurs", "desc": "Helping students turn campus projects into real startups.", "tags": ["Student", "Up to $10,000"], "filters": {"type": "Student"}}, {"name": "Deep Research Grant", "subtitle": "R&D focused grant", "desc": "Funding for startups conducting significant original research.", "tags": ["Research", "Up to $75,000"], "filters": {"type": "Research"}}];
  var actionLabels = [{label:"Learn More",hrefFn:function(it){ return 'grant-details.html?id=301'; }},{label:"Save",href:"#"},{label:"Apply Now",primary:true,hrefFn:function(it){ return 'apply-funding.html?program=' + encodeURIComponent(it.name); }}];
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
