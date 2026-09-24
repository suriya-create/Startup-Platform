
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
  var startups = {'201':{name:'AI Productivity Platform',funding:'$500,000'},'202':{name:'Smart Agriculture Startup',funding:'$1.2 Million'},'203':{name:'Digital Health Platform',funding:'$2 Million'}};
  var params = new URLSearchParams(window.location.search);
  var startupId = params.get('startup') || '203';
  var s = startups[startupId] || startups['203'];
  document.getElementById('investHeadline').textContent = 'Invest in ' + s.name;
  var investAmount = '';
  document.getElementById('summaryContainer').innerHTML =
    '<div class="detail-header"><div class="listing-logo">' + s.name.slice(0,2).toUpperCase() + '</div><div><h2>' + s.name + '</h2><div class="sub">Seeking ' + s.funding + '</div></div></div>' +
    '<div class="detail-section"><h4>Investment Summary</h4><p>You are about to begin the investment process for ' + s.name + '. The next steps will guide you through choosing your investment amount and reviewing the agreement.</p></div>';

  var totalSteps = 4;
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepEls = document.querySelectorAll('.gs-step');
  var stepperFill = document.getElementById('stepperFill');
  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(st){ var sn=parseInt(st.dataset.step,10); st.classList.toggle('active', sn===n); st.classList.toggle('done', sn<n); });
    stepperFill.style.width = (((n-1)/(totalSteps-1))*100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
  }
  document.querySelectorAll('[data-back]').forEach(function(btn){ btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.back,10)); }); });
  document.getElementById('summaryContinueBtn').addEventListener('click', function(){ goToStep(2); });
  document.getElementById('amountForm').addEventListener('submit', function(e){
    e.preventDefault();
    var field = this.querySelector('[data-field="amount"]');
    var input = field.querySelector('input');
    var ok = input.value.trim().length>0;
    field.classList.toggle('invalid', !ok);
    if(ok){ investAmount = input.value.trim(); goToStep(3); }
  });
  document.getElementById('completeInvestBtn').addEventListener('click', function(){
    var checked = document.getElementById('agreeTerms').checked;
    var err = document.getElementById('agreeError');
    if(!checked){ err.style.display = 'block'; return; }
    err.style.display = 'none';
    document.getElementById('investConfirmText').textContent = 'Your investment of ' + investAmount + ' in ' + s.name + ' has been confirmed.';
    goToStep(4);
  });
  goToStep(1);
})();
