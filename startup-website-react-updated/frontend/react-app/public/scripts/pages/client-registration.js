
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
  var totalSteps = 8;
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
    if(n === 7) buildReview();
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

  /* STEP 1 */
  var personalForm = document.getElementById('personalForm');
  personalForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = personalForm.querySelectorAll('.gs-field');
    var ok = true;
    ok = validateField(fields[0], fields[0].querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(fields[1], /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields[1].querySelector('input').value.trim())) && ok;
    ok = validateField(fields[2], fields[2].querySelector('input').value.trim().length > 5) && ok;
    ok = validateField(fields[3], fields[3].querySelector('select').value !== '') && ok;
    ok = validateField(fields[4], fields[4].querySelector('input').value.length >= 8) && ok;
    ok = validateField(fields[5], fields[5].querySelector('input').value === fields[4].querySelector('input').value && fields[5].querySelector('input').value.length > 0) && ok;
    if(ok){ formData.personal = collectFieldValues(personalForm); goToStep(2); }
  });

  /* STEP 2 */
  var codeInputs = document.querySelectorAll('.code-inputs input');
  codeInputs.forEach(function(inp, idx){
    inp.addEventListener('input', function(){
      inp.value = inp.value.replace(/[^0-9]/g, '');
      if(inp.value && idx < codeInputs.length - 1) codeInputs[idx+1].focus();
    });
    inp.addEventListener('keydown', function(e){ if(e.key === 'Backspace' && !inp.value && idx > 0) codeInputs[idx-1].focus(); });
  });
  document.getElementById('verifyBtn').addEventListener('click', function(){
    var code = Array.prototype.map.call(codeInputs, function(i){ return i.value; }).join('');
    var codeError = document.getElementById('codeError');
    if(code.length === 6){ codeError.style.display = 'none'; goToStep(3); } else { codeError.style.display = 'block'; }
  });
  var resendBtn = document.getElementById('resendBtn');
  resendBtn.addEventListener('click', function(){
    resendBtn.disabled = true; showToast('Code resent.');
    var seconds = 30, original = resendBtn.textContent;
    var iv = setInterval(function(){
      resendBtn.textContent = 'Resend in ' + seconds + 's'; seconds--;
      if(seconds < 0){ clearInterval(iv); resendBtn.textContent = original; resendBtn.disabled = false; }
    }, 1000);
  });

  var avatarLabel = document.getElementById('avatarUpload');
  var avatarInput = avatarLabel.querySelector('input[type="file"]');
  avatarInput.addEventListener('change', function(){
    var file = avatarInput.files[0];
    if(!file) return;
    var reader = new FileReader();
    reader.onload = function(e){ avatarLabel.innerHTML = '<img src="' + e.target.result + '" alt="Photo"><input type="file" accept="image/*" style="display:none;">'; };
    reader.readAsDataURL(file);
  });

  /* STEP 3 */
  document.getElementById('profileForm').addEventListener('submit', function(e){
    e.preventDefault();
    formData.profile = collectFieldValues(document.getElementById('profileForm'));
    goToStep(4);
  });

  /* STEP 4 */
  var projectForm = document.getElementById('projectForm');
  document.getElementById('saveDraft1').addEventListener('click', function(){ showToast('Draft saved.'); });
  projectForm.addEventListener('submit', function(e){
    e.preventDefault();
    var titleField = projectForm.querySelector('[data-field="projectTitle"]');
    var ok = validateField(titleField, titleField.querySelector('input').value.trim().length > 1);
    if(ok){ formData.project = collectFieldValues(projectForm); goToStep(5); }
  });

  /* STEP 5 */
  var budgetForm = document.getElementById('budgetForm');
  budgetForm.addEventListener('submit', function(e){
    e.preventDefault();
    var amountField = budgetForm.querySelector('[data-field="budgetAmount"]');
    var ok = validateField(amountField, amountField.querySelector('input').value.trim().length > 0);
    if(ok){
      formData.budget = collectFieldValues(budgetForm);
      formData.budget['Budget Type'] = document.getElementById('budgetType').value;
      goToStep(6);
    }
  });

  /* STEP 6 */
  document.getElementById('timelineForm').addEventListener('submit', function(e){
    e.preventDefault();
    formData.timeline = collectFieldValues(document.getElementById('timelineForm'));
    goToStep(7);
  });

  /* STEP 7: Review */
  function reviewBlock(title, panelStep, data){
    var rows = Object.keys(data).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + data[k] + '</span></div>';
    }).join('') || '<div class="review-row"><span class="k">No details added</span></div>';
    return '<div class="review-block"><div class="review-block-head"><h4>' + title + '</h4>' +
      '<button type="button" class="review-edit" data-step="' + panelStep + '">Edit <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg></button></div>' + rows + '</div>';
  }
  function buildReview(){
    var container = document.getElementById('reviewContainer');
    container.innerHTML =
      reviewBlock('Profile Details', 3, formData.profile || {}) +
      reviewBlock('Project Information', 4, formData.project || {}) +
      reviewBlock('Budget', 5, formData.budget || {}) +
      reviewBlock('Timeline', 6, formData.timeline || {});
    container.querySelectorAll('.review-edit').forEach(function(btn){
      btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.step, 10)); });
    });
  }
  document.getElementById('publishProjectBtn').addEventListener('click', function(){ goToStep(8); });

  goToStep(1);
})();
