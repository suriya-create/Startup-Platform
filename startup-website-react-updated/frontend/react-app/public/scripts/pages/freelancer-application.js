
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
  var selectedSkills = {};
  var services = [];
  var portfolioProjects = [];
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
  var basicForm = document.getElementById('basicForm');
  basicForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = basicForm.querySelectorAll('.gs-field');
    var ok = true;
    ok = validateField(fields[0], fields[0].querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(fields[1], /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields[1].querySelector('input').value.trim())) && ok;
    ok = validateField(fields[2], fields[2].querySelector('input').value.trim().length > 5) && ok;
    ok = validateField(fields[3], fields[3].querySelector('select').value !== '') && ok;
    ok = validateField(fields[4], fields[4].querySelector('input').value.length >= 8) && ok;
    ok = validateField(fields[5], fields[5].querySelector('input').value === fields[4].querySelector('input').value && fields[5].querySelector('input').value.length > 0) && ok;
    if(ok) goToStep(2);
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

  /* STEP 2 */
  var titleForm = document.getElementById('titleForm');
  titleForm.addEventListener('submit', function(e){
    e.preventDefault();
    var titleField = titleForm.querySelector('[data-field="title"]');
    var ok = validateField(titleField, titleField.querySelector('input').value.trim().length > 2);
    if(ok){ formData.title = collectFieldValues(titleForm); goToStep(3); }
  });

  /* STEP 3: Skills */
  var skillOptions = ['React.js','Python','Django','Java','Flutter','UI/UX Design','Graphic Design','Digital Marketing','SEO','Video Editing','AI','Content Writing','Translation','Accounting','Legal Services'];
  var skillChipGrid = document.getElementById('skillChipGrid');
  skillOptions.forEach(function(skill){
    var chip = document.createElement('div');
    chip.className = 'skill-chip';
    chip.textContent = skill;
    chip.addEventListener('click', function(){
      chip.classList.toggle('selected');
      selectedSkills[skill] = chip.classList.contains('selected');
    });
    skillChipGrid.appendChild(chip);
  });
  document.getElementById('skillsContinueBtn').addEventListener('click', function(){
    var any = Object.keys(selectedSkills).some(function(k){ return selectedSkills[k]; });
    var err = document.getElementById('skillsError');
    if(!any){ err.style.display = 'block'; return; }
    err.style.display = 'none';
    goToStep(4);
  });

  /* STEP 4: Services */
  var serviceList = document.getElementById('serviceList');
  var serviceForm = document.getElementById('serviceForm');
  document.getElementById('showAddService').addEventListener('click', function(){
    serviceForm.style.display = 'grid';
    document.getElementById('showAddService').style.display = 'none';
  });
  document.getElementById('cancelService').addEventListener('click', function(){
    serviceForm.style.display = 'none';
    document.getElementById('showAddService').style.display = 'flex';
  });
  function renderServices(){
    serviceList.innerHTML = services.map(function(s, idx){
      return '<div class="service-card"><div class="svc-info"><div class="cat">' + (s.category || 'Service') + '</div><h4>' + s.title + '</h4><p>' + (s.description || '') + '</p></div>' +
        '<div class="svc-price"><div class="amt">' + (s.price || '') + '</div><div class="lbl">Starting price</div><button type="button" class="delete-service" data-idx="' + idx + '">Remove</button></div></div>';
    }).join('');
    serviceList.querySelectorAll('.delete-service').forEach(function(btn){
      btn.addEventListener('click', function(){ services.splice(parseInt(btn.dataset.idx,10),1); renderServices(); });
    });
  }
  document.getElementById('saveService').addEventListener('click', function(){
    var title = document.getElementById('svTitle').value.trim();
    if(!title){ showToast('Please enter a service title.'); return; }
    services.push({ title: title, category: document.getElementById('svCategory').value.trim(), price: document.getElementById('svPrice').value.trim(), description: document.getElementById('svDescription').value.trim() });
    renderServices();
    serviceForm.style.display = 'none';
    document.getElementById('showAddService').style.display = 'flex';
    document.getElementById('svTitle').value = ''; document.getElementById('svCategory').value = ''; document.getElementById('svPrice').value = ''; document.getElementById('svDescription').value = '';
  });
  document.getElementById('servicesContinueBtn').addEventListener('click', function(){ goToStep(5); });

  /* STEP 5: Portfolio */
  var portfolioGrid = document.getElementById('portfolioGrid');
  var projectForm = document.getElementById('projectForm');
  document.getElementById('showAddProject').addEventListener('click', function(){
    projectForm.style.display = 'grid';
    document.getElementById('showAddProject').style.display = 'none';
  });
  document.getElementById('cancelProject').addEventListener('click', function(){
    projectForm.style.display = 'none';
    document.getElementById('showAddProject').style.display = 'flex';
  });
  function renderPortfolio(){
    portfolioGrid.innerHTML = portfolioProjects.map(function(p, idx){
      return '<div class="portfolio-card"><h4>' + p.title + '</h4><div class="meta">' + (p.client || '') + '</div><p>' + (p.description || '') + '</p>' +
        '<div class="pf-actions"><button type="button" class="delete-project" data-idx="' + idx + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M6 18L18 6"/></svg> Delete</button></div></div>';
    }).join('');
    portfolioGrid.querySelectorAll('.delete-project').forEach(function(btn){
      btn.addEventListener('click', function(){ portfolioProjects.splice(parseInt(btn.dataset.idx,10),1); renderPortfolio(); });
    });
  }
  document.getElementById('saveProject').addEventListener('click', function(){
    var title = document.getElementById('pfTitle').value.trim();
    if(!title){ showToast('Please enter a project title.'); return; }
    portfolioProjects.push({ title: title, description: document.getElementById('pfDescription').value.trim(), liveUrl: document.getElementById('pfLiveUrl').value.trim(), client: document.getElementById('pfClient').value.trim() });
    renderPortfolio();
    projectForm.style.display = 'none';
    document.getElementById('showAddProject').style.display = 'flex';
    document.getElementById('pfTitle').value = ''; document.getElementById('pfDescription').value = ''; document.getElementById('pfLiveUrl').value = ''; document.getElementById('pfClient').value = '';
  });
  document.getElementById('portfolioContinueBtn').addEventListener('click', function(){ goToStep(6); });

  /* STEP 6: Rate */
  var rateForm = document.getElementById('rateForm');
  rateForm.addEventListener('submit', function(e){
    e.preventDefault();
    var rateField = rateForm.querySelector('[data-field="hourlyRate"]');
    var ok = validateField(rateField, rateField.querySelector('input').value.trim().length > 0);
    if(ok){ formData.rate = collectFieldValues(rateForm); goToStep(7); }
  });

  /* STEP 7: Availability */
  document.querySelectorAll('#availabilityGrid .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#availabilityGrid .option-chip').forEach(function(c){ c.classList.remove('selected'); });
      chip.classList.add('selected');
      selectedAvailability = chip.dataset.value;
    });
  });
  document.getElementById('availContinueBtn').addEventListener('click', function(){ goToStep(8); });

  /* STEP 8: Identity Verification */
  document.querySelectorAll('.dropzone').forEach(function(zone){
    var input = zone.querySelector('input[type="file"]');
    var fileLabel = zone.querySelector('.dz-file');
    function handleFiles(files){
      if(!files || !files.length) return;
      fileLabel.textContent = '✓ ' + files[0].name;
      if(zone.dataset.doc === 'resume'){
        var status = document.getElementById('freelancerVerifyStatus');
        if(status){ status.textContent = 'Verified'; status.className = 'status-badge approved'; }
      }
    }
    input.addEventListener('change', function(){ handleFiles(input.files); });
    zone.addEventListener('dragover', function(e){ e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', function(){ zone.classList.remove('dragover'); });
    zone.addEventListener('drop', function(e){
      e.preventDefault(); zone.classList.remove('dragover');
      if(e.dataTransfer.files.length){ input.files = e.dataTransfer.files; handleFiles(e.dataTransfer.files); }
    });
  });
  document.getElementById('identityContinueBtn').addEventListener('click', function(){ goToStep(9); });

  /* STEP 9: Review */
  function reviewBlock(title, panelStep, data){
    var rows = Object.keys(data).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + data[k] + '</span></div>';
    }).join('') || '<div class="review-row"><span class="k">No details added</span></div>';
    return '<div class="review-block"><div class="review-block-head"><h4>' + title + '</h4>' +
      '<button type="button" class="review-edit" data-step="' + panelStep + '">Edit <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg></button></div>' + rows + '</div>';
  }
  function buildReview(){
    var container = document.getElementById('reviewContainer');
    var skillsData = {};
    Object.keys(selectedSkills).forEach(function(s){ if(selectedSkills[s]) skillsData[s] = 'Selected'; });
    var svcData = {};
    services.forEach(function(s){ svcData[s.title] = s.price || ''; });
    var pfData = {};
    portfolioProjects.forEach(function(p, i){ pfData['Project ' + (i+1)] = p.title; });
    container.innerHTML =
      reviewBlock('Professional Title', 2, formData.title || {}) +
      reviewBlock('Skills', 3, skillsData) +
      reviewBlock('Services (' + services.length + ')', 4, svcData) +
      reviewBlock('Portfolio (' + portfolioProjects.length + ')', 5, pfData) +
      reviewBlock('Rate', 6, formData.rate || {}) +
      reviewBlock('Availability', 7, { 'Status': selectedAvailability || 'Not specified' });
    container.querySelectorAll('.review-edit').forEach(function(btn){
      btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.step, 10)); });
    });
  }
  document.getElementById('publishProfileBtn').addEventListener('click', function(){ goToStep(10); });

  goToStep(1);
})();
