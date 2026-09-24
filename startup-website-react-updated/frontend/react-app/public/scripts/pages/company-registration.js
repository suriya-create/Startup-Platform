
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
  var totalSteps = 7;
  var stepEls = document.querySelectorAll('.gs-step');
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepperFill = document.getElementById('stepperFill');
  var formData = {};
  var teamMembers = [];
  var selectedEmployment = null;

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

  /* STEP 1 */
  var orgForm = document.getElementById('orgForm');
  orgForm.addEventListener('submit', function(e){
    e.preventDefault();
    var nameField = orgForm.querySelector('[data-field="companyName"]');
    var emailField = orgForm.querySelector('[data-field="email"]');
    var mobileField = orgForm.querySelector('[data-field="mobile"]');
    var ok = true;
    ok = validateField(nameField, nameField.querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(emailField, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.querySelector('input').value.trim())) && ok;
    ok = validateField(mobileField, mobileField.querySelector('input').value.trim().length > 5) && ok;
    if(ok){ formData.org = collectFieldValues(orgForm); goToStep(2); }
  });

  /* STEP 2 */
  document.querySelectorAll('.dropzone').forEach(function(zone){
    var input = zone.querySelector('input[type="file"]');
    var fileLabel = zone.querySelector('.dz-file');
    function handleFiles(files){
      if(!files || !files.length) return;
      fileLabel.textContent = '✓ ' + files[0].name;
      var status = document.getElementById('companyVerifyStatus');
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

  /* STEP 3 */
  document.getElementById('bizProfileForm').addEventListener('submit', function(e){
    e.preventDefault();
    formData.bizProfile = collectFieldValues(document.getElementById('bizProfileForm'));
    goToStep(4);
  });

  /* STEP 4 */
  document.querySelectorAll('#employmentTypeGrid .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      chip.classList.toggle('selected');
    });
  });
  document.getElementById('hiringPrefForm').addEventListener('submit', function(e){
    e.preventDefault();
    formData.hiringPrefs = collectFieldValues(document.getElementById('hiringPrefForm'));
    var types = Array.prototype.map.call(document.querySelectorAll('#employmentTypeGrid .option-chip.selected'), function(c){ return c.dataset.value; });
    formData.hiringPrefs['Work Type'] = types.join(', ') || 'Not specified';
    goToStep(5);
  });

  /* STEP 5: Team */
  var teamList = document.getElementById('teamList');
  var memberForm = document.getElementById('memberForm');
  document.getElementById('showAddMember').addEventListener('click', function(){
    memberForm.style.display = 'grid';
    document.getElementById('showAddMember').style.display = 'none';
  });
  document.getElementById('cancelMember').addEventListener('click', function(){
    memberForm.style.display = 'none';
    document.getElementById('showAddMember').style.display = 'flex';
  });
  function renderTeam(){
    teamList.innerHTML = teamMembers.map(function(m, idx){
      var initials = m.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2).toUpperCase() || '?';
      return '<div class="team-member-card"><div class="team-member-avatar">' + initials + '</div>' +
        '<div class="team-member-info"><h4>' + m.name + '</h4><p>' + (m.position || 'Team Member') + '</p></div>' +
        '<div class="team-member-actions"><button type="button" class="remove-member" data-idx="' + idx + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M6 18L18 6"/></svg></button></div></div>';
    }).join('');
    teamList.querySelectorAll('.remove-member').forEach(function(btn){
      btn.addEventListener('click', function(){ teamMembers.splice(parseInt(btn.dataset.idx, 10), 1); renderTeam(); });
    });
  }
  document.getElementById('saveMember').addEventListener('click', function(){
    var name = document.getElementById('mfName').value.trim();
    if(!name){ showToast('Please enter a name.'); return; }
    teamMembers.push({ name: name, position: document.getElementById('mfPosition').value.trim() });
    renderTeam();
    memberForm.style.display = 'none';
    document.getElementById('showAddMember').style.display = 'flex';
    document.getElementById('mfName').value = '';
    document.getElementById('mfPosition').value = '';
    document.getElementById('mfExperience').value = '';
  });
  document.getElementById('teamContinueBtn').addEventListener('click', function(){ goToStep(6); });

  /* STEP 6: Review */
  function reviewBlock(title, panelStep, data){
    var rows = Object.keys(data).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + data[k] + '</span></div>';
    }).join('') || '<div class="review-row"><span class="k">No details added</span></div>';
    return '<div class="review-block"><div class="review-block-head"><h4>' + title + '</h4>' +
      '<button type="button" class="review-edit" data-step="' + panelStep + '">Edit <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg></button></div>' + rows + '</div>';
  }
  function buildReview(){
    var container = document.getElementById('reviewContainer');
    var teamData = {};
    teamMembers.forEach(function(m, i){ teamData['Member ' + (i+1)] = m.name + (m.position ? ' — ' + m.position : ''); });
    container.innerHTML =
      reviewBlock('Organization Details', 1, formData.org || {}) +
      reviewBlock('Business Profile', 3, formData.bizProfile || {}) +
      reviewBlock('Hiring Preferences', 4, formData.hiringPrefs || {}) +
      reviewBlock('Team (' + teamMembers.length + ')', 5, teamData);
    container.querySelectorAll('.review-edit').forEach(function(btn){
      btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.step, 10)); });
    });
  }
  document.getElementById('completeRegBtn').addEventListener('click', function(){ goToStep(7); });

  goToStep(1);
})();
