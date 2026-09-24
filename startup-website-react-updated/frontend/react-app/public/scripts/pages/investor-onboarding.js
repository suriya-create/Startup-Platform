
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
  var activeFilters = {};
  var currentStartup = null;
  var selectedPrefs = { industry:{}, stage:{}, range:{} };

  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    stepperFill.style.width = (((n - 1) / (totalSteps - 1)) * 100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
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

  /* ---------- STEP 1: Registration ---------- */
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

  /* ---------- STEP 2: Verify ---------- */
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

  /* ---------- Avatar upload ---------- */
  var avatarLabel = document.getElementById('avatarUpload');
  var avatarInput = avatarLabel.querySelector('input[type="file"]');
  avatarInput.addEventListener('change', function(){
    var file = avatarInput.files[0];
    if(!file) return;
    var reader = new FileReader();
    reader.onload = function(e){
      avatarLabel.innerHTML = '<img src="' + e.target.result + '" alt="Photo"><input type="file" accept="image/*" style="display:none;">';
    };
    reader.readAsDataURL(file);
  });

  /* ---------- STEP 3: Profile ---------- */
  var profileForm = document.getElementById('profileForm');
  profileForm.addEventListener('submit', function(e){
    e.preventDefault();
    var typeField = profileForm.querySelector('[data-field="investorType"]');
    var ok = validateField(typeField, typeField.querySelector('select').value !== '');
    if(ok) goToStep(4);
  });

  /* ---------- STEP 4: KYC ---------- */
  document.querySelectorAll('.dropzone').forEach(function(zone){
    var input = zone.querySelector('input[type="file"]');
    var fileLabel = zone.querySelector('.dz-file');
    function handleFiles(files){
      if(!files || !files.length) return;
      fileLabel.textContent = '✓ ' + files[0].name;
      var status = document.getElementById('kycStatus');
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
  document.getElementById('kycContinueBtn').addEventListener('click', function(){ goToStep(5); });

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
  buildChipGroup('industryChips', ['Artificial Intelligence','FinTech','HealthTech','EdTech','AgriTech','SaaS','E-commerce','Manufacturing','Renewable Energy','Robotics','Cybersecurity','Logistics','Media','Real Estate','Food & Beverage'], 'industry');
  buildChipGroup('stageChips', ['Idea Stage','Prototype','MVP','Early Revenue','Growth Stage','Scaling','Expansion'], 'stage');
  buildChipGroup('rangeChips', ['Under $10K','$10K–$50K','$50K–$250K','$250K–$1M','Above $1M'], 'range');
  document.getElementById('prefContinueBtn').addEventListener('click', function(){ goToStep(6); });

  /* ---------- STEP 6: Discover Startups ---------- */
  var startupsData = [
    { name:'Agrivo', founder:'Meera Nair', industry:'AI', stage:'Seed', funding:'$500,000', location:'Bangalore, India', summary:'AI-powered crop monitoring for small farmers.', views:1240, rating:4.8 },
    { name:'PayNest', founder:'Carlos Rivera', industry:'FinTech', stage:'Series A', funding:'$1,200,000', location:'Austin, USA', summary:'Embedded payments infrastructure for SMBs.', views:2100, rating:4.9 },
    { name:'MediTrack', founder:'Aisha Khan', industry:'HealthTech', stage:'Seed', funding:'$350,000', location:'London, UK', summary:'Remote patient monitoring platform.', views:980, rating:4.7 },
    { name:'EduSpark', founder:'Tom Becker', industry:'AI', stage:'MVP', funding:'$150,000', location:'Berlin, Germany', summary:'Personalized AI tutoring for K-12 students.', views:760, rating:4.6 }
  ];
  var startupListingsEl = document.getElementById('startupListings');
  function renderStartups(){
    var filtered = startupsData.filter(function(s){
      if(activeFilters.industry && s.industry !== activeFilters.industry) return false;
      if(activeFilters.stage && s.stage !== activeFilters.stage) return false;
      return true;
    });
    startupListingsEl.innerHTML = filtered.map(function(s, idx){
      return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + s.name.slice(0,2).toUpperCase() + '</div>' +
        '<div class="listing-info"><h4>' + s.name + '</h4><div class="sub">' + s.founder + ' &middot; ' + s.location + '</div></div></div>' +
        '<div class="listing-meta"><span>' + s.industry + '</span><span>' + s.stage + '</span><span>Funding: ' + s.funding + '</span><span>★ ' + s.rating + '</span><span>' + s.views + ' views</span></div>' +
        '<div class="sub">' + s.summary + '</div>' +
        '<div class="listing-actions"><button type="button" class="view-startup" data-idx="' + idx + '">View Details</button><button type="button" class="save-startup" data-idx="' + idx + '">Save</button><button type="button" class="contact-founder" data-idx="' + idx + '">Contact Founder</button><button type="button" class="primary express-interest" data-idx="' + idx + '">Express Interest</button></div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No startups match these filters.</p>';

    startupListingsEl.querySelectorAll('.view-startup').forEach(function(btn){
      btn.addEventListener('click', function(){
        currentStartup = filtered[parseInt(btn.dataset.idx, 10)];
        renderStartupDetail();
        goToStep(7);
      });
    });
    startupListingsEl.querySelectorAll('.save-startup').forEach(function(btn){
      btn.addEventListener('click', function(){ showToast('Startup saved.'); });
    });
    startupListingsEl.querySelectorAll('.contact-founder').forEach(function(btn){
      btn.addEventListener('click', function(){ showToast('Message sent to founder.'); });
    });
    startupListingsEl.querySelectorAll('.express-interest').forEach(function(btn){
      btn.addEventListener('click', function(){
        currentStartup = filtered[parseInt(btn.dataset.idx, 10)];
        document.getElementById('investingInText').textContent = 'Expressing interest in ' + currentStartup.name + '.';
        goToStep(8);
      });
    });
  }
  document.querySelectorAll('.filter-sidebar .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      var group = chip.dataset.filter;
      document.querySelectorAll('.filter-sidebar .option-chip[data-filter="' + group + '"]').forEach(function(c){ c.classList.remove('selected'); });
      if(activeFilters[group] === chip.dataset.value){ delete activeFilters[group]; }
      else{ chip.classList.add('selected'); activeFilters[group] = chip.dataset.value; }
      renderStartups();
    });
  });
  renderStartups();

  /* ---------- STEP 7: Startup Details ---------- */
  function renderStartupDetail(){
    var s = currentStartup;
    document.getElementById('startupDetailContainer').innerHTML =
      '<div class="detail-header"><div class="listing-logo">' + s.name.slice(0,2).toUpperCase() + '</div>' +
      '<div><h2>' + s.name + '</h2><div class="sub">' + s.founder + ' &middot; ' + s.location + '</div></div></div>' +
      '<div class="listing-meta" style="margin-bottom:20px;"><span>' + s.industry + '</span><span>' + s.stage + '</span><span>Funding needed: ' + s.funding + '</span><span>★ ' + s.rating + '</span></div>' +
      '<div class="detail-section"><h4>Company Overview</h4><p>' + s.summary + '</p></div>' +
      '<div class="detail-section"><h4>Founder Profile</h4><p>' + s.founder + ' is the founder and CEO, leading product and business strategy.</p></div>' +
      '<div class="detail-section"><h4>Market Opportunity</h4><p>Targeting a fast-growing segment within ' + s.industry + '.</p></div>' +
      '<div class="detail-section"><h4>Financial Overview</h4><p>Seeking ' + s.funding + ' at ' + s.stage + ' stage.</p></div>' +
      '<div class="detail-section"><h4>Funding Requirement</h4><p>' + s.funding + '</p></div>';
  }
  document.getElementById('scheduleMeetingBtn').addEventListener('click', function(){ goToStep(9); });
  document.getElementById('investBtn').addEventListener('click', function(){
    document.getElementById('investingInText').textContent = 'Expressing interest in ' + currentStartup.name + '.';
    goToStep(8);
  });

  /* ---------- STEP 8: Investment Interest ---------- */
  var interestForm = document.getElementById('interestForm');
  document.getElementById('saveInterestDraft').addEventListener('click', function(){ showToast('Draft saved.'); });
  interestForm.addEventListener('submit', function(e){
    e.preventDefault();
    var amountField = interestForm.querySelector('[data-field="amount"]');
    var ok = validateField(amountField, amountField.querySelector('input').value.trim().length > 0);
    if(ok) goToStep(10);
  });

  /* ---------- STEP 9: Schedule Meeting ---------- */
  document.querySelectorAll('#meetingTypeGrid .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#meetingTypeGrid .option-chip').forEach(function(c){ c.classList.remove('selected'); });
      chip.classList.add('selected');
    });
  });
  document.getElementById('meetingForm').addEventListener('submit', function(e){
    e.preventDefault();
    showToast('Meeting confirmed with ' + (currentStartup ? currentStartup.founder : 'the founder') + '.');
    goToStep(10);
  });

  goToStep(1);
})();
