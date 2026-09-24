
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
  var events = [
    { id:'301', name:'Bangalore Startup Summit', date:'July 14-15, 2026', desc:'Present your business idea to investors, mentors, and industry experts.' },
    { id:'302', name:'Mumbai Innovation Expo', date:'July 21-22, 2026', desc:'Explore the latest technology and innovation showcases.' },
    { id:'303', name:'AI & Technology Conference', date:'Aug 22, 2026', desc:'Explore the latest trends in AI, Machine Learning, and Cloud Computing.' }
  ];
  document.getElementById('upcomingList').innerHTML = events.map(function(e){
    return '<div class="listing-card"><h4>' + e.name + '</h4><div class="sub">' + e.date + '</div><p class="sub" style="margin-top:8px;">' + e.desc + '</p>' +
      '<div class="listing-actions"><a href="event-registration.html?id=' + e.id + '" class="primary">Register</a></div></div>';
  }).join('');
})();
