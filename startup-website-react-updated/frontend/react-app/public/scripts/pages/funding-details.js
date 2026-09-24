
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
  var container = document.getElementById('programContainer');
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id');

  function formatAmount(p){
    if (p.amount_min && p.amount_max) return '$' + Number(p.amount_min).toLocaleString() + ' - $' + Number(p.amount_max).toLocaleString();
    if (p.amount_max) return 'Up to $' + Number(p.amount_max).toLocaleString();
    if (p.amount_min) return 'From $' + Number(p.amount_min).toLocaleString();
    return 'Amount varies';
  }

  if (!id) {
    container.innerHTML = '<p style="color:var(--muted);font-size:13px;">No program selected. Go back to <a href="/find-funding">Find Funding</a> and choose one.</p>';
  } else {
    container.innerHTML = '<p style="color:var(--muted);font-size:13px;">Loading program details...</p>';
    window.AppAPI.funding.getProgram(id).then(function(p){
      var stages = (p.eligible_stages || []).join(', ') || 'Multiple stages';
      container.innerHTML =
        '<div class="detail-header"><div class="listing-logo">' + (p.name || '').slice(0,2).toUpperCase() + '</div>' +
        '<div><h2>' + p.name + '</h2><div class="sub">' + (p.industry_focus || 'All Industries') + ' &middot; ' + (p.funding_type || '') + '</div></div></div>' +
        '<div class="listing-meta" style="margin-bottom:20px;"><span>Funding: ' + formatAmount(p) + '</span><span>Stage: ' + stages + '</span><span>Deadline: ' + (p.deadline || 'Rolling') + '</span></div>' +
        '<div class="detail-section"><h4>Program Overview</h4><p>' + (p.description || '') + '</p></div>' +
        '<div class="detail-section"><h4>Eligible Stages</h4><p>' + stages + '</p></div>' +
        '<div class="detail-section"><h4>Country / Region</h4><p>' + (p.country || 'Global') + '</p></div>' +
        '<div class="detail-section"><h4>FAQ</h4><p>Have questions? Reach out through the Contact page and our funding team will follow up.</p></div>';

      var applyLink = document.getElementById('applyLink');
      if (applyLink) applyLink.href = '/apply-funding?program=' + p.id;
    }).catch(function(){
      container.innerHTML = '<p style="color:var(--muted);font-size:13px;">Unable to load this program. It may no longer be available.</p>';
    });
  }
})();
