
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
  var applications = [];
  var currentJob = null;
  var activeFilters = {};

  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    stepperFill.style.width = (((n - 1) / (totalSteps - 1)) * 100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(n === 7) renderApplications();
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
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2400);
  }
  function validateField(fieldEl, isValid){
    fieldEl.classList.toggle('invalid', !isValid);
    return isValid;
  }

  /* ---------- STEP 1 ---------- */
  document.querySelectorAll('#quickFilterRow .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){ chip.classList.toggle('selected'); });
  });
  document.getElementById('jobSearchBtn').addEventListener('click', function(){ goToStep(3); });
  document.getElementById('browseCategoriesBtn').addEventListener('click', function(){ goToStep(2); });

  /* ---------- STEP 2: Categories ---------- */
  var categories = [
    'Software Development','Artificial Intelligence','Web Development','Mobile Development','UI/UX Design',
    'Graphic Design','Digital Marketing','Content Writing','Video Editing','Data Science','Cybersecurity',
    'Cloud Computing','DevOps','Finance','HR','Customer Support','Business Consulting','Legal Services','Engineering','Education'
  ];
  var catGrid = document.getElementById('categoryGrid');
  categories.forEach(function(cat){
    var jobsCount = Math.floor(Math.random()*400)+50;
    var card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 3 7v6c0 5 4 8 9 9 5-1 9-4 9-9V7l-9-5z"/></svg></div><h4>' + cat + '</h4><p>' + jobsCount + ' jobs available</p>';
    card.addEventListener('click', function(){
      document.getElementById('listingsTitle').textContent = cat + ' Jobs';
      goToStep(3);
    });
    catGrid.appendChild(card);
  });

  /* ---------- STEP 3: Job Listings ---------- */
  var jobsData = [
    { company:'Nexora Labs', title:'Senior React Developer', type:'Remote', salary:'$70k - $90k', exp:'Senior', skills:'React, TypeScript, Node.js', location:'Remote', posted:'2 days ago', applicants:34 },
    { company:'Bluepeak Studio', title:'UI/UX Designer', type:'Full-Time', salary:'$55k - $75k', exp:'Mid', skills:'Figma, Prototyping, Design Systems', location:'Bangalore, India', posted:'5 days ago', applicants:58 },
    { company:'Verdant AI', title:'Machine Learning Engineer', type:'Contract', salary:'$80k - $110k', exp:'Senior', skills:'Python, TensorFlow, MLOps', location:'Remote', posted:'1 day ago', applicants:21 },
    { company:'Crestline Media', title:'Content Marketing Writer', type:'Freelance', salary:'$25/hr', exp:'Entry', skills:'SEO, Copywriting, Content Strategy', location:'Remote', posted:'3 days ago', applicants:47 },
    { company:'Ionic Systems', title:'DevOps Engineer', type:'Full-Time', salary:'$65k - $95k', exp:'Mid', skills:'AWS, Docker, Kubernetes', location:'Singapore', posted:'1 week ago', applicants:19 }
  ];
  var jobListingsEl = document.getElementById('jobListings');
  function renderJobs(){
    var filtered = jobsData.filter(function(j){
      if(activeFilters.type && j.type !== activeFilters.type) return false;
      if(activeFilters.exp && j.exp !== activeFilters.exp) return false;
      return true;
    });
    jobListingsEl.innerHTML = filtered.map(function(j, idx){
      return '<div class="listing-card">' +
        '<div class="listing-top">' +
          '<div class="listing-logo">' + j.company.slice(0,2).toUpperCase() + '</div>' +
          '<div class="listing-info"><h4>' + j.title + '</h4><div class="sub">' + j.company + ' &middot; ' + j.location + '</div></div>' +
        '</div>' +
        '<div class="listing-meta"><span>' + j.type + '</span><span>' + j.salary + '</span><span>' + j.exp + ' Level</span><span>' + j.applicants + ' applicants</span></div>' +
        '<div class="sub">Skills: ' + j.skills + ' &middot; Posted ' + j.posted + '</div>' +
        '<div class="listing-actions">' +
          '<button type="button" class="view-job" data-idx="' + idx + '">View Details</button>' +
          '<button type="button" class="save-job" data-idx="' + idx + '">Save Job</button>' +
          '<button type="button" class="primary apply-job" data-idx="' + idx + '">Apply Now</button>' +
        '</div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No jobs match these filters.</p>';

    jobListingsEl.querySelectorAll('.view-job, .apply-job').forEach(function(btn){
      btn.addEventListener('click', function(){
        currentJob = filtered[parseInt(btn.dataset.idx, 10)];
        renderJobDetail();
        goToStep(4);
      });
    });
    jobListingsEl.querySelectorAll('.save-job').forEach(function(btn){
      btn.addEventListener('click', function(){
        btn.classList.toggle('active-state');
        btn.textContent = btn.classList.contains('active-state') ? 'Saved ✓' : 'Save Job';
        showToast('Job ' + (btn.classList.contains('active-state') ? 'saved' : 'unsaved') + '.');
      });
    });
  }
  document.querySelectorAll('.filter-sidebar .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      var group = chip.dataset.filter;
      document.querySelectorAll('.filter-sidebar .option-chip[data-filter="' + group + '"]').forEach(function(c){ c.classList.remove('selected'); });
      if(activeFilters[group] === chip.dataset.value){ delete activeFilters[group]; }
      else{ chip.classList.add('selected'); activeFilters[group] = chip.dataset.value; }
      renderJobs();
    });
  });
  renderJobs();

  /* ---------- STEP 4: Job Details ---------- */
  function renderJobDetail(){
    var j = currentJob;
    document.getElementById('jobDetailContainer').innerHTML =
      '<div class="detail-header"><div class="listing-logo">' + j.company.slice(0,2).toUpperCase() + '</div>' +
      '<div><h2>' + j.title + '</h2><div class="sub">' + j.company + ' &middot; ' + j.location + ' &middot; ' + j.type + '</div></div></div>' +
      '<div class="listing-meta" style="margin-bottom:20px;"><span>' + j.salary + '</span><span>' + j.exp + ' Level</span><span>Posted ' + j.posted + '</span><span>' + j.applicants + ' applicants</span></div>' +
      '<div class="detail-section"><h4>Job Description</h4><p>' + j.company + ' is looking for a talented ' + j.title + ' to join their team and help drive impactful projects forward.</p></div>' +
      '<div class="detail-section"><h4>Responsibilities</h4><ul><li>Collaborate with cross-functional teams</li><li>Deliver high-quality, scalable work</li><li>Participate in planning and reviews</li></ul></div>' +
      '<div class="detail-section"><h4>Required Skills</h4><p>' + j.skills + '</p></div>' +
      '<div class="detail-section"><h4>Preferred Qualifications</h4><p>Prior experience in similar roles, strong communication skills, and a portfolio of relevant work.</p></div>' +
      '<div class="detail-section"><h4>Benefits</h4><p>Competitive pay, flexible schedule, and growth opportunities.</p></div>' +
      '<div class="detail-section"><h4>Company Overview</h4><p>' + j.company + ' is building innovative products with a small, focused team.</p></div>' +
      '<div class="detail-section"><h4>Application Deadline</h4><p>Open until filled</p></div>';
  }
  document.getElementById('applyNowBtn').addEventListener('click', function(){
    document.getElementById('applyingToText').textContent = 'Applying to ' + currentJob.title + ' at ' + currentJob.company + '.';
    goToStep(5);
  });

  /* ---------- STEP 5: Apply ---------- */
  var applyForm = document.getElementById('applyForm');
  var resumeZone = applyForm.querySelector('.dropzone');
  var resumeInput = resumeZone.querySelector('input[type="file"]');
  var resumeFileLabel = resumeZone.querySelector('.dz-file');
  resumeInput.addEventListener('change', function(){
    if(resumeInput.files[0]) resumeFileLabel.textContent = '✓ ' + resumeInput.files[0].name;
  });
  resumeZone.addEventListener('dragover', function(e){ e.preventDefault(); resumeZone.classList.add('dragover'); });
  resumeZone.addEventListener('dragleave', function(){ resumeZone.classList.remove('dragover'); });
  resumeZone.addEventListener('drop', function(e){
    e.preventDefault(); resumeZone.classList.remove('dragover');
    if(e.dataTransfer.files.length){ resumeInput.files = e.dataTransfer.files; resumeFileLabel.textContent = '✓ ' + e.dataTransfer.files[0].name; }
  });
  document.getElementById('saveDraftBtn').addEventListener('click', function(){ showToast('Draft saved.'); });
  applyForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = applyForm.querySelectorAll('.gs-field');
    var ok = true;
    ok = validateField(fields[0], fields[0].querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(fields[1], /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields[1].querySelector('input').value.trim())) && ok;
    ok = validateField(fields[2], fields[2].querySelector('input').value.trim().length > 5) && ok;
    if(ok){
      applications.push({ company: currentJob.company, title: currentJob.title, applied: 'Today', status: 'Submitted' });
      goToStep(6);
    }
  });

  /* ---------- STEP 7: Track Applications ---------- */
  var statusOptions = ['Submitted','Under Review','Shortlisted','Interview Scheduled','Assessment','Selected','Rejected','Offer Received','Hired'];
  function renderApplications(){
    var el = document.getElementById('applicationsList');
    if(!applications.length){
      el.innerHTML = '<p style="color:var(--muted);font-size:13px;text-align:center;">You haven\'t applied to anything yet. <a href="#" style="color:var(--red);font-weight:700;" onclick="return false;">Browse jobs</a> to get started.</p>';
      return;
    }
    el.innerHTML = applications.map(function(a){
      return '<div class="request-card"><div class="req-info"><h4>' + a.title + '</h4><p>' + a.company + ' &middot; Applied ' + a.applied + ' &middot; Status: ' + a.status + '</p></div>' +
        '<div class="req-actions"><button type="button" class="gs-btn gs-btn-outline" style="padding:8px 14px;font-size:12px;">View Details</button><button type="button" class="gs-btn gs-btn-outline" style="padding:8px 14px;font-size:12px;">Withdraw</button></div></div>';
    }).join('');
  }

  goToStep(1);
})();
