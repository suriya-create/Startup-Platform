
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
  var totalSteps = 12;
  var stepEls = document.querySelectorAll('.gs-step');
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepperFill = document.getElementById('stepperFill');
  var formData = {};
  var uploadedDocs = {};

  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    stepperFill.style.width = (((n - 1) / (totalSteps - 1)) * 100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(n === 12) buildReview();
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

  var logoLabel = document.getElementById('logoUpload');
  var logoInput = logoLabel.querySelector('input[type="file"]');
  logoInput.addEventListener('change', function(){
    var file = logoInput.files[0];
    if(!file) return;
    var reader = new FileReader();
    reader.onload = function(e){ logoLabel.innerHTML = '<img src="' + e.target.result + '" alt="Logo"><input type="file" accept="image/*" style="display:none;">'; };
    reader.readAsDataURL(file);
  });

  var formsByStep = {
    1: { id:'bizInfoForm', key:'bizInfo', requiredField:'businessName' },
    2: { id:'founderInfoForm', key:'founders', requiredField:'founderName' },
    3: { id:'problemForm', key:'problem', requiredField:'problem', isTextarea:true },
    4: { id:'solutionForm', key:'solution', requiredField:'solution', isTextarea:true },
    5: { id:'marketForm', key:'market' },
    6: { id:'modelForm', key:'model' },
    7: { id:'revenueForm', key:'revenue' },
    8: { id:'competitorForm', key:'competitors' },
    9: { id:'marketingForm', key:'marketing' },
    10: { id:'fundingReqForm', key:'funding', requiredField:'fundingNeeded' }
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
        var input = conf.isTextarea ? field.querySelector('textarea') : field.querySelector('input');
        ok = validateField(field, input.value.trim().length > 1);
      }
      if(ok){
        formData[conf.key] = collectFieldValues(form);
        goToStep(step + 1);
      }
    });
  });

  document.querySelectorAll('.dropzone').forEach(function(zone){
    var input = zone.querySelector('input[type="file"]');
    var fileLabel = zone.querySelector('.dz-file');
    function handleFiles(files){
      if(!files || !files.length) return;
      var names = Array.prototype.map.call(files, function(f){ return f.name; }).join(', ');
      fileLabel.textContent = '✓ ' + names;
      uploadedDocs[zone.dataset.doc] = names;
    }
    input.addEventListener('change', function(){ handleFiles(input.files); });
    zone.addEventListener('dragover', function(e){ e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', function(){ zone.classList.remove('dragover'); });
    zone.addEventListener('drop', function(e){
      e.preventDefault(); zone.classList.remove('dragover');
      if(e.dataTransfer.files.length){ input.files = e.dataTransfer.files; handleFiles(e.dataTransfer.files); }
    });
  });
  document.getElementById('docsContinueBtn').addEventListener('click', function(){ goToStep(12); });

  function reviewBlock(title, data){
    var rows = Object.keys(data).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + data[k] + '</span></div>';
    }).join('') || '<div class="review-row"><span class="k">No details added</span></div>';
    return '<div class="review-block"><div class="review-block-head"><h4>' + title + '</h4></div>' + rows + '</div>';
  }
  function buildReview(){
    var container = document.getElementById('reviewContainer');
    container.innerHTML =
      reviewBlock('Business Information', formData.bizInfo || {}) +
      reviewBlock('Founder Information', formData.founders || {}) +
      reviewBlock('Problem', formData.problem || {}) +
      reviewBlock('Solution', formData.solution || {}) +
      reviewBlock('Target Market', formData.market || {}) +
      reviewBlock('Business Model', formData.model || {}) +
      reviewBlock('Revenue Model', formData.revenue || {}) +
      reviewBlock('Competitor Analysis', formData.competitors || {}) +
      reviewBlock('Marketing Strategy', formData.marketing || {}) +
      reviewBlock('Funding Requirement', formData.funding || {}) +
      reviewBlock('Uploaded Documents', uploadedDocs);
  }
  document.getElementById('submitPlanBtn').addEventListener('click', function(){
    showToast('Business plan submitted successfully.');
    setTimeout(function(){ window.AppAPI.navigate('/founder-dashboard'); }, 1200);
  });

  goToStep(1);
})();
