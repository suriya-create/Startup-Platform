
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
  var formData = {};
  var portfolioProjects = [];
  var services = [];
  var uploadedDocs = {};
  var selectedSkills = {};
  var selectedWorkType = null;
  var selectedAvailability = null;

  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    stepperFill.style.width = (((n - 1) / (totalSteps - 1)) * 100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(n === 9) buildReview();
  }
  document.querySelectorAll('[data-back]').forEach(function(btn){
    btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.back, 10)); });
  });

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

  /* ---------- STEP 1: Registration ---------- */
  var regForm = document.getElementById('regForm');
  regForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = regForm.querySelectorAll('.gs-field');
    var fullName = fields[0].querySelector('input'), email = fields[1].querySelector('input');
    var mobile = fields[2].querySelector('input'), country = fields[3].querySelector('select');
    var pass = fields[4].querySelector('input'), confirm = fields[5].querySelector('input');
    var ok = true;
    ok = validateField(fields[0], fullName.value.trim().length > 1) && ok;
    ok = validateField(fields[1], /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) && ok;
    ok = validateField(fields[2], mobile.value.trim().length > 5) && ok;
    ok = validateField(fields[3], country.value !== '') && ok;
    ok = validateField(fields[4], pass.value.length >= 8) && ok;
    ok = validateField(fields[5], confirm.value === pass.value && confirm.value.length > 0) && ok;
    if(ok){ formData.registration = collectFieldValues(regForm); goToStep(2); }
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
    if(code.length === 6){ codeError.style.display = 'none'; goToStep(3); }
    else{ codeError.style.display = 'block'; }
  });
  var resendBtn = document.getElementById('resendBtn');
  resendBtn.addEventListener('click', function(){
    resendBtn.disabled = true;
    showToast('OTP resent to your email.');
    var seconds = 30, original = resendBtn.textContent;
    var iv = setInterval(function(){
      resendBtn.textContent = 'Resend in ' + seconds + 's';
      seconds--;
      if(seconds < 0){ clearInterval(iv); resendBtn.textContent = original; resendBtn.disabled = false; }
    }, 1000);
  });

  /* ---------- Photo/cover upload previews ---------- */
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
          if(label.querySelector('span')) label.querySelector('span').textContent = 'Cover banner selected';
        }
        wireImageUpload(labelId, isAvatar);
      };
      reader.readAsDataURL(file);
    });
  }
  wireImageUpload('avatarUpload', true);
  wireImageUpload('coverUpload', false);

  /* ---------- STEP 3: Profile ---------- */
  var profileForm = document.getElementById('profileForm');
  profileForm.addEventListener('submit', function(e){
    e.preventDefault();
    var titleField = profileForm.querySelector('[data-field="title"]');
    var ok = validateField(titleField, titleField.querySelector('input').value.trim().length > 2);
    if(ok){ formData.profile = collectFieldValues(profileForm); goToStep(4); }
  });

  /* ---------- STEP 4: Identity Verification ---------- */
  document.querySelectorAll('.dropzone').forEach(function(zone){
    var input = zone.querySelector('input[type="file"]');
    var fileLabel = zone.querySelector('.dz-file');
    function handleFiles(files){
      if(!files || !files.length) return;
      var names = Array.prototype.map.call(files, function(f){ return f.name; }).join(', ');
      fileLabel.textContent = '✓ ' + names;
      uploadedDocs[zone.dataset.doc] = names;
      if(zone.dataset.doc === 'resume'){
        var status = document.getElementById('verificationStatus');
        status.textContent = 'Verified';
        status.className = 'status-badge approved';
      }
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
  document.getElementById('identityContinueBtn').addEventListener('click', function(){ goToStep(5); });

  /* ---------- STEP 5: Skills & Expertise ---------- */
  var skillOptions = ['React.js','Python','Django','Java','Flutter','UI/UX Design','Graphic Design',
    'Digital Marketing','SEO','Video Editing','AI','Machine Learning','Data Science','Cybersecurity',
    'DevOps','Cloud Computing','Content Writing','Translation','Accounting','Legal Services'];
  var skillChipGrid = document.getElementById('skillChipGrid');
  skillOptions.forEach(function(skill){
    var chip = document.createElement('div');
    chip.className = 'skill-chip';
    chip.textContent = skill;
    chip.addEventListener('click', function(){
      if(selectedSkills[skill]){
        delete selectedSkills[skill];
        chip.classList.remove('selected');
      } else {
        selectedSkills[skill] = 'Intermediate';
        chip.classList.add('selected');
      }
      renderSelectedSkills();
    });
    skillChipGrid.appendChild(chip);
  });
  function renderSelectedSkills(){
    var wrap = document.getElementById('selectedSkillsWrap');
    var list = document.getElementById('selectedSkillsList');
    var keys = Object.keys(selectedSkills);
    wrap.style.display = keys.length ? 'block' : 'none';
    list.innerHTML = keys.map(function(skill){
      var levels = ['Beginner','Intermediate','Advanced','Expert'];
      var opts = levels.map(function(l){
        return '<option' + (selectedSkills[skill] === l ? ' selected' : '') + '>' + l + '</option>';
      }).join('');
      return '<div class="selected-skill-row" data-skill="' + skill + '">' +
        '<span class="name">' + skill + '</span>' +
        '<select class="level-select">' + opts + '</select>' +
        '<button type="button" class="remove-skill" aria-label="Remove"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M6 18L18 6"/></svg></button>' +
        '</div>';
    }).join('');
    list.querySelectorAll('.level-select').forEach(function(sel){
      sel.addEventListener('change', function(){
        var skill = sel.closest('.selected-skill-row').dataset.skill;
        selectedSkills[skill] = sel.value;
      });
    });
    list.querySelectorAll('.remove-skill').forEach(function(btn){
      btn.addEventListener('click', function(){
        var row = btn.closest('.selected-skill-row');
        var skill = row.dataset.skill;
        delete selectedSkills[skill];
        skillChipGrid.querySelectorAll('.skill-chip').forEach(function(c){
          if(c.textContent === skill) c.classList.remove('selected');
        });
        renderSelectedSkills();
      });
    });
  }
  document.getElementById('skillsContinueBtn').addEventListener('click', function(){
    var skillsError = document.getElementById('skillsError');
    if(Object.keys(selectedSkills).length === 0){ skillsError.style.display = 'block'; return; }
    skillsError.style.display = 'none';
    formData.skills = {
      selected: selectedSkills,
      years: document.getElementById('yearsExp').value.trim(),
      certifications: document.getElementById('certifications').value.trim()
    };
    goToStep(6);
  });

  /* ---------- STEP 6: Portfolio ---------- */
  var portfolioGrid = document.getElementById('portfolioGrid');
  var projectForm = document.getElementById('projectForm');
  document.getElementById('showAddProject').addEventListener('click', function(){
    projectForm.style.display = 'grid';
    document.getElementById('showAddProject').style.display = 'none';
  });
  document.getElementById('cancelProject').addEventListener('click', function(){
    projectForm.style.display = 'none';
    document.getElementById('showAddProject').style.display = 'flex';
    clearProjectForm();
  });
  function clearProjectForm(){
    ['pfTitle','pfDescription','pfTech','pfLiveUrl','pfGithubUrl','pfDate','pfClient'].forEach(function(id){
      document.getElementById(id).value = '';
    });
    delete projectForm.dataset.editIndex;
    document.getElementById('saveProject').textContent = 'Add Project';
  }
  function renderPortfolio(){
    portfolioGrid.innerHTML = portfolioProjects.map(function(p, idx){
      var tags = (p.tech || '').split(',').filter(Boolean).map(function(t){
        return '<span>' + t.trim() + '</span>';
      }).join('');
      return '<div class="portfolio-card">' +
        '<h4>' + p.title + '</h4>' +
        '<div class="meta">' + (p.date || '') + (p.client ? ' &middot; ' + p.client : '') + '</div>' +
        '<p>' + (p.description || '') + '</p>' +
        '<div class="tags">' + tags + '</div>' +
        '<div class="pf-actions">' +
          '<button type="button" class="edit-project" data-idx="' + idx + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg> Edit</button>' +
          '<button type="button" class="delete-project" data-idx="' + idx + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M6 18L18 6"/></svg> Delete</button>' +
        '</div></div>';
    }).join('');
    portfolioGrid.querySelectorAll('.delete-project').forEach(function(btn){
      btn.addEventListener('click', function(){ portfolioProjects.splice(parseInt(btn.dataset.idx,10),1); renderPortfolio(); });
    });
    portfolioGrid.querySelectorAll('.edit-project').forEach(function(btn){
      btn.addEventListener('click', function(){
        var idx = parseInt(btn.dataset.idx, 10);
        var p = portfolioProjects[idx];
        document.getElementById('pfTitle').value = p.title || '';
        document.getElementById('pfDescription').value = p.description || '';
        document.getElementById('pfTech').value = p.tech || '';
        document.getElementById('pfLiveUrl').value = p.liveUrl || '';
        document.getElementById('pfGithubUrl').value = p.githubUrl || '';
        document.getElementById('pfDate').value = p.date || '';
        document.getElementById('pfClient').value = p.client || '';
        projectForm.dataset.editIndex = idx;
        document.getElementById('saveProject').textContent = 'Save Changes';
        projectForm.style.display = 'grid';
        document.getElementById('showAddProject').style.display = 'none';
      });
    });
  }
  document.getElementById('saveProject').addEventListener('click', function(){
    var title = document.getElementById('pfTitle').value.trim();
    if(!title){ showToast('Please enter a project title.'); return; }
    var project = {
      title: title,
      description: document.getElementById('pfDescription').value.trim(),
      tech: document.getElementById('pfTech').value.trim(),
      liveUrl: document.getElementById('pfLiveUrl').value.trim(),
      githubUrl: document.getElementById('pfGithubUrl').value.trim(),
      date: document.getElementById('pfDate').value.trim(),
      client: document.getElementById('pfClient').value.trim()
    };
    var editIdx = projectForm.dataset.editIndex;
    if(editIdx !== undefined && editIdx !== ''){ portfolioProjects[parseInt(editIdx,10)] = project; }
    else{ portfolioProjects.push(project); }
    renderPortfolio();
    projectForm.style.display = 'none';
    document.getElementById('showAddProject').style.display = 'flex';
    clearProjectForm();
  });
  document.getElementById('portfolioContinueBtn').addEventListener('click', function(){ goToStep(7); });

  /* ---------- STEP 7: Services ---------- */
  var serviceList = document.getElementById('serviceList');
  var serviceForm = document.getElementById('serviceForm');
  document.getElementById('showAddService').addEventListener('click', function(){
    serviceForm.style.display = 'grid';
    document.getElementById('showAddService').style.display = 'none';
  });
  document.getElementById('cancelService').addEventListener('click', function(){
    serviceForm.style.display = 'none';
    document.getElementById('showAddService').style.display = 'flex';
    clearServiceForm();
  });
  function clearServiceForm(){
    ['svTitle','svCategory','svPrice','svDescription','svDelivery','svRevisions'].forEach(function(id){
      document.getElementById(id).value = '';
    });
    delete serviceForm.dataset.editIndex;
    document.getElementById('saveService').textContent = 'Save Service';
  }
  function renderServices(){
    serviceList.innerHTML = services.map(function(s, idx){
      return '<div class="service-card">' +
        '<div class="svc-info"><div class="cat">' + (s.category || 'Service') + '</div><h4>' + s.title + '</h4><p>' + (s.description || '') + (s.delivery ? ' &middot; ' + s.delivery : '') + '</p></div>' +
        '<div class="svc-price"><div class="amt">' + (s.price || '') + '</div><div class="lbl">Starting price</div><button type="button" class="delete-service" data-idx="' + idx + '">Remove</button></div>' +
        '</div>';
    }).join('');
    serviceList.querySelectorAll('.delete-service').forEach(function(btn){
      btn.addEventListener('click', function(){ services.splice(parseInt(btn.dataset.idx,10),1); renderServices(); });
    });
  }
  document.getElementById('saveService').addEventListener('click', function(){
    var title = document.getElementById('svTitle').value.trim();
    if(!title){ showToast('Please enter a service title.'); return; }
    services.push({
      title: title,
      category: document.getElementById('svCategory').value.trim(),
      price: document.getElementById('svPrice').value.trim(),
      description: document.getElementById('svDescription').value.trim(),
      delivery: document.getElementById('svDelivery').value.trim(),
      revisions: document.getElementById('svRevisions').value.trim()
    });
    renderServices();
    serviceForm.style.display = 'none';
    document.getElementById('showAddService').style.display = 'flex';
    clearServiceForm();
  });
  document.getElementById('servicesContinueBtn').addEventListener('click', function(){ goToStep(8); });

  /* ---------- STEP 8: Pricing & Availability ---------- */
  document.querySelectorAll('#workTypeGrid .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#workTypeGrid .option-chip').forEach(function(c){ c.classList.remove('selected'); });
      chip.classList.add('selected');
      selectedWorkType = chip.dataset.value;
    });
  });
  document.querySelectorAll('#availabilityGrid .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#availabilityGrid .option-chip').forEach(function(c){ c.classList.remove('selected'); });
      chip.classList.add('selected');
      selectedAvailability = chip.dataset.value;
    });
  });
  var pricingForm = document.getElementById('pricingForm');
  pricingForm.addEventListener('submit', function(e){
    e.preventDefault();
    formData.pricing = collectFieldValues(pricingForm);
    formData.pricing['Work Type'] = selectedWorkType || 'Not specified';
    formData.pricing['Availability'] = selectedAvailability || 'Not specified';
    goToStep(9);
  });

  /* ---------- STEP 9: Review & Publish ---------- */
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
    html += reviewBlock('Professional Profile', 3, formData.profile || {});

    var skillsData = {};
    Object.keys(selectedSkills).forEach(function(s){ skillsData[s] = selectedSkills[s]; });
    if(formData.skills){
      if(formData.skills.years) skillsData['Years of Experience'] = formData.skills.years;
      if(formData.skills.certifications) skillsData['Certifications'] = formData.skills.certifications;
    }
    html += reviewBlock('Skills', 5, skillsData);

    var pfData = {};
    portfolioProjects.forEach(function(p, i){ pfData['Project ' + (i+1)] = p.title; });
    html += reviewBlock('Portfolio (' + portfolioProjects.length + ')', 6, pfData);

    var svcData = {};
    services.forEach(function(s, i){ svcData[s.title] = s.price || ''; });
    html += reviewBlock('Services (' + services.length + ')', 7, svcData);

    html += reviewBlock('Pricing &amp; Availability', 8, formData.pricing || {});

    container.innerHTML = html;
    container.querySelectorAll('.review-edit').forEach(function(btn){
      btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.step, 10)); });
    });
  }

  document.getElementById('publishBtn').addEventListener('click', function(){ goToStep(10); });

  goToStep(1);
})();
