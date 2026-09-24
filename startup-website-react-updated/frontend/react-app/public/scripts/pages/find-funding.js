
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
  var savedSet = {};
  var programs = [];
  var listEl = document.getElementById('fundingListings');

  // Maps this page's filter chip values to the real backend field names/choices
  // (FundingProgram.funding_type, industry_focus, eligible_stages).
  var TYPE_MAP = {
    'Angel Investment': 'angel', 'Venture Capital': 'venture_capital', 'Grant': 'grant',
    'Loan': 'loan', 'Accelerator Program': 'accelerator', 'Sponsorship': 'sponsorship'
  };

  function formatAmount(p){
    if (p.amount_min && p.amount_max) return '$' + Number(p.amount_min).toLocaleString() + ' - $' + Number(p.amount_max).toLocaleString();
    if (p.amount_max) return 'Up to $' + Number(p.amount_max).toLocaleString();
    if (p.amount_min) return 'From $' + Number(p.amount_min).toLocaleString();
    return 'Amount varies';
  }

  function render(){
    listEl.innerHTML = '<p style="color:var(--muted);font-size:13px;">Loading funding programs...</p>';

    var query = {};
    if (activeFilters.type) query.funding_type = TYPE_MAP[activeFilters.type] || activeFilters.type;
    if (activeFilters.industry) query.industry_focus = activeFilters.industry;
    if (activeFilters.country) query.country = activeFilters.country;
    if (activeFilters.search) query.search = activeFilters.search;

    window.AppAPI.funding.listPrograms(query).then(function(data){
      programs = (data && data.results) || data || [];
      // Stage/equity chips aren't distinct backend fields; apply them client-side
      // against eligible_stages / funding_type until the API exposes them directly.
      var filtered = programs.filter(function(p){
        if (activeFilters.stage && (p.eligible_stages || []).indexOf(activeFilters.stage) === -1 && (p.eligible_stages || []).length) return false;
        if (activeFilters.equity){
          var isEquity = ['angel', 'venture_capital', 'accelerator'].indexOf(p.funding_type) !== -1;
          if (activeFilters.equity === 'Equity' && !isEquity) return false;
          if (activeFilters.equity === 'Non-Equity' && isEquity) return false;
        }
        return true;
      });

      listEl.innerHTML = filtered.map(function(p){
        var saved = savedSet[p.id];
        return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + (p.name || '').slice(0,2).toUpperCase() + '</div>' +
          '<div class="listing-info"><h4>' + p.name + '</h4><div class="sub">' + (p.funding_type || '') + ' &middot; ' + (p.country || 'Global') + '</div></div></div>' +
          '<div class="listing-meta"><span>' + formatAmount(p) + '</span><span>' + (p.industry_focus || 'All Industries') + '</span><span>Deadline: ' + (p.deadline || 'Rolling') + '</span></div>' +
          '<div class="sub">' + (p.description || '').slice(0, 160) + '</div>' +
          '<div class="listing-actions">' +
            '<a href="/funding-details?id=' + p.id + '">View Opportunity</a>' +
            '<button type="button" class="save-funding ' + (saved ? 'active-state' : '') + '" data-id="' + p.id + '">' + (saved ? 'Saved ✓' : 'Save Opportunity') + '</button>' +
            '<a href="/apply-funding?program=' + p.id + '" class="primary">Apply Now</a>' +
          '</div></div>';
      }).join('') || '<p style="color:var(--muted);font-size:13px;">No funding programs match these filters.</p>';

      listEl.querySelectorAll('.save-funding').forEach(function(btn){
        btn.addEventListener('click', function(){
          var id = btn.dataset.id;
          savedSet[id] = !savedSet[id];
          render();
        });
      });
    }).catch(function(){
      listEl.innerHTML = '<p style="color:var(--muted);font-size:13px;">Unable to load funding programs. Please try again.</p>';
    });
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
