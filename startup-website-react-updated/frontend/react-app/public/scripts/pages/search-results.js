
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
  var params = new URLSearchParams(window.location.search);
  var query = (params.get('q') || '').toLowerCase();
  var activeFilters = {};

  var input = document.getElementById('resultsSearchInput');
  input.value = params.get('q') || '';
  document.getElementById('resultsSearchBtn').addEventListener('click', function(){
    window.AppAPI.navigate('/search-results?q=' + encodeURIComponent(input.value.trim()));
  });
  input.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); document.getElementById('resultsSearchBtn').click(); }
  });

  var allResults = [
    { type:'Professional', name:'Sophia Carter', title:'Senior UI/UX Designer', category:'Design', experience:'Senior', location:'Remote', rating:4.9, availability:'Available Now', tags:['Figma','Branding','Design Systems'] },
    { type:'Professional', name:'Daniel Morgan', title:'Senior Full Stack Developer', category:'Development', experience:'Senior', location:'Remote', rating:4.9, availability:'Available Now', tags:['React','Django','Python'] },
    { type:'Professional', name:'Olivia Bennett', title:'Digital Marketing Strategist', category:'Marketing', experience:'Mid', location:'Remote', rating:4.8, availability:'Available Now', tags:['SEO','Google Ads','Analytics'] },
    { type:'Service', name:'Landing Page Design', title:'UI/UX Design Service', category:'Design', experience:'Mid', location:'Remote', rating:4.7, availability:'Available Now', tags:['Figma','Web Design'] },
    { type:'Skill', name:'React.js Development', title:'In-demand technical skill', category:'Development', experience:'Senior', location:'Remote', rating:4.8, availability:'Available Now', tags:['React','JavaScript'] },
    { type:'Company', name:'Nexora Labs', title:'Technology Company hiring on Startup', category:'Development', experience:'Mid', location:'Onsite', rating:4.6, availability:'Available Now', tags:['Hiring','SaaS'] },
    { type:'Project', name:'E-Commerce Redesign', title:'Open project seeking a designer', category:'Design', experience:'Mid', location:'Remote', rating:4.5, availability:'Available Now', tags:['E-commerce','UI/UX'] }
  ];

  function render(){
    var filtered = allResults.filter(function(r){
      if(query && (r.name + ' ' + r.title + ' ' + r.tags.join(' ')).toLowerCase().indexOf(query) === -1) return false;
      if(activeFilters.category && r.category !== activeFilters.category) return false;
      if(activeFilters.experience && r.experience !== activeFilters.experience) return false;
      if(activeFilters.location && r.location !== activeFilters.location) return false;
      if(activeFilters.availability && r.availability !== activeFilters.availability) return false;
      if(activeFilters.rating && r.rating < 4.5) return false;
      return true;
    });
    document.getElementById('resultsTitle').textContent = query ? 'Results for "' + params.get('q') + '"' : 'Search Results';
    document.getElementById('resultsSubtitle').textContent = filtered.length + ' result' + (filtered.length !== 1 ? 's' : '') + ' found across professionals, skills, services, companies, and projects.';

    var list = document.getElementById('resultsList');
    list.innerHTML = filtered.map(function(r){
      return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + r.name.slice(0,2).toUpperCase() + '</div>' +
        '<div class="listing-info"><h4>' + r.name + '</h4><div class="sub">' + r.title + '</div></div></div>' +
        '<div class="listing-meta"><span>' + r.type + '</span><span>' + r.category + '</span><span>★ ' + r.rating + '</span><span>' + r.location + '</span></div>' +
        '<div class="sub">' + r.tags.join(', ') + '</div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No results found. Try a different search or clear filters.</p>';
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
