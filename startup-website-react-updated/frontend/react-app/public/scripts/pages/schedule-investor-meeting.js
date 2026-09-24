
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
  var startups = {'201':{name:'AI Productivity Platform',founder:'Arjun Mehta'},'202':{name:'Smart Agriculture Startup',founder:'Wanjiru Kamau'},'203':{name:'Digital Health Platform',founder:'Aisha Khan'}};
  var params = new URLSearchParams(window.location.search);
  var startupId = params.get('startup') || '202';
  var s = startups[startupId] || startups['202'];
  document.getElementById('meetingHeadline').textContent = 'Schedule a Meeting — ' + s.name;
  document.getElementById('founderInfoContainer').innerHTML =
    '<div class="detail-header"><div class="listing-logo">' + s.founder.split(' ').map(function(w){return w[0];}).join('') + '</div><div><h2>' + s.founder + '</h2><div class="sub">Founder, ' + s.name + '</div></div></div>' +
    '<div class="detail-section"><h4>About the Meeting</h4><p>You are requesting a meeting with ' + s.founder + ' to discuss investment in ' + s.name + '.</p></div>';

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
  document.getElementById('infoContinueBtn').addEventListener('click', function(){ goToStep(2); });
  document.getElementById('dateForm').addEventListener('submit', function(e){
    e.preventDefault();
    var field = this.querySelector('[data-field="date"]');
    var ok = field.querySelector('input').value.trim().length>0;
    field.classList.toggle('invalid', !ok);
    if(ok) goToStep(3);
  });
  document.getElementById('timeForm').addEventListener('submit', function(e){
    e.preventDefault();
    var field = this.querySelector('[data-field="time"]');
    var ok = field.querySelector('input').value.trim().length>0;
    field.classList.toggle('invalid', !ok);
    if(ok){
      document.getElementById('confirmText').textContent = 'Your meeting with ' + s.founder + ' about ' + s.name + ' has been scheduled.';
      goToStep(4);
    }
  });
  goToStep(1);
})();
