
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
  var data = {
    competitions: { title:'Startup Competitions', items:['National Startup Challenge','University Startup Contest','Innovation Showcase','Business Pitch Finals','Founder Demo Day'] },
    workshops: { title:'Workshops & Masterclasses', items:['Business Plan Workshop','Startup Funding Masterclass','AI for Entrepreneurs','Product Development Workshop','Digital Marketing Bootcamp'] },
    funding: { title:'Investor & Funding Events', items:['Investor Meet & Connect','Angel Investment Forum','Venture Capital Summit','Startup Funding Expo'] },
    technology: { title:'Technology & Innovation', items:['AI Innovation Summit','Software Developer Conference','Cybersecurity Forum','Cloud Technology Meetup'] },
    meetups: { title:'Community Meetups', items:['Startup Community Meetup','Freelancer Networking Event','Student Innovation Club','Women in Technology Meetup'] },
    launches: { title:'Product Launch Events', items:['Startup Product Showcase','SaaS Launch Event','Mobile App Launch','Technology Product Demo'] }
  };
  var params = new URLSearchParams(window.location.search);
  var type = params.get('type') || 'competitions';
  var d = data[type] || data.competitions;
  document.getElementById('evCatTitle').textContent = d.title;
  document.getElementById('evCatList').innerHTML = d.items.map(function(i){
    return '<div class="listing-card"><h4>' + i + '</h4><div class="listing-actions"><a href="/events-discovery" class="primary">View Details</a></div></div>';
  }).join('');
})();
