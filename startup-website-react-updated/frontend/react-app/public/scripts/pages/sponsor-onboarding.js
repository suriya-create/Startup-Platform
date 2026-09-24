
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
  var totalSteps = 9;
  var stepEls = document.querySelectorAll('.gs-step');
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepperFill = document.getElementById('stepperFill');
  var activeFilters = {};
  var currentOpp = null;
  var selectedPrefs = { interest:{}, budget:{}, support:{} };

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

  /* ---------- STEP 1 ---------- */
  var regForm = document.getElementById('regForm');
  regForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = regForm.querySelectorAll('.gs-field');
    var ok = true;
    ok = validateField(fields[0], fields[0].querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(fields[1], fields[1].querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(fields[2], /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields[2].querySelector('input').value.trim())) && ok;
    ok = validateField(fields[3], fields[3].querySelector('input').value.trim().length > 5) && ok;
    ok = validateField(fields[4], fields[4].querySelector('select').value !== '') && ok;
    ok = validateField(fields[5], fields[5].querySelector('input').value.length >= 8) && ok;
    ok = validateField(fields[6], fields[6].querySelector('input').value === fields[5].querySelector('input').value && fields[6].querySelector('input').value.length > 0) && ok;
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
        if(isAvatar){ label.innerHTML = '<img src="' + e.target.result + '" alt="Logo"><input type="file" accept="image/*" style="display:none;">'; }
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
    var typeField = profileForm.querySelector('[data-field="orgType"]');
    var ok = validateField(typeField, typeField.querySelector('select').value !== '');
    if(ok) goToStep(4);
  });

  /* ---------- STEP 4 ---------- */
  document.querySelectorAll('.dropzone').forEach(function(zone){
    var input = zone.querySelector('input[type="file"]');
    var fileLabel = zone.querySelector('.dz-file');
    function handleFiles(files){
      if(!files || !files.length) return;
      fileLabel.textContent = '✓ ' + files[0].name;
      var status = document.getElementById('sponsorVerifyStatus');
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
  document.getElementById('orgVerifyContinueBtn').addEventListener('click', function(){ goToStep(5); });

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
  buildChipGroup('interestChips', ['Startup Funding','Student Innovation','Technology Projects','Research Projects','AI & Robotics','Women Entrepreneurs','Rural Innovation','Green Energy','Education','Healthcare','Community Programs','Social Impact','Startup Competitions','Hackathons','Business Events'], 'interest');
  buildChipGroup('budgetChips', ['Under $5,000','$5,000 – $25,000','$25,000 – $100,000','$100,000 – $500,000','Above $500,000'], 'budget');
  buildChipGroup('supportChips', ['Financial Sponsorship','Product Sponsorship','Technology Support','Marketing Support','Workspace','Equipment','Scholarships','Mentorship Support'], 'support');
  document.getElementById('prefContinueBtn').addEventListener('click', function(){ goToStep(6); });

  /* ---------- STEP 6: Browse Opportunities ---------- */
  var opportunitiesData = [
    { name:'Startup Pitch Challenge 2026', category:'Startups', funding:'$20,000', location:'Bangalore, India', organizer:'Startup Community Team', summary:'Annual national pitch competition for early-stage founders.', rating:4.8 },
    { name:'Women in Tech Hackathon', category:'Hackathons', funding:'$8,000', location:'Austin, USA', organizer:'WomenTech Collective', summary:'48-hour hackathon supporting women-led technical teams.', rating:4.9 },
    { name:'Rural Innovation Fellowship', category:'Students', funding:'$15,000', location:'Nairobi, Kenya', organizer:'AgriNext Foundation', summary:'Fellowship supporting rural student innovators.', rating:4.7 }
  ];
  var oppListingsEl = document.getElementById('opportunityListings');
  function renderOpportunities(){
    var filtered = opportunitiesData.filter(function(o){
      if(activeFilters.category && o.category !== activeFilters.category) return false;
      return true;
    });
    oppListingsEl.innerHTML = filtered.map(function(o, idx){
      return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + o.name.slice(0,2).toUpperCase() + '</div>' +
        '<div class="listing-info"><h4>' + o.name + '</h4><div class="sub">' + o.organizer + ' &middot; ' + o.location + '</div></div></div>' +
        '<div class="listing-meta"><span>' + o.category + '</span><span>Funding: ' + o.funding + '</span><span>★ ' + o.rating + '</span></div>' +
        '<div class="sub">' + o.summary + '</div>' +
        '<div class="listing-actions"><button type="button" class="view-opp" data-idx="' + idx + '">View Details</button><button type="button" class="save-opp" data-idx="' + idx + '">Save</button><button type="button" class="primary sponsor-opp" data-idx="' + idx + '">Sponsor Now</button></div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No opportunities match these filters.</p>';

    oppListingsEl.querySelectorAll('.view-opp, .sponsor-opp').forEach(function(btn){
      btn.addEventListener('click', function(){
        currentOpp = filtered[parseInt(btn.dataset.idx, 10)];
        renderOppDetail();
        goToStep(7);
      });
    });
    oppListingsEl.querySelectorAll('.save-opp').forEach(function(btn){
      btn.addEventListener('click', function(){ showToast('Opportunity saved.'); });
    });
  }
  document.querySelectorAll('.filter-sidebar .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      var group = chip.dataset.filter;
      document.querySelectorAll('.filter-sidebar .option-chip[data-filter="' + group + '"]').forEach(function(c){ c.classList.remove('selected'); });
      if(activeFilters[group] === chip.dataset.value){ delete activeFilters[group]; }
      else{ chip.classList.add('selected'); activeFilters[group] = chip.dataset.value; }
      renderOpportunities();
    });
  });
  renderOpportunities();

  /* ---------- STEP 7: Opportunity Details ---------- */
  function renderOppDetail(){
    var o = currentOpp;
    document.getElementById('oppDetailContainer').innerHTML =
      '<div class="detail-header"><div class="listing-logo">' + o.name.slice(0,2).toUpperCase() + '</div>' +
      '<div><h2>' + o.name + '</h2><div class="sub">' + o.organizer + ' &middot; ' + o.location + '</div></div></div>' +
      '<div class="listing-meta" style="margin-bottom:20px;"><span>' + o.category + '</span><span>Funding needed: ' + o.funding + '</span><span>★ ' + o.rating + '</span></div>' +
      '<div class="detail-section"><h4>Overview</h4><p>' + o.summary + '</p></div>' +
      '<div class="detail-section"><h4>Organizer Profile</h4><p>' + o.organizer + ' has been running community programs for several years.</p></div>' +
      '<div class="detail-section"><h4>Expected Impact</h4><p>Supports emerging talent and drives measurable community outcomes.</p></div>' +
      '<div class="detail-section"><h4>Budget Breakdown</h4><p>Total funding requirement: ' + o.funding + '</p></div>';
  }
  document.getElementById('sponsorProjectBtn').addEventListener('click', function(){
    document.getElementById('sponsoringText').textContent = 'Sponsoring ' + currentOpp.name + '.';
    goToStep(8);
  });

  /* ---------- STEP 8: Proposal ---------- */
  var proposalForm = document.getElementById('proposalForm');
  document.getElementById('saveProposalDraft').addEventListener('click', function(){ showToast('Draft saved.'); });
  proposalForm.addEventListener('submit', function(e){
    e.preventDefault();
    var amountField = proposalForm.querySelector('[data-field="amount"]');
    var ok = validateField(amountField, amountField.querySelector('input').value.trim().length > 0);
    if(ok) goToStep(9);
  });

  goToStep(1);
})();
