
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
  var selectedInterests = {};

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
    var nameField = profileForm.querySelector('[data-field="displayName"]');
    var ok = validateField(nameField, nameField.querySelector('input').value.trim().length > 1);
    if(ok) goToStep(4);
  });

  /* ---------- STEP 4: Interests ---------- */
  var interestOptions = ['Startups','Entrepreneurship','Artificial Intelligence','Technology','Software Development','Freelancing','Design','Digital Marketing','Investing','Mentorship','Business','Finance','Innovation','Research','Education','Sustainability','Robotics','Community Events'];
  var interestChipGrid = document.getElementById('interestChips');
  interestOptions.forEach(function(opt){
    var chip = document.createElement('div');
    chip.className = 'skill-chip';
    chip.textContent = opt;
    chip.addEventListener('click', function(){
      chip.classList.toggle('selected');
      selectedInterests[opt] = chip.classList.contains('selected');
    });
    interestChipGrid.appendChild(chip);
  });
  document.getElementById('interestsContinueBtn').addEventListener('click', function(){
    var any = Object.keys(selectedInterests).some(function(k){ return selectedInterests[k]; });
    var err = document.getElementById('interestsError');
    if(!any){ err.style.display = 'block'; return; }
    err.style.display = 'none';
    goToStep(5);
  });

  /* ---------- STEP 5: Follow ---------- */
  var suggestedPeople = [
    { name:'Ananya Rao', role:'Startup Founder' }, { name:'Michael Chen', role:'Professional' },
    { name:'Sarah Wilson', role:'Investor' }, { name:'Dr. Sophia Carter', role:'Mentor' },
    { name:'GreenLeap Foundation', role:'Sponsor' }
  ];
  var profilesEl = document.getElementById('suggestedProfiles');
  suggestedPeople.forEach(function(p){
    var row = document.createElement('div');
    row.className = 'follow-row';
    row.innerHTML = '<div class="fr-info"><div class="avatar">' + p.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2) + '</div><div><h5>' + p.name + '</h5><span class="role">' + p.role + '</span></div></div><button type="button">Follow</button>';
    var btn = row.querySelector('button');
    btn.addEventListener('click', function(){
      btn.classList.toggle('following');
      btn.textContent = btn.classList.contains('following') ? 'Following' : 'Follow';
    });
    profilesEl.appendChild(row);
  });
  var topicOptions = ['AI','Web Development','Startup Funding','Product Design','Business Growth','Remote Work','Career Development','Innovation'];
  var topicsEl = document.getElementById('suggestedTopics');
  topicOptions.forEach(function(t){
    var chip = document.createElement('div');
    chip.className = 'skill-chip';
    chip.textContent = t;
    chip.addEventListener('click', function(){ chip.classList.toggle('selected'); });
    topicsEl.appendChild(chip);
  });
  document.getElementById('followContinueBtn').addEventListener('click', function(){ goToStep(6); });

  /* ---------- STEP 6: Welcome ---------- */
  document.getElementById('exploreCommunityBtn').addEventListener('click', function(){ goToStep(7); });

  /* ---------- STEP 7: Feed ---------- */
  var feedPosts = [
    { name:'Ananya Rao', role:'Startup Founder', content:'Just closed our seed round! Grateful for the mentors and community that helped us get here.', tags:'#Startup #Funding', likes:42, liked:false, comments:8 },
    { name:'Michael Chen', role:'Professional', content:'Sharing my portfolio redesign — feedback welcome!', tags:'#Design #Portfolio', likes:27, liked:false, comments:5 },
    { name:'Sarah Wilson', role:'Investor', content:'Looking for early-stage HealthTech startups to review this quarter. DM me.', tags:'#Investing #HealthTech', likes:63, liked:false, comments:14 }
  ];
  var postForm = document.getElementById('postForm');
  document.getElementById('showCreatePost').addEventListener('click', function(){
    postForm.style.display = 'grid';
    document.getElementById('showCreatePost').style.display = 'none';
  });
  document.getElementById('saveDraftPost').addEventListener('click', function(){ showToast('Draft saved.'); });
  document.getElementById('publishPost').addEventListener('click', function(){
    var title = document.getElementById('postTitle').value.trim();
    var content = document.getElementById('postContent').value.trim();
    if(!title && !content){ showToast('Please write something to publish.'); return; }
    feedPosts.unshift({
      name:'You', role:'Community Member',
      content: (title ? title + ' — ' : '') + content,
      tags: document.getElementById('postTags').value.trim() || '#Community',
      likes:0, liked:false, comments:0
    });
    renderFeed();
    postForm.style.display = 'none';
    document.getElementById('showCreatePost').style.display = 'flex';
    document.getElementById('postTitle').value = '';
    document.getElementById('postContent').value = '';
    document.getElementById('postTags').value = '';
    showToast('Post published to the feed.');
  });
  var feedListEl = document.getElementById('feedList');
  function renderFeed(){
    feedListEl.innerHTML = feedPosts.map(function(p, idx){
      return '<div class="feed-post">' +
        '<div class="feed-post-head"><div class="avatar">' + p.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2) + '</div><div><h5>' + p.name + '</h5><span class="role">' + p.role + '</span></div></div>' +
        '<p class="content">' + p.content + '</p>' +
        '<div class="hashtags">' + p.tags + '</div>' +
        '<div class="feed-actions">' +
          '<button type="button" class="like-post ' + (p.liked ? 'liked' : '') + '" data-idx="' + idx + '"><svg viewBox="0 0 24 24" fill="' + (p.liked ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg> ' + p.likes + '</button>' +
          '<button type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.4H9L4 21l1.3-4A8.4 8.4 0 1 1 21 11.5z"/></svg> ' + p.comments + '</button>' +
          '<button type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14"/></svg> Share</button>' +
          '<button type="button" class="save-post" data-idx="' + idx + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Save</button>' +
        '</div></div>';
    }).join('');
    feedListEl.querySelectorAll('.like-post').forEach(function(btn){
      btn.addEventListener('click', function(){
        var idx = parseInt(btn.dataset.idx, 10);
        feedPosts[idx].liked = !feedPosts[idx].liked;
        feedPosts[idx].likes += feedPosts[idx].liked ? 1 : -1;
        renderFeed();
      });
    });
    feedListEl.querySelectorAll('.save-post').forEach(function(btn){
      btn.addEventListener('click', function(){ showToast('Post saved.'); });
    });
  }
  renderFeed();

  /* ---------- STEP 8: Groups ---------- */
  var groups = ['Startup Founders','Developers','Designers','Investors','Mentors','Students','Women Entrepreneurs','AI Community','Freelancers','Digital Marketing','Product Managers'];
  var groupGrid = document.getElementById('groupGrid');
  groups.forEach(function(g){
    var members = Math.floor(Math.random()*5000)+500;
    var card = document.createElement('div');
    card.className = 'group-card';
    card.innerHTML = '<div class="icon" style="margin:0 auto;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:19px;height:19px;"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c0-3.5 3-5.5 6-5.5M22 20c0-3.5-3-5.5-6-5.5"/></svg></div><h4>' + g + '</h4><p>' + members.toLocaleString() + ' members</p><button type="button" class="gs-btn gs-btn-outline join-group">Join Group</button>';
    var btn = card.querySelector('.join-group');
    btn.addEventListener('click', function(){
      var joined = btn.textContent.trim() === 'Joined ✓';
      btn.textContent = joined ? 'Join Group' : 'Joined ✓';
      showToast(joined ? 'Left ' + g + '.' : 'Joined ' + g + '.');
    });
    groupGrid.appendChild(card);
  });

  /* ---------- STEP 9: Events ---------- */
  var events = [
    { title:'Startup Pitch Challenge 2026', date:'Aug 14, 2026', desc:'Present your business idea to investors and mentors.' },
    { title:'AI &amp; Technology Conference', date:'Aug 22, 2026', desc:'Explore the latest in AI, automation, and cloud computing.' },
    { title:'Founder Networking Night', date:'Sep 3, 2026', desc:'Build connections with founders and industry leaders.' },
    { title:'Women in Tech Meetup', date:'Sep 10, 2026', desc:'A community meetup celebrating women in technology.' }
  ];
  var eventGrid = document.getElementById('eventGrid');
  events.forEach(function(ev){
    var card = document.createElement('div');
    card.className = 'event-card';
    card.innerHTML = '<span class="date-badge">' + ev.date + '</span><h4>' + ev.title + '</h4><p>' + ev.desc + '</p><div class="listing-actions"><button type="button" class="register-event">Register</button><button type="button">Save</button><button type="button">Share</button></div>';
    var btn = card.querySelector('.register-event');
    btn.addEventListener('click', function(){
      var registered = btn.textContent.trim() === 'Registered ✓';
      btn.textContent = registered ? 'Register' : 'Registered ✓';
      btn.classList.toggle('active-state', !registered);
      showToast(registered ? 'Registration cancelled.' : 'You\'re registered for ' + ev.title + '.');
    });
    eventGrid.appendChild(card);
  });

  goToStep(1);
})();
