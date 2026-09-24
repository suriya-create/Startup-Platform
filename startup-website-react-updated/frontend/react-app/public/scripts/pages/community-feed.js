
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
  var posts = [
    { name:'Ananya Rao', role:'Startup Founder', category:'Startup Updates', content:'Just closed our seed round! Grateful for the mentors and community that helped us get here.', tags:'#Startup #Funding', likes:42 },
    { name:'Michael Chen', role:'Professional', category:'Hiring Posts', content:'We are hiring a Senior React Developer — remote friendly. DM me if interested!', tags:'#Hiring #Remote', likes:31 },
    { name:'Sarah Wilson', role:'Investor', category:'Funding News', content:'Looking for early-stage HealthTech startups to review this quarter.', tags:'#Investing #HealthTech', likes:63 },
    { name:'Tom Becker', role:'Startup Founder', category:'Business Ideas', content:'Exploring an idea around AI-powered tutoring — would love feedback from educators.', tags:'#EdTech #AI', likes:19 },
    { name:'Startup Team', role:'Community', category:'Events', content:'Founder Networking Night is happening next month — save the date!', tags:'#Events #Networking', likes:27 }
  ];
  var activeCat = 'All';
  var listEl = document.getElementById('feedList');
  function render(){
    var filtered = posts.filter(function(p){ return activeCat === 'All' || p.category === activeCat; });
    listEl.innerHTML = filtered.map(function(p){
      return '<div class="feed-post"><div class="feed-post-head"><div class="avatar">' + p.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2) + '</div><div><h5>' + p.name + '</h5><span class="role">' + p.role + ' &middot; ' + p.category + '</span></div></div>' +
        '<p class="content">' + p.content + '</p><div class="hashtags">' + p.tags + '</div>' +
        '<div class="feed-actions"><button type="button">Like (' + p.likes + ')</button><button type="button">Comment</button><button type="button">Share</button><button type="button">Save</button></div></div>';
    }).join('');
  }
  document.querySelectorAll('#feedFilterRow .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#feedFilterRow .option-chip').forEach(function(c){ c.classList.remove('selected'); });
      chip.classList.add('selected');
      activeCat = chip.dataset.value;
      render();
    });
  });
  document.querySelector('#feedFilterRow .option-chip').classList.add('selected');
  render();
})();
