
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
  var preselectedProgram = params.get('program') || '';
  var totalSteps = 7;
  var stepEls = document.querySelectorAll('.gs-step');
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepperFill = document.getElementById('stepperFill');
  var formData = {};
  var resolvedProgramId = preselectedProgram || null;
  var resolvedStartupId = null;
  var pitchDeckFile = null;

  // preselectedProgram is a real FundingProgram id (passed as ?program=<id> from
  // Find Funding / Funding Details). Resolve it to show the real program name.
  if (preselectedProgram && window.AppAPI) {
    window.AppAPI.funding.getProgram(preselectedProgram).then(function(p){
      document.getElementById('programInput').value = p.name;
      document.getElementById('programHeadline').textContent = 'Apply to ' + p.name;
    }).catch(function(){
      document.getElementById('programHeadline').textContent = 'Select Funding Program';
    });
  }

  // The application must be linked to one of the applicant's startups.
  // Populate resolvedStartupId once auth state and startups are available.
  var startupNoticeEl = document.getElementById('bizInfoForm');
  if (window.AppAPI) {
    var currentUser = window.AppAPI.auth.getUser();
    if (currentUser) {
      window.AppAPI.startup.listMyStartups(currentUser.id).then(function(startups){
        if (startups.length) {
          resolvedStartupId = startups[0].id;
        } else if (startupNoticeEl) {
          var notice = document.createElement('div');
          notice.className = 'gs-error show';
          notice.style.display = 'block';
          notice.style.marginBottom = '12px';
          notice.textContent = 'You don\'t have a startup profile yet — create one first, then come back to finish this application.';
          startupNoticeEl.prepend(notice);
        }
      });
    }
  }

  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    stepperFill.style.width = (((n - 1) / (totalSteps - 1)) * 100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(n === 6) buildReview();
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

  var programForm = document.getElementById('programForm');
  programForm.addEventListener('submit', function(e){
    e.preventDefault();
    var field = programForm.querySelector('[data-field="programName"]');
    var ok = validateField(field, field.querySelector('input').value.trim().length > 1);
    if(ok){ formData.program = collectFieldValues(programForm); goToStep(2); }
  });

  document.querySelectorAll('.dropzone').forEach(function(zone){
    var input = zone.querySelector('input[type="file"]');
    var fileLabel = zone.querySelector('.dz-file');
    function handleFiles(files){
      if(!files || !files.length) return;
      fileLabel.textContent = '✓ ' + files[0].name;
      if (zone.dataset.doc === 'pitchDeck') pitchDeckFile = files[0];
      var status = document.getElementById('fundingVerifyStatus');
      if(status){ status.textContent = 'Verified'; status.className = 'status-badge approved'; }
    }
    input.addEventListener('change', function(){ handleFiles(input.files); });
    zone.addEventListener('dragover', function(e){ e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', function(){ zone.classList.remove('dragover'); });
    zone.addEventListener('drop', function(e){
      e.preventDefault(); zone.classList.remove('dragover');
      if(e.dataTransfer.files.length){ input.files = e.dataTransfer.files; handleFiles(e.dataTransfer.files); }
    });
  });
  document.getElementById('verifyContinueBtn').addEventListener('click', function(){ goToStep(3); });

  var bizInfoForm = document.getElementById('bizInfoForm');
  bizInfoForm.addEventListener('submit', function(e){
    e.preventDefault();
    var field = bizInfoForm.querySelector('[data-field="startupName"]');
    var ok = validateField(field, field.querySelector('input').value.trim().length > 1);
    if(ok){ formData.business = collectFieldValues(bizInfoForm); goToStep(4); }
  });

  document.getElementById('deckContinueBtn').addEventListener('click', function(){ goToStep(5); });

  var requestForm = document.getElementById('requestForm');
  requestForm.addEventListener('submit', function(e){
    e.preventDefault();
    var field = requestForm.querySelector('[data-field="amountRequested"]');
    var ok = validateField(field, field.querySelector('input').value.trim().length > 0);
    if(ok){ formData.request = collectFieldValues(requestForm); goToStep(6); }
  });

  function reviewBlock(title, data){
    var rows = Object.keys(data).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + data[k] + '</span></div>';
    }).join('') || '<div class="review-row"><span class="k">No details added</span></div>';
    return '<div class="review-block"><div class="review-block-head"><h4>' + title + '</h4></div>' + rows + '</div>';
  }
  function buildReview(){
    document.getElementById('reviewContainer').innerHTML =
      reviewBlock('Program', formData.program || {}) +
      reviewBlock('Business Information', formData.business || {}) +
      reviewBlock('Funding Request', formData.request || {});
  }
  var submitBtn = document.getElementById('submitAppBtn');
  submitBtn.addEventListener('click', function(){
    if (!resolvedProgramId) {
      showToast('Please start this application from a specific program on Find Funding.');
      return;
    }
    if (!resolvedStartupId) {
      showToast('You need a startup profile before you can submit this application.');
      return;
    }
    var amountRaw = (formData.request && formData.request['Funding Amount Requested']) || '';
    var amount = parseFloat(amountRaw.replace(/[^0-9.]/g, ''));
    if (!amount) {
      showToast('Enter a valid funding amount before submitting.');
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    window.AppAPI.funding.applyToProgram({
      program: resolvedProgramId,
      startup: resolvedStartupId,
      amountRequested: amount,
      useOfFunds: (formData.request && formData.request['Use of Funds']) || '',
      pitchDeckFile: pitchDeckFile,
    }).then(function(){
      goToStep(7);
    }).catch(function(err){
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Application';
      var msg = (err && err.data && (err.data.detail || Object.values(err.data)[0])) || 'Could not submit your application. Please try again.';
      showToast(Array.isArray(msg) ? msg[0] : msg);
    });
  });

  goToStep(1);
})();
