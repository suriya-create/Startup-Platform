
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
  var zone = document.querySelector('.dropzone');
  var input = zone.querySelector('input[type="file"]');
  var fileLabel = zone.querySelector('.dz-file');
  input.addEventListener('change', function(){ if(input.files[0]) fileLabel.textContent = '✓ ' + input.files[0].name; });

  var panelEls = document.querySelectorAll('.gs-panel');
  function goToStep(n){ panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); }); window.scrollTo({top:0, behavior:'smooth'}); }

  document.getElementById('contactForm').addEventListener('submit', function(e){
    e.preventDefault();
    var ok = true;
    ['fullName','email','subject','message'].forEach(function(fname){
      var field = document.querySelector('[data-field="' + fname + '"]');
      var el = field.querySelector('input,textarea');
      var valid = fname === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) : el.value.trim().length > 1;
      field.classList.toggle('invalid', !valid);
      if(!valid) ok = false;
    });
    if(ok) goToStep(2);
  });
})();
