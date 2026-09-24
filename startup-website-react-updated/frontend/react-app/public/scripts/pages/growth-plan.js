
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
  var totalSteps = 10;
  var stepEls = document.querySelectorAll('.gs-step');
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepperFill = document.getElementById('stepperFill');
  var formData = {};

  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    stepperFill.style.width = (((n - 1) / (totalSteps - 1)) * 100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(n === 10) buildReview();
  }
  document.querySelectorAll('[data-back]').forEach(function(btn){
    btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.back, 10)); });
  });
  var toastEl = document.getElementById('gsToast');
  var toastTimer;
  function showToast(msg){
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2400);
  }
  function validateField(fieldEl, isValid){ fieldEl.classList.toggle('invalid', !isValid); return isValid; }
  function collectFieldValues(formEl){
    var data = {};
    formEl.querySelectorAll('.gs-field').forEach(function(f){
      var input = f.querySelector('input,select,textarea');
      if(!input) return;
      var label = f.querySelector('label');
      var key = label ? label.textContent.trim() : input.name;
      if(input.value && input.value.trim()) data[key] = input.value.trim();
    });
    return data;
  }

  var formsByStep = {
    1: { id:'startupSelectForm', key:'startup', requiredField:'startupName' },
    2: { id:'statusForm', key:'status' },
    3: { id:'objectivesForm', key:'objectives' },
    4: { id:'expansionForm', key:'expansion' },
    5: { id:'hiringForm', key:'hiring' },
    6: { id:'revenueTargetForm', key:'revenueTargets' },
    7: { id:'fundingGoalsForm', key:'fundingGoals', requiredField:'investmentRequired' },
    8: { id:'milestonesForm', key:'milestones' },
    9: { id:'roadmapForm', key:'roadmap' }
  };

  Object.keys(formsByStep).forEach(function(stepStr){
    var step = parseInt(stepStr, 10);
    var conf = formsByStep[step];
    var form = document.getElementById(conf.id);
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ok = true;
      if(conf.requiredField){
        var field = form.querySelector('[data-field="' + conf.requiredField + '"]');
        var input = field.querySelector('input');
        ok = validateField(field, input.value.trim().length > 0);
      }
      if(ok){
        formData[conf.key] = collectFieldValues(form);
        goToStep(step + 1);
      }
    });
  });

  function reviewBlock(title, data){
    var rows = Object.keys(data).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + data[k] + '</span></div>';
    }).join('') || '<div class="review-row"><span class="k">No details added</span></div>';
    return '<div class="review-block"><div class="review-block-head"><h4>' + title + '</h4></div>' + rows + '</div>';
  }
  function buildReview(){
    var container = document.getElementById('reviewContainer');
    container.innerHTML =
      reviewBlock('Startup', formData.startup || {}) +
      reviewBlock('Current Business Status', formData.status || {}) +
      reviewBlock('Growth Objectives', formData.objectives || {}) +
      reviewBlock('Market Expansion', formData.expansion || {}) +
      reviewBlock('Hiring Plan', formData.hiring || {}) +
      reviewBlock('Revenue Targets', formData.revenueTargets || {}) +
      reviewBlock('Funding Goals', formData.fundingGoals || {}) +
      reviewBlock('Milestones', formData.milestones || {}) +
      reviewBlock('Growth Roadmap', formData.roadmap || {});
  }
  document.getElementById('submitGrowthBtn').addEventListener('click', function(){
    showToast('Growth plan submitted successfully.');
    setTimeout(function(){ window.AppAPI.navigate('/founder-dashboard'); }, 1200);
  });

  goToStep(1);
})();
