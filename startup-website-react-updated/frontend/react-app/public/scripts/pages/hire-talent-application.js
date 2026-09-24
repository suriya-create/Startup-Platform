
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
  var activeFilters = {};
  var currentPro = null;
  var compareList = [];

  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){
      var sn = parseInt(s.dataset.step, 10);
      s.classList.toggle('active', sn === n);
      s.classList.toggle('done', sn < n);
    });
    stepperFill.style.width = (((n - 1) / (totalSteps - 1)) * 100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
    if(n === 5) renderCompare();
    if(n === 7) renderReviewInvite();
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

  /* ---------- STEP 1: Hiring Type ---------- */
  document.getElementById('hireBrowseBtn').addEventListener('click', function(){ goToStep(3); });
  var hiringTypes = ['Freelance','Contract','Full-Time','Part-Time','Internship','Remote','Hybrid','On-site'];
  var hiringTypeGrid = document.getElementById('hiringTypeGrid');
  hiringTypes.forEach(function(t){
    var card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2 21c0-3 2-5 5-5M22 21c0-3-2-5-5-5"/></svg></div><h4>' + t + '</h4><p>Continue</p>';
    card.addEventListener('click', function(){ goToStep(2); });
    hiringTypeGrid.appendChild(card);
  });

  /* ---------- STEP 2: Categories ---------- */
  var categories = ['AI & Machine Learning','Software Development','Web Development','Mobile Development','UI/UX Design',
    'Graphic Design','Digital Marketing','SEO','Video Editing','Content Writing','Cybersecurity','DevOps','Cloud Computing',
    'Data Science','Finance','HR','Customer Support','Legal Services','Business Consulting','Engineering'];
  var talentCatGrid = document.getElementById('talentCatGrid');
  categories.forEach(function(cat){
    var count = Math.floor(Math.random()*800)+100;
    var card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></div><h4>' + cat + '</h4><p>' + count + ' professionals</p>';
    card.addEventListener('click', function(){
      document.getElementById('proListTitle').textContent = cat + ' Professionals';
      goToStep(3);
    });
    talentCatGrid.appendChild(card);
  });

  /* ---------- STEP 3: Search Professionals ---------- */
  var prosData = [
    { name:'Sophia Carter', title:'Senior UI/UX Designer', skills:'Figma, Branding, Design Systems', exp:'8 years', rating:4.9, reviews:112, projects:145, rate:'$45/hr', country:'United States', avail:'Available Now' },
    { name:'Daniel Morgan', title:'Full Stack Developer', skills:'React, Django, Python', exp:'6 years', rating:4.9, reviews:98, projects:220, rate:'$55/hr', country:'Canada', avail:'Available Now' },
    { name:'Olivia Bennett', title:'Digital Marketing Strategist', skills:'SEO, Google Ads, Analytics', exp:'5 years', rating:4.8, reviews:76, projects:180, rate:'$40/hr', country:'United Kingdom', avail:'Available Next Week' },
    { name:'Arjun Mehta', title:'AI/ML Engineer', skills:'Python, TensorFlow, NLP', exp:'7 years', rating:4.9, reviews:64, projects:90, rate:'$60/hr', country:'India', avail:'Available Now' },
    { name:'Emily Johnson', title:'Content Strategist', skills:'Copywriting, SEO, Content Marketing', exp:'4 years', rating:4.7, reviews:52, projects:130, rate:'$30/hr', country:'Australia', avail:'Available Now' }
  ];
  var proListingsEl = document.getElementById('proListings');
  function renderPros(){
    var filtered = prosData.filter(function(p){
      if(activeFilters.avail && p.avail !== activeFilters.avail) return false;
      return true;
    });
    if(activeFilters.sort === 'Highest Rated') filtered = filtered.slice().sort(function(a,b){ return b.rating - a.rating; });
    if(activeFilters.sort === 'Lowest Price') filtered = filtered.slice().sort(function(a,b){ return parseInt(a.rate) - parseInt(b.rate); });

    proListingsEl.innerHTML = filtered.map(function(p, idx){
      return '<div class="listing-card">' +
        '<div class="listing-top"><div class="listing-logo">' + p.name.split(' ').map(function(w){return w[0];}).join('') + '</div>' +
        '<div class="listing-info"><h4>' + p.name + '</h4><div class="sub">' + p.title + '</div></div></div>' +
        '<div class="listing-meta"><span>★ ' + p.rating + ' (' + p.reviews + ')</span><span>' + p.projects + ' projects</span><span>' + p.rate + '</span><span>' + p.country + '</span><span>' + p.avail + '</span></div>' +
        '<div class="sub">Skills: ' + p.skills + '</div>' +
        '<div class="listing-actions">' +
          '<button type="button" class="view-pro" data-idx="' + idx + '">View Profile</button>' +
          '<button type="button" class="save-pro" data-idx="' + idx + '">Save</button>' +
          '<button type="button" class="msg-pro" data-idx="' + idx + '">Contact</button>' +
          '<button type="button" class="primary hire-pro" data-idx="' + idx + '">Hire Now</button>' +
        '</div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No professionals match these filters.</p>';

    proListingsEl.querySelectorAll('.view-pro, .hire-pro').forEach(function(btn){
      btn.addEventListener('click', function(){
        currentPro = filtered[parseInt(btn.dataset.idx, 10)];
        renderProDetail();
        goToStep(4);
      });
    });
    proListingsEl.querySelectorAll('.save-pro').forEach(function(btn){
      btn.addEventListener('click', function(){ showToast('Professional saved.'); });
    });
    proListingsEl.querySelectorAll('.msg-pro').forEach(function(btn){
      btn.addEventListener('click', function(){ showToast('Message sent to professional.'); });
    });
  }
  document.querySelectorAll('.filter-sidebar .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      var group = chip.dataset.filter;
      document.querySelectorAll('.filter-sidebar .option-chip[data-filter="' + group + '"]').forEach(function(c){ c.classList.remove('selected'); });
      if(activeFilters[group] === chip.dataset.value){ delete activeFilters[group]; }
      else{ chip.classList.add('selected'); activeFilters[group] = chip.dataset.value; }
      renderPros();
    });
  });
  renderPros();

  /* ---------- STEP 4: Professional Profile ---------- */
  function renderProDetail(){
    var p = currentPro;
    document.getElementById('proDetailContainer').innerHTML =
      '<div class="detail-header"><div class="listing-logo">' + p.name.split(' ').map(function(w){return w[0];}).join('') + '</div>' +
      '<div><h2>' + p.name + '</h2><div class="sub">' + p.title + ' &middot; ' + p.country + '</div></div></div>' +
      '<div class="listing-meta" style="margin-bottom:20px;"><span>★ ' + p.rating + ' (' + p.reviews + ' reviews)</span><span>' + p.projects + ' projects completed</span><span>' + p.rate + '</span><span>' + p.avail + '</span></div>' +
      '<div class="detail-section"><h4>About</h4><p>' + p.name + ' is a ' + p.title.toLowerCase() + ' with ' + p.exp + ' of experience delivering high-quality work for clients worldwide.</p></div>' +
      '<div class="detail-section"><h4>Skills</h4><p>' + p.skills + '</p></div>' +
      '<div class="detail-section"><h4>Work Experience</h4><p>' + p.exp + ' across various freelance and agency roles.</p></div>' +
      '<div class="detail-section"><h4>Reviews</h4><p>"Excellent to work with — delivered on time and exceeded expectations."</p></div>';
  }
  document.getElementById('addCompareBtn').addEventListener('click', function(){
    if(compareList.indexOf(currentPro) === -1){ compareList.push(currentPro); showToast(currentPro.name + ' added to compare.'); }
    else{ showToast(currentPro.name + ' is already in compare list.'); }
  });
  document.getElementById('hireNowBtn').addEventListener('click', function(){
    document.getElementById('hiringForText').textContent = 'Sending an invitation to ' + currentPro.name + '.';
    goToStep(6);
  });

  /* ---------- STEP 5: Compare ---------- */
  function renderCompare(){
    var table = document.getElementById('compareTable');
    if(!compareList.length){
      table.innerHTML = '<tr><td style="border:none;color:var(--muted);">No professionals added to compare yet. Go back to search and click "Add to Compare" from a profile.</td></tr>';
      return;
    }
    var rows = ['Title','Experience','Rating','Rate','Availability'];
    var keys = ['title','exp','rating','rate','avail'];
    var html = '<tr><th>Metric</th>' + compareList.map(function(p){ return '<th>' + p.name + '</th>'; }).join('') + '</tr>';
    rows.forEach(function(label, i){
      html += '<tr><td>' + label + '</td>' + compareList.map(function(p){ return '<td>' + p[keys[i]] + '</td>'; }).join('') + '</tr>';
    });
    table.innerHTML = html;
  }
  document.getElementById('hireSelectedBtn').addEventListener('click', function(){
    if(!compareList.length){ showToast('Add professionals to compare first.'); return; }
    currentPro = compareList[0];
    document.getElementById('hiringForText').textContent = 'Sending an invitation to ' + currentPro.name + '.';
    goToStep(6);
  });

  /* ---------- STEP 6: Invitation ---------- */
  var inviteForm = document.getElementById('inviteForm');
  document.getElementById('saveInviteDraft').addEventListener('click', function(){ showToast('Draft saved.'); });
  var inviteData = {};
  inviteForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = inviteForm.querySelectorAll('.gs-field');
    var titleField = inviteForm.querySelector('[data-field="projectTitle"]');
    var budgetField = inviteForm.querySelector('[data-field="budget"]');
    var ok = true;
    ok = validateField(titleField, titleField.querySelector('input').value.trim().length > 1) && ok;
    ok = validateField(budgetField, budgetField.querySelector('input').value.trim().length > 0) && ok;
    if(ok){
      fields.forEach(function(f){
        var input = f.querySelector('input,select,textarea');
        var label = f.querySelector('label');
        if(input && input.value.trim()) inviteData[label.textContent.trim()] = input.value.trim();
      });
      goToStep(7);
    }
  });

  /* ---------- STEP 7: Review ---------- */
  function renderReviewInvite(){
    var rows = Object.keys(inviteData).map(function(k){
      return '<div class="review-row"><span class="k">' + k + '</span><span class="v">' + inviteData[k] + '</span></div>';
    }).join('') || '<div class="review-row"><span class="k">No details added</span></div>';
    document.getElementById('reviewInviteContainer').innerHTML =
      '<div class="review-block"><div class="review-block-head"><h4>Selected Professional</h4></div>' +
      '<div class="review-row"><span class="k">Name</span><span class="v">' + (currentPro ? currentPro.name : '') + '</span></div></div>' +
      '<div class="review-block"><div class="review-block-head"><h4>Project Details</h4></div>' + rows + '</div>';
  }
  document.getElementById('confirmHiringBtn').addEventListener('click', function(){ goToStep(8); });

  goToStep(1);
})();
