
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
  var professionals = {
    '101':'Sophia Carter', '102':'Daniel Morgan', '103':'Olivia Bennett'
  };
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id') || '101';
  var name = professionals[id] || 'this professional';
  document.getElementById('hiringHeadline').textContent = 'Hire ' + name;
  document.getElementById('sentSubtitle').textContent = 'Your hiring request has been sent to ' + name + '. They will review your request and respond soon.';

  var totalSteps = 5;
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
    if(n === 4) buildReview();
  }
  document.querySelectorAll('[data-back]').forEach(function(btn){
    btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.back, 10)); });
  });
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

  var projectForm = document.getElementById('projectForm');
  projectForm.addEventListener('submit', function(e){
    e.preventDefault();
    var titleField = projectForm.querySelector('[data-field="projectTitle"]');
    var ok = validateField(titleField, titleField.querySelector('input').value.trim().length > 1);
    if(ok){ formData.project = collectFieldValues(projectForm); goToStep(2); }
  });

  var budgetForm = document.getElementById('budgetForm');
  budgetForm.addEventListener('submit', function(e){
    e.preventDefault();
    var amountField = budgetForm.querySelector('[data-field="budgetAmount"]');
    var ok = validateField(amountField, amountField.querySelector('input').value.trim().length > 0);
    if(ok){
      formData.budget = collectFieldValues(budgetForm);
      formData.budget['Budget Type'] = document.getElementById('budgetType').value;
      goToStep(3);
    }
  });

  document.getElementById('timelineForm').addEventListener('submit', function(e){
    e.preventDefault();
    formData.timeline = collectFieldValues(document.getElementById('timelineForm'));
    goToStep(4);
  });

  function reviewBlock(title, data){
    var rows = Object.keys(data).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + data[k] + '</span></div>';
    }).join('') || '<div class="review-row"><span class="k">No details added</span></div>';
    return '<div class="review-block"><div class="review-block-head"><h4>' + title + '</h4></div>' + rows + '</div>';
  }
  function buildReview(){
    document.getElementById('reviewContainer').innerHTML =
      reviewBlock('Hiring', { 'Professional': name }) +
      reviewBlock('Project Information', formData.project || {}) +
      reviewBlock('Budget', formData.budget || {}) +
      reviewBlock('Timeline', formData.timeline || {});
  }
  document.getElementById('sendRequestBtn').addEventListener('click', function(){ goToStep(5); });

  goToStep(1);
})();
