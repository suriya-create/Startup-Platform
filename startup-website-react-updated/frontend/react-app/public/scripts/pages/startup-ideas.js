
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
  var categories = ['New Business Ideas','Growth Business Ideas','Technology Ideas','Social Impact Ideas','AI Startups','FinTech','HealthTech','EdTech'];
  var catGrid = document.getElementById('ideaCatGrid');
  var activeCategory = null;
  categories.forEach(function(cat){
    var card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.6 4.6L18 9l-4.4 1.4L12 15l-1.6-4.6L6 9l4.4-1.4L12 3z"/></svg></div><h4>' + cat + '</h4><p>Browse ideas</p>';
    card.addEventListener('click', function(){
      catGrid.querySelectorAll('.cat-card').forEach(function(c){ c.classList.remove('selected'); });
      card.classList.add('selected');
      activeCategory = cat;
      render();
    });
    catGrid.appendChild(card);
  });

  var activeFilters = {};
  var ideas = [
    { name:'Agrivo', industry:'AI', stage:'Idea', founder:'Meera Nair', summary:'AI-powered crop monitoring for small farmers.', category:'AI Startups' },
    { name:'PayNest', industry:'FinTech', stage:'Growth', founder:'Carlos Rivera', summary:'Embedded payments infrastructure for SMBs.', category:'FinTech' },
    { name:'MediTrack', industry:'HealthTech', stage:'Idea', founder:'Aisha Khan', summary:'Remote patient monitoring platform.', category:'HealthTech' },
    { name:'EduSpark', industry:'EdTech', stage:'Idea', founder:'Tom Becker', summary:'Personalized AI tutoring for K-12 students.', category:'EdTech' },
    { name:'GreenLoop', industry:'AI', stage:'Growth', founder:'Wanjiru Kamau', summary:'Circular economy marketplace for recycled materials.', category:'Social Impact Ideas' },
    { name:'CodeCraft', industry:'AI', stage:'Idea', founder:'Daniel Morgan', summary:'AI pair-programming assistant for junior developers.', category:'Technology Ideas' }
  ];
  var listEl = document.getElementById('ideaListings');
  function render(){
    var filtered = ideas.filter(function(idea){
      if(activeCategory && idea.category !== activeCategory) return false;
      if(activeFilters.industry && idea.industry !== activeFilters.industry) return false;
      if(activeFilters.stage && idea.stage !== activeFilters.stage) return false;
      return true;
    });
    listEl.innerHTML = filtered.map(function(idea){
      return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + idea.name.slice(0,2).toUpperCase() + '</div>' +
        '<div class="listing-info"><h4>' + idea.name + '</h4><div class="sub">' + idea.founder + '</div></div></div>' +
        '<div class="listing-meta"><span>' + idea.industry + '</span><span>' + idea.stage + ' Stage</span><span>' + idea.category + '</span></div>' +
        '<div class="sub">' + idea.summary + '</div>' +
        '<div class="listing-actions"><button type="button">Like</button><button type="button">Comment</button><button type="button">Share</button><button type="button" class="primary">Save</button></div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No ideas match these filters.</p>';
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
