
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
  var totalSteps = 6;
  var currentStep = 1;
  var selectedRole = null;

  var roleLabels = {
    founder:'Startup Founder', professional:'Professional', findwork:'Find Work',
    hire:'Hire Talent', investor:'Investor', mentor:'Mentor', sponsor:'Sponsor', community:'Community Member'
  };
  var roleDashboard = {
    founder:'/dashboard/founder', professional:'/dashboard/professional', findwork:'/dashboard/professional',
    hire:'/dashboard/business', investor:'/dashboard/investor', mentor:'/dashboard/mentor',
    sponsor:'/dashboard/sponsor', community:'/dashboard/community'
  };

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
    if(n === 5) buildRoleFields();
    if(n === 6) runSuccessSequence();
  }

  document.querySelectorAll('[data-back]').forEach(function(btn){
    btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.back, 10)); });
  });

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('gsToast');
  var toastTimer;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- STEP 1: Role selection ---------- */
  var roleCards = document.querySelectorAll('.role-card');
  roleCards.forEach(function(card){
    card.addEventListener('click', function(){
      roleCards.forEach(function(c){ c.classList.remove('selected'); });
      card.classList.add('selected');
      selectedRole = card.dataset.role;
      if(selectedRole === 'founder'){
        setTimeout(function(){ window.AppAPI.navigate('/founder-application'); }, 260);
      } else if(selectedRole === 'professional'){
        setTimeout(function(){ window.AppAPI.navigate('/professional-application'); }, 260);
      } else if(selectedRole === 'findwork'){
        setTimeout(function(){ window.AppAPI.navigate('/find-work-role'); }, 260);
      } else if(selectedRole === 'hire'){
        setTimeout(function(){ window.AppAPI.navigate('/hire-talent-role'); }, 260);
      } else if(selectedRole === 'investor'){
        setTimeout(function(){ window.AppAPI.navigate('/investor-onboarding'); }, 260);
      } else if(selectedRole === 'mentor'){
        setTimeout(function(){ window.AppAPI.navigate('/mentor-onboarding'); }, 260);
      } else if(selectedRole === 'sponsor'){
        setTimeout(function(){ window.AppAPI.navigate('/sponsor-onboarding'); }, 260);
      } else if(selectedRole === 'community'){
        setTimeout(function(){ window.AppAPI.navigate('/community-onboarding'); }, 260);
      } else {
        setTimeout(function(){ goToStep(2); }, 260);
      }
    });
  });

  /* ---------- Generic field validation helper ---------- */
  function validateField(fieldEl, isValid){
    fieldEl.classList.toggle('invalid', !isValid);
    return isValid;
  }

  /* ---------- STEP 2: Create Account ---------- */
  var accountForm = document.getElementById('accountForm');
  accountForm.addEventListener('submit', function(e){
    e.preventDefault();
    var ok = true;
    var fields = accountForm.querySelectorAll('.gs-field');
    var fullName = fields[0].querySelector('input');
    var email = fields[1].querySelector('input');
    var pass = fields[2].querySelector('input');
    var confirm = fields[3].querySelector('input');
    var country = fields[4].querySelector('select');

    ok = validateField(fields[0], fullName.value.trim().length > 1) && ok;
    ok = validateField(fields[1], /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) && ok;
    ok = validateField(fields[2], pass.value.length >= 8) && ok;
    ok = validateField(fields[3], confirm.value === pass.value && confirm.value.length > 0) && ok;
    ok = validateField(fields[4], country.value !== '') && ok;

    var termsBox = document.getElementById('agreeTerms');
    var termsError = document.getElementById('termsError');
    if(!termsBox.checked){ termsError.style.display = 'block'; ok = false; }
    else{ termsError.style.display = 'none'; }

    if(ok) goToStep(3);
  });

  /* ---------- STEP 3: Verify ---------- */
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
    if(code.length === 6){
      codeError.style.display = 'none';
      goToStep(4);
    } else {
      codeError.style.display = 'block';
    }
  });
  var resendBtn = document.getElementById('resendBtn');
  resendBtn.addEventListener('click', function(){
    resendBtn.disabled = true;
    showToast('Verification code resent to your email.');
    var seconds = 30;
    var original = resendBtn.textContent;
    var iv = setInterval(function(){
      resendBtn.textContent = 'Resend in ' + seconds + 's';
      seconds--;
      if(seconds < 0){
        clearInterval(iv);
        resendBtn.textContent = original;
        resendBtn.disabled = false;
      }
    }, 1000);
  });

  /* ---------- STEP 4: Profile photo/cover previews ---------- */
  function wireUpload(labelId, isAvatar){
    var label = document.getElementById(labelId);
    var input = label.querySelector('input[type="file"]');
    input.addEventListener('change', function(){
      var file = input.files[0];
      if(!file) return;
      var reader = new FileReader();
      reader.onload = function(e){
        if(isAvatar){
          label.innerHTML = '<img src="' + e.target.result + '" alt="Profile photo"><input type="file" accept="image/*" style="display:none;">';
        } else {
          label.style.backgroundImage = 'url(' + e.target.result + ')';
          label.querySelector('span').textContent = 'Cover image selected';
        }
        wireUpload(labelId, isAvatar);
      };
      reader.readAsDataURL(file);
    });
  }
  wireUpload('avatarUpload', true);
  wireUpload('coverUpload', false);

  var profileForm = document.getElementById('profileForm');
  profileForm.addEventListener('submit', function(e){
    e.preventDefault();
    var headlineField = profileForm.querySelector('[data-field="headline"]');
    var headline = headlineField.querySelector('input');
    var ok = validateField(headlineField, headline.value.trim().length > 2);
    if(ok) goToStep(5);
  });

  /* ---------- STEP 5: Dynamic role setup fields ---------- */
  var roleFieldsMap = {
    founder: [
      ['text','Startup Name'], ['text','Business Category'],
      ['select','Startup Stage', ['Idea','MVP','Early Revenue','Growth','Scaling']],
      ['textarea','Business Idea'], ['textarea','Problem'], ['textarea','Solution'],
      ['text','Target Market'], ['text','Funding Needed'], ['text','Team Size']
    ],
    professional: [
      ['text','Skills'], ['text','Experience (years)'], ['url','Portfolio'],
      ['text','Services Offered'], ['select','Availability', ['Full-time','Part-time','Freelance','Not available']],
      ['text','Hourly Rate'], ['text','Languages']
    ],
    findwork: [
      ['text','Job Preferences'], ['text','Preferred Location'],
      ['select','Work Type', ['Full-time','Remote','Contract','Internship','Freelance']],
      ['file','Resume Upload'],
      ['select','Experience Level', ['Entry Level','Mid Level','Senior Level','Executive']]
    ],
    hire: [
      ['text','Company Name'], ['text','Industry'],
      ['select','Company Size', ['1-10','11-50','51-200','201-1000','1000+']],
      ['textarea','Hiring Needs']
    ],
    investor: [
      ['text','Investment Interests'], ['text','Preferred Industries'],
      ['select','Investment Stage', ['Idea','Seed','Series A','Series B+','Growth']],
      ['text','Minimum Investment'], ['text','Maximum Investment']
    ],
    mentor: [
      ['text','Expertise'], ['text','Experience (years)'], ['text','Industries'],
      ['text','Available Hours / Week'],
      ['select','Mentoring Type', ['One-on-one','Group Sessions','Both']]
    ],
    sponsor: [
      ['text','Organization'], ['text','Sponsorship Interests'],
      ['text','Budget'], ['textarea','Programs Supported']
    ],
    community: [
      ['text','Primary Interests'], ['text','Skills you can share'],
      ['textarea','What are you hoping to find in the community?']
    ]
  };

  function buildRoleFields(){
    var role = selectedRole || 'community';
    var fields = roleFieldsMap[role] || roleFieldsMap.community;
    document.getElementById('roleSetupTitle').textContent =
      (roleLabels[role] || 'Your') + ' Setup';
    document.getElementById('roleSetupSubtitle').textContent =
      'A few details specific to your role as a ' + (roleLabels[role] || 'community member') + '.';

    var container = document.getElementById('roleFieldsContainer');
    container.innerHTML = '';
    fields.forEach(function(f){
      var type = f[0], label = f[1], options = f[2];
      var wrap = document.createElement('div');
      wrap.className = 'gs-field' + (type === 'textarea' ? ' full' : '');
      var labelEl = document.createElement('label');
      labelEl.textContent = label;
      wrap.appendChild(labelEl);
      var inputEl;
      if(type === 'select'){
        inputEl = document.createElement('select');
        var blank = document.createElement('option');
        blank.value = ''; blank.textContent = 'Select ' + label.toLowerCase();
        inputEl.appendChild(blank);
        options.forEach(function(o){
          var opt = document.createElement('option');
          opt.textContent = o;
          inputEl.appendChild(opt);
        });
      } else if(type === 'textarea'){
        inputEl = document.createElement('textarea');
        inputEl.placeholder = 'Tell us about your ' + label.toLowerCase() + '...';
      } else if(type === 'file'){
        var fileWrap = document.createElement('label');
        fileWrap.className = 'cover-upload';
        fileWrap.style.height = '54px';
        fileWrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 15V3m0 0L8 7m4-4l4 4"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg><span>Click to upload (' + label + ')</span>';
        var fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.pdf,.doc,.docx';
        fileInput.style.display = 'none';
        fileInput.addEventListener('change', function(){
          if(fileInput.files[0]) fileWrap.querySelector('span').textContent = fileInput.files[0].name;
        });
        fileWrap.appendChild(fileInput);
        wrap.appendChild(fileWrap);
        container.appendChild(wrap);
        return;
      } else {
        inputEl = document.createElement('input');
        inputEl.type = type;
        inputEl.placeholder = 'Enter ' + label.toLowerCase();
      }
      wrap.appendChild(inputEl);
      container.appendChild(wrap);
    });
  }

  document.getElementById('roleForm').addEventListener('submit', function(e){
    e.preventDefault();
    goToStep(6);
  });

  /* ---------- STEP 6: Success + mock redirect ---------- */
  function runSuccessSequence(){
    var role = selectedRole || 'community';
    var dash = roleDashboard[role] || '/dashboard/community';
    var text = document.getElementById('redirectText');
    var goBtn = document.getElementById('goDashboardBtn');
    text.textContent = 'Redirecting to ' + dash + ' ...';
    goBtn.setAttribute('title', dash);
  }

  goToStep(1);
})();
