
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
  var totalSteps = 11;
  var currentStep = 1;
  var teamMembers = [];
  var uploadedDocs = {};

  var stepEls = document.querySelectorAll('.gs-step');
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepperFill = document.getElementById('stepperFill');

  function goToStep(n){
    currentStep = n;
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    var pct = ((n - 1) / (totalSteps - 1)) * 100;
    stepperFill.style.width = pct + '%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(n === 10) buildReview();
  }

  document.querySelectorAll('[data-back]').forEach(function(btn){
    btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.back, 10)); });
  });

  /* ---------- Social login (Google/GitHub/LinkedIn) ---------- */
  var oauthButtons = {
    oauthGoogleBtn: { provider: 'google', label: 'Google' },
    oauthGithubBtn: { provider: 'github', label: 'GitHub' },
    oauthLinkedinBtn: { provider: 'linkedin', label: 'LinkedIn' },
  };
  Object.keys(oauthButtons).forEach(function(btnId){
    var btn = document.getElementById(btnId);
    if (!btn) return;
    var cfg = oauthButtons[btnId];
    btn.addEventListener('click', function(){
      if (!window.AppAPI || !window.AppAPI.apiBaseUrl) {
        showToast('The app is still loading — please wait a moment and try again.');
        return;
      }
      document.querySelectorAll('.gs-social button').forEach(function(b){ b.disabled = true; });
      var labelEl = btn.querySelector('.oauth-label');
      if (labelEl) labelEl.textContent = 'Connecting to ' + cfg.label + '...';
      // Real OAuth requires leaving the SPA for the provider's actual login page —
      // this full navigation is intentional, not a stray reload.
      window.location.href = window.AppAPI.apiBaseUrl + '/auth/oauth/' + cfg.provider + '/login/';
    });
  });

  // Handle the handoff after returning from a provider's OAuth flow (see OAuthCallback.jsx).
  var oauthError = sessionStorage.getItem('oauthError');
  var oauthSkipToStep = sessionStorage.getItem('oauthSkipToStep');
  if (oauthError) {
    sessionStorage.removeItem('oauthError');
    showToast(oauthError);
  }
  if (oauthSkipToStep) {
    sessionStorage.removeItem('oauthSkipToStep');
    goToStep(parseInt(oauthSkipToStep, 10));
  }

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('gsToast');
  var toastTimer;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2600);
  }

  function validateField(fieldEl, isValid){
    fieldEl.classList.toggle('invalid', !isValid);
    return isValid;
  }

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
  var formData = {};

  /* ---------- STEP 1: Registration ---------- */
  var regForm = document.getElementById('regForm');
  var registeredEmail = '';
  regForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = regForm.querySelectorAll('.gs-field');
    var fullName = fields[0].querySelector('input');
    var email = fields[1].querySelector('input');
    var mobile = fields[2].querySelector('input');
    var country = fields[3].querySelector('select');
    var pass = fields[4].querySelector('input');
    var confirm = fields[5].querySelector('input');
    var ok = true;
    ok = validateField(fields[0], fullName.value.trim().length > 1) && ok;
    ok = validateField(fields[1], /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) && ok;
    ok = validateField(fields[2], mobile.value.trim().length > 5) && ok;
    ok = validateField(fields[3], country.value !== '') && ok;
    ok = validateField(fields[4], pass.value.length >= 8) && ok;
    ok = validateField(fields[5], confirm.value === pass.value && confirm.value.length > 0) && ok;
    if(!ok) return;

    formData.registration = collectFieldValues(regForm);
    var submitBtn = regForm.querySelector('button[type="submit"]');

    if (!window.AppAPI || !window.AppAPI.auth) {
      showToast('The app is still loading — please wait a moment and try again.');
      console.error('[founder-application] window.AppAPI not ready yet.');
      return;
    }

    submitBtn.disabled = true;
    window.AppAPI.auth.register({
      email: email.value.trim(),
      password: pass.value,
      confirmPassword: confirm.value,
      fullName: fullName.value.trim(),
      phoneNumber: mobile.value.trim(),
      role: 'founder',
      country: country.value,
    }).then(function(user){
      registeredEmail = email.value.trim();
      submitBtn.disabled = false;
      if (user && user.emailSent === false) {
        showToast('Account created, but we could not send the email. Use Resend Code on the next step.');
      }
      goToStep(2);
    }).catch(function(err){
      submitBtn.disabled = false;
      console.error('[founder-application] registration failed:', err);
      var fieldErrors = err && err.data && typeof err.data === 'object' ? err.data : null;
      var firstFieldError = fieldErrors && Object.values(fieldErrors)[0];
      var msg = (Array.isArray(firstFieldError) ? firstFieldError[0] : firstFieldError)
        || (err && err.message)
        || 'Could not create your account.';
      showToast(msg);
    });
  });

  /* ---------- STEP 2: Verify ---------- */
  var codeInputs = document.querySelectorAll('.code-inputs input');
  codeInputs.forEach(function(inp, idx){
    inp.addEventListener('input', function(){
      inp.value = inp.value.replace(/[^0-9]/g, '');
      if(inp.value && idx < codeInputs.length - 1) codeInputs[idx+1].focus();
    });
    inp.addEventListener('keydown', function(e){
      if(e.key === 'Backspace' && !inp.value && idx > 0) codeInputs[idx-1].focus();
    });
  });
  document.getElementById('verifyBtn').addEventListener('click', function(){
    var code = Array.prototype.map.call(codeInputs, function(i){ return i.value; }).join('');
    var codeError = document.getElementById('codeError');
    if(code.length !== 6){ codeError.style.display = 'block'; return; }
    codeError.style.display = 'none';
    window.AppAPI.auth.verifyOTP({ email: registeredEmail, code: code, purpose: 'email_verify' })
      .then(function(){ goToStep(3); })
      .catch(function(err){
        codeError.textContent = (err && err.data && err.data.detail) || 'Invalid or expired code.';
        codeError.style.display = 'block';
      });
  });
  var resendBtn = document.getElementById('resendBtn');
  resendBtn.addEventListener('click', function(){
    resendBtn.disabled = true;
    window.AppAPI.auth.requestOTP({ email: registeredEmail, purpose: 'email_verify' })
      .then(function(res){ showToast((res && res.detail) || 'A new verification code has been sent.'); })
      .catch(function(err){
        var msg = (err && err.data && err.data.detail) || 'Could not resend the code. Please try again.';
        showToast(msg);
      });
    var seconds = 30, original = resendBtn.textContent;
    var iv = setInterval(function(){
      resendBtn.textContent = 'Resend in ' + seconds + 's';
      seconds--;
      if(seconds < 0){ clearInterval(iv); resendBtn.textContent = original; resendBtn.disabled = false; }
    }, 1000);
  });

  /* ---------- Photo/logo/cover upload previews ---------- */
  function wireImageUpload(labelId, isAvatar){
    var label = document.getElementById(labelId);
    if(!label) return;
    var input = label.querySelector('input[type="file"]');
    input.addEventListener('change', function(){
      var file = input.files[0];
      if(!file) return;
      var reader = new FileReader();
      reader.onload = function(e){
        if(isAvatar){
          label.innerHTML = '<img src="' + e.target.result + '" alt="Photo"><input type="file" accept="image/*" style="display:none;">';
        } else {
          label.style.backgroundImage = 'url(' + e.target.result + ')';
          if(label.querySelector('span')) label.querySelector('span').textContent = 'Cover image selected';
        }
        wireImageUpload(labelId, isAvatar);
      };
      reader.readAsDataURL(file);
    });
  }
  wireImageUpload('avatarUpload', true);
  wireImageUpload('coverUpload', false);
  wireImageUpload('logoUpload', true);

  /* ---------- STEP 3: Founder Profile ---------- */
  var createdProfileId = null;
  var profileForm = document.getElementById('profileForm');
  profileForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = profileForm.querySelectorAll('.gs-field');
    var ok = true;
    ok = validateField(fields[0], fields[0].querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(fields[1], fields[1].querySelector('input').value.trim().length > 2) && ok;
    if(!ok) return;

    var vals = collectFieldValues(profileForm);
    formData.profile = vals;
    var submitBtn = profileForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    var skillsRaw = vals['Skills'] || '';
    window.AppAPI.profiles.createProfile({
      headline: vals['Professional Headline'] || '',
      bio: vals['Bio'] || '',
      location: vals['Location'] || '',
      website: vals['Website'] || '',
      linkedinUrl: vals['LinkedIn'] || '',
      skills: skillsRaw ? skillsRaw.split(',').map(function(s){ return s.trim(); }).filter(Boolean) : [],
      experienceYears: parseInt(vals['Experience'], 10) || 0,
    }).then(function(profile){
      createdProfileId = profile.id;
      submitBtn.disabled = false;
      goToStep(4);
    }).catch(function(err){
      submitBtn.disabled = false;
      var msg = (err && err.data && (err.data.detail || Object.values(err.data)[0])) || 'Could not save your profile.';
      showToast(Array.isArray(msg) ? msg[0] : msg);
    });
  });

  /* ---------- STEP 4: Startup Registration ---------- */
  var createdStartupId = null;
  var startupForm = document.getElementById('startupForm');
  var STAGE_MAP = { 'Idea': 'idea', 'MVP': 'mvp', 'Early Revenue': 'early_revenue', 'Growth': 'growth', 'Scaling': 'scaling' };
  startupForm.addEventListener('submit', function(e){
    e.preventDefault();
    var nameField = startupForm.querySelector('[data-field="startupName"]');
    var ok = validateField(nameField, nameField.querySelector('input').value.trim().length > 1);
    if(!ok) return;

    var vals = collectFieldValues(startupForm);
    formData.startup = vals;
    var submitBtn = startupForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    window.AppAPI.startup.createStartup({
      name: vals['Startup Name'],
      industry: vals['Industry'] || '',
      business_category: vals['Business Category'] || '',
      stage: STAGE_MAP[vals['Startup Stage']] || 'idea',
      website: vals['Company Website'] || '',
      founded_year: parseInt(vals['Founded Year'], 10) || null,
      team_size: parseInt(vals['Team Size'], 10) || 1,
      headquarters: vals['Headquarters'] || '',
    }).then(function(startup){
      createdStartupId = startup.id;
      submitBtn.disabled = false;
      goToStep(5);
    }).catch(function(err){
      submitBtn.disabled = false;
      var msg = (err && err.data && (err.data.detail || Object.values(err.data)[0])) || 'Could not register your startup.';
      showToast(Array.isArray(msg) ? msg[0] : msg);
    });
  });

  /* ---------- STEP 5: Business Information ---------- */
  var businessInfoForm = document.getElementById('businessInfoForm');
  businessInfoForm.addEventListener('submit', function(e){
    e.preventDefault();
    var problemField = businessInfoForm.querySelector('[data-field="problem"]');
    var solutionField = businessInfoForm.querySelector('[data-field="solution"]');
    var ok = true;
    ok = validateField(problemField, problemField.querySelector('textarea').value.trim().length > 3) && ok;
    ok = validateField(solutionField, solutionField.querySelector('textarea').value.trim().length > 3) && ok;
    if(ok){ formData.businessInfo = collectFieldValues(businessInfoForm); goToStep(6); }
  });

  /* ---------- STEP 6: Business Plan (creates the real BusinessPlan row) ---------- */
  var createdPlanId = null;
  var planForm = document.getElementById('planForm');
  planForm.addEventListener('submit', function(e){
    e.preventDefault();
    var planVals = collectFieldValues(planForm);
    formData.plan = planVals;
    var bi = formData.businessInfo || {};
    var submitBtn = planForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    window.AppAPI.startup.createBusinessPlan({
      startup: createdStartupId,
      vision: bi['Startup Vision'] || '',
      mission: bi['Startup Mission'] || '',
      problem_statement: bi['Problem Statement'] || '',
      solution: bi['Solution'] || '',
      target_market: bi['Target Market'] || '',
      business_model: bi['Business Model'] || '',
      revenue_model: bi['Revenue Model'] || '',
      competitor_analysis: planVals['Competitor Analysis'] || bi['Competitive Advantage'] || '',
      marketing_strategy: planVals['Marketing Strategy'] || '',
    }).then(function(plan){
      createdPlanId = plan.id;
      submitBtn.disabled = false;
      showToast('Business plan saved.');
      goToStep(7);
    }).catch(function(err){
      submitBtn.disabled = false;
      var msg = (err && err.data && (err.data.detail || Object.values(err.data)[0])) || 'Could not save your business plan.';
      showToast(Array.isArray(msg) ? msg[0] : msg);
    });
  });

  /* ---------- STEP 7: Team Details ---------- */
  var teamList = document.getElementById('teamList');
  var memberForm = document.getElementById('memberForm');
  document.getElementById('showAddMember').addEventListener('click', function(){
    memberForm.style.display = 'grid';
    document.getElementById('showAddMember').style.display = 'none';
  });
  document.getElementById('cancelMember').addEventListener('click', function(){
    memberForm.style.display = 'none';
    document.getElementById('showAddMember').style.display = 'flex';
    clearMemberForm();
  });
  function clearMemberForm(){
    ['mfName','mfPosition','mfExperience','mfSkills','mfLinkedin'].forEach(function(id){
      document.getElementById(id).value = '';
    });
    delete memberForm.dataset.editIndex;
    document.getElementById('saveMember').textContent = 'Add Member';
  }
  function renderTeam(){
    teamList.innerHTML = '';
    teamMembers.forEach(function(m, idx){
      var initials = m.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2).toUpperCase() || '?';
      var card = document.createElement('div');
      card.className = 'team-member-card';
      card.innerHTML =
        '<div class="team-member-avatar">' + initials + '</div>' +
        '<div class="team-member-info"><h4>' + m.name + '</h4><p>' + (m.position || 'Team Member') + (m.experience ? ' &middot; ' + m.experience : '') + '</p></div>' +
        '<div class="team-member-actions">' +
          '<button type="button" class="edit-member" data-idx="' + idx + '" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg></button>' +
          '<button type="button" class="remove-member" data-idx="' + idx + '" aria-label="Remove"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M6 18L18 6"/></svg></button>' +
        '</div>';
      teamList.appendChild(card);
    });
    teamList.querySelectorAll('.remove-member').forEach(function(btn){
      btn.addEventListener('click', function(){
        teamMembers.splice(parseInt(btn.dataset.idx, 10), 1);
        renderTeam();
      });
    });
    teamList.querySelectorAll('.edit-member').forEach(function(btn){
      btn.addEventListener('click', function(){
        var idx = parseInt(btn.dataset.idx, 10);
        var m = teamMembers[idx];
        document.getElementById('mfName').value = m.name;
        document.getElementById('mfPosition').value = m.position;
        document.getElementById('mfExperience').value = m.experience;
        document.getElementById('mfSkills').value = m.skills;
        document.getElementById('mfLinkedin').value = m.linkedin;
        memberForm.dataset.editIndex = idx;
        document.getElementById('saveMember').textContent = 'Save Changes';
        memberForm.style.display = 'grid';
        document.getElementById('showAddMember').style.display = 'none';
      });
    });
  }
  document.getElementById('saveMember').addEventListener('click', function(){
    var name = document.getElementById('mfName').value.trim();
    if(!name){ showToast('Please enter the team member\'s name.'); return; }
    var member = {
      name: name,
      position: document.getElementById('mfPosition').value.trim(),
      experience: document.getElementById('mfExperience').value.trim(),
      skills: document.getElementById('mfSkills').value.trim(),
      linkedin: document.getElementById('mfLinkedin').value.trim()
    };
    var editIdx = memberForm.dataset.editIndex;
    if(editIdx !== undefined && editIdx !== ''){
      teamMembers[parseInt(editIdx, 10)] = member;
    } else {
      teamMembers.push(member);
    }
    renderTeam();
    memberForm.style.display = 'none';
    document.getElementById('showAddMember').style.display = 'flex';
    clearMemberForm();
  });
  document.getElementById('teamContinueBtn').addEventListener('click', function(){
    if(!teamMembers.length){ goToStep(8); return; }
    var btn = document.getElementById('teamContinueBtn');
    btn.disabled = true;
    Promise.all(teamMembers.map(function(m){
      return window.AppAPI.startup.createTeamMember({
        startup: createdStartupId,
        name: m.name,
        position: m.position || '',
        skills: m.skills ? String(m.skills).split(',').map(function(s){ return s.trim(); }).filter(Boolean) : [],
        linkedin_url: m.linkedin || '',
      });
    })).then(function(){
      btn.disabled = false;
      goToStep(8);
    }).catch(function(err){
      btn.disabled = false;
      var msg = (err && err.data && (err.data.detail || Object.values(err.data)[0])) || 'Could not save one or more team members.';
      showToast(Array.isArray(msg) ? msg[0] : msg);
    });
  });

  /* ---------- STEP 8: Funding Requirements ---------- */
  var fundingForm = document.getElementById('fundingForm');
  fundingForm.addEventListener('submit', function(e){
    e.preventDefault();
    var field = fundingForm.querySelector('[data-field="fundingRequired"]');
    var ok = validateField(field, field.querySelector('input').value.trim().length > 0);
    if(!ok) return;

    var vals = collectFieldValues(fundingForm);
    formData.funding = vals;
    var submitBtn = fundingForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    var fundingNeeded = parseFloat((vals['Funding Required'] || '').replace(/[^0-9.]/g, '')) || 0;
    window.AppAPI.startup.updateBusinessPlan(createdPlanId, { funding_needed: fundingNeeded })
      .then(function(){ submitBtn.disabled = false; goToStep(9); })
      .catch(function(){ submitBtn.disabled = false; goToStep(9); }); // non-blocking: funding amount is a nice-to-have on the plan record
  });

  /* ---------- STEP 9: Document uploads (drag & drop) ---------- */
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
      e.preventDefault();
      zone.classList.remove('dragover');
      if(e.dataTransfer.files.length){ input.files = e.dataTransfer.files; handleFiles(e.dataTransfer.files); }
    });
  });
  document.getElementById('docsContinueBtn').addEventListener('click', function(){ goToStep(10); });

  /* ---------- STEP 10: Review ---------- */
  function reviewBlock(title, panelStep, data){
    var rows = Object.keys(data).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + data[k] + '</span></div>';
    }).join('');
    if(!rows) rows = '<div class="review-row"><span class="k">No details added</span></div>';
    return '<div class="review-block"><div class="review-block-head"><h4>' + title + '</h4>' +
      '<button type="button" class="review-edit" data-step="' + panelStep + '">Edit <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg></button></div>' +
      rows + '</div>';
  }
  function buildReview(){
    var container = document.getElementById('reviewContainer');
    var html = '';
    html += reviewBlock('Founder Profile', 3, formData.profile || {});
    html += reviewBlock('Startup Details', 4, formData.startup || {});
    html += reviewBlock('Business Information', 5, formData.businessInfo || {});
    html += reviewBlock('Business Plan', 6, formData.plan || {});

    var teamData = {};
    teamMembers.forEach(function(m, i){ teamData['Member ' + (i+1)] = m.name + (m.position ? ' — ' + m.position : ''); });
    html += reviewBlock('Team (' + teamMembers.length + ')', 7, teamData);

    html += reviewBlock('Funding Request', 8, formData.funding || {});

    var docData = {};
    Object.keys(uploadedDocs).forEach(function(k){ docData[k] = uploadedDocs[k]; });
    html += reviewBlock('Uploaded Documents', 9, docData);

    container.innerHTML = html;
    container.querySelectorAll('.review-edit').forEach(function(btn){
      btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.step, 10)); });
    });
  }

  document.getElementById('submitAppBtn').addEventListener('click', function(){
    var btn = document.getElementById('submitAppBtn');
    btn.disabled = true;
    btn.textContent = 'Submitting...';
    window.AppAPI.startup.updateStartup(createdStartupId, { is_published: true })
      .then(function(){ goToStep(11); })
      .catch(function(err){
        btn.disabled = false;
        btn.textContent = 'Submit Application';
        var msg = (err && err.data && (err.data.detail || Object.values(err.data)[0])) || 'Could not submit your application. Please try again.';
        showToast(Array.isArray(msg) ? msg[0] : msg);
      });
  });

  goToStep(1);
})();
