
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
  var profileSnapshot = {};
  var selectedPrefs = { expertise:{}, stage:{}, session:{}, avail:{} };

  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    stepperFill.style.width = (((n - 1) / (totalSteps - 1)) * 100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(n === 6) renderMentorPreview();
    if(n === 7) renderMentorRequests();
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

  /* ---------- STEP 1 ---------- */
  var regForm = document.getElementById('regForm');
  regForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = regForm.querySelectorAll('.gs-field');
    var ok = true;
    ok = validateField(fields[0], fields[0].querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(fields[1], /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields[1].querySelector('input').value.trim())) && ok;
    ok = validateField(fields[2], fields[2].querySelector('input').value.trim().length > 5) && ok;
    ok = validateField(fields[3], fields[3].querySelector('select').value !== '') && ok;
    ok = validateField(fields[4], fields[4].querySelector('input').value.length >= 8) && ok;
    ok = validateField(fields[5], fields[5].querySelector('input').value === fields[4].querySelector('input').value && fields[5].querySelector('input').value.length > 0) && ok;
    if(ok) goToStep(2);
  });

  /* ---------- STEP 2 ---------- */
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
    resendBtn.disabled = true; showToast('OTP resent.');
    var seconds = 30, original = resendBtn.textContent;
    var iv = setInterval(function(){
      resendBtn.textContent = 'Resend in ' + seconds + 's'; seconds--;
      if(seconds < 0){ clearInterval(iv); resendBtn.textContent = original; resendBtn.disabled = false; }
    }, 1000);
  });

  /* ---------- Photo/cover upload ---------- */
  function wireImageUpload(labelId, isAvatar){
    var label = document.getElementById(labelId);
    if(!label) return;
    var input = label.querySelector('input[type="file"]');
    input.addEventListener('change', function(){
      var file = input.files[0];
      if(!file) return;
      var reader = new FileReader();
      reader.onload = function(e){
        if(isAvatar){ label.innerHTML = '<img src="' + e.target.result + '" alt="Photo"><input type="file" accept="image/*" style="display:none;">'; }
        else { label.style.backgroundImage = 'url(' + e.target.result + ')'; if(label.querySelector('span')) label.querySelector('span').textContent = 'Cover banner selected'; }
        wireImageUpload(labelId, isAvatar);
      };
      reader.readAsDataURL(file);
    });
  }
  wireImageUpload('avatarUpload', true);
  wireImageUpload('coverUpload', false);

  /* ---------- STEP 3 ---------- */
  var profileForm = document.getElementById('profileForm');
  profileForm.addEventListener('submit', function(e){
    e.preventDefault();
    var titleField = profileForm.querySelector('[data-field="title"]');
    var ok = validateField(titleField, titleField.querySelector('input').value.trim().length > 2);
    if(ok){ profileSnapshot = collectFieldValues(profileForm); goToStep(4); }
  });

  /* ---------- STEP 4 ---------- */
  document.querySelectorAll('.dropzone').forEach(function(zone){
    var input = zone.querySelector('input[type="file"]');
    var fileLabel = zone.querySelector('.dz-file');
    function handleFiles(files){
      if(!files || !files.length) return;
      fileLabel.textContent = '✓ ' + files[0].name;
      var status = document.getElementById('mentorVerifyStatus');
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
  document.getElementById('verifyContinueBtn').addEventListener('click', function(){ goToStep(5); });

  /* ---------- STEP 5: Preferences ---------- */
  function buildChipGroup(containerId, options, groupKey){
    var container = document.getElementById(containerId);
    options.forEach(function(opt){
      var chip = document.createElement('div');
      chip.className = 'skill-chip';
      chip.textContent = opt;
      chip.addEventListener('click', function(){
        chip.classList.toggle('selected');
        selectedPrefs[groupKey][opt] = chip.classList.contains('selected');
      });
      container.appendChild(chip);
    });
  }
  buildChipGroup('expertiseChips', ['Startup Strategy','Business Planning','Product Development','Marketing','Sales','Finance','Fundraising','Technology','Artificial Intelligence','Legal','Human Resources','Operations','Branding','Leadership','International Expansion'], 'expertise');
  buildChipGroup('stageChips', ['Idea Stage','Prototype','MVP','Early Revenue','Growth','Scaling'], 'stage');
  buildChipGroup('sessionChips', ['One-to-One','Group Mentoring','Online','Offline','Workshops','Webinars'], 'session');
  buildChipGroup('availChips', ['Weekdays','Weekends','Morning','Afternoon','Evening'], 'avail');
  document.getElementById('prefContinueBtn').addEventListener('click', function(){ goToStep(6); });

  /* ---------- STEP 6: Publish ---------- */
  function selectedList(group){
    return Object.keys(selectedPrefs[group]).filter(function(k){ return selectedPrefs[group][k]; });
  }
  function renderMentorPreview(){
    var expertise = selectedList('expertise').join(', ') || 'Not specified';
    document.getElementById('mentorPreviewContainer').innerHTML =
      '<div class="detail-header"><div class="listing-logo">' + (profileSnapshot['Founder Name'] || 'M') + '</div>' +
      '<div><h2>' + (profileSnapshot['Professional Title'] || 'Mentor Profile') + '</h2><div class="sub">' + (profileSnapshot['Current Company'] || '') + '</div></div></div>' +
      '<div class="detail-section"><h4>About</h4><p>' + (profileSnapshot['Biography'] || 'No biography added yet.') + '</p></div>' +
      '<div class="detail-section"><h4>Expertise</h4><p>' + expertise + '</p></div>' +
      '<div class="detail-section"><h4>Industries</h4><p>' + (profileSnapshot['Industries'] || 'Not specified') + '</p></div>' +
      '<div class="detail-section"><h4>Availability</h4><p>' + (selectedList('avail').join(', ') || 'Not specified') + '</p></div>';
  }
  document.getElementById('publishMentorBtn').addEventListener('click', function(){
    showToast('Your mentor profile is now live.');
    goToStep(7);
  });

  /* ---------- STEP 7: Mentorship Requests ---------- */
  var mentorRequests = [
    { founder:'Priya Sharma', startup:'Agrivo', category:'AgriTech', stage:'Seed', topic:'Fundraising Strategy', time:'Tomorrow, 4:00 PM' },
    { founder:'Jason Lee', startup:'CloudNest', category:'SaaS', stage:'MVP', topic:'Product Roadmap Review', time:'Friday, 11:00 AM' },
    { founder:'Wanjiru Kamau', startup:'EduSpark', category:'EdTech', stage:'Early Revenue', topic:'Go-to-Market Strategy', time:'Next Monday, 2:00 PM' }
  ];
  function renderMentorRequests(){
    var el = document.getElementById('mentorRequestsList');
    el.innerHTML = mentorRequests.map(function(r, idx){
      return '<div class="request-card"><div class="req-info"><h4>' + r.founder + ' — ' + r.startup + '</h4>' +
        '<p>' + r.category + ' &middot; ' + r.stage + ' &middot; Topic: ' + r.topic + ' &middot; ' + r.time + '</p></div>' +
        '<div class="req-actions">' +
          '<button type="button" class="gs-btn gs-btn-outline accept-req" data-idx="' + idx + '" style="padding:8px 14px;font-size:12px;">Accept</button>' +
          '<button type="button" class="gs-btn gs-btn-outline decline-req" data-idx="' + idx + '" style="padding:8px 14px;font-size:12px;">Decline</button>' +
        '</div></div>';
    }).join('');
    el.querySelectorAll('.accept-req').forEach(function(btn){
      btn.addEventListener('click', function(){
        var r = mentorRequests[parseInt(btn.dataset.idx, 10)];
        document.getElementById('schedulingWithText').textContent = 'Scheduling a session with ' + r.founder + ' (' + r.startup + ').';
        goToStep(8);
      });
    });
    el.querySelectorAll('.decline-req').forEach(function(btn){
      btn.addEventListener('click', function(){ showToast('Request declined.'); });
    });
  }

  /* ---------- STEP 8: Schedule ---------- */
  document.querySelectorAll('#mentorMeetingGrid .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#mentorMeetingGrid .option-chip').forEach(function(c){ c.classList.remove('selected'); });
      chip.classList.add('selected');
    });
  });
  document.getElementById('mentorScheduleForm').addEventListener('submit', function(e){
    e.preventDefault();
    showToast('Mentoring session scheduled.');
    goToStep(7);
  });

  goToStep(1);
})();
