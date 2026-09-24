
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
  var eventsMap = {
    '301':'Bangalore Startup Summit', '302':'Mumbai Innovation Expo', '303':'AI & Technology Conference',
    '304':'Founder Networking Night', '305':'Startup Funding Masterclass'
  };
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id') || '301';
  var eventName = eventsMap[id] || 'this event';
  document.getElementById('regHeadline').textContent = 'Register for ' + eventName;
  var selectedTicket = 'General Admission';
  var totalSteps = 4;
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepEls = document.querySelectorAll('.gs-step');
  var stepperFill = document.getElementById('stepperFill');
  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){ var sn=parseInt(s.dataset.step,10); s.classList.toggle('active', sn===n); s.classList.toggle('done', sn<n); });
    stepperFill.style.width = (((n-1)/(totalSteps-1))*100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
  }
  document.querySelectorAll('[data-back]').forEach(function(btn){ btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.back,10)); }); });
  document.querySelectorAll('#ticketGrid .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#ticketGrid .option-chip').forEach(function(c){c.classList.remove('selected');});
      chip.classList.add('selected');
      selectedTicket = chip.dataset.value;
    });
  });
  document.getElementById('ticketContinueBtn').addEventListener('click', function(){
    goToStep(2);
    if(selectedTicket === 'General Admission'){
      document.getElementById('paymentCard').innerHTML = '<p style="font-size:13px;color:var(--muted);margin-bottom:16px;">This is a free ticket — no payment required.</p><div class="gs-actions"><button type="button" class="gs-btn gs-btn-outline" data-back="2">Back</button><button type="button" class="gs-btn gs-btn-primary gs-btn-block" id="payBtn2">Complete Registration</button></div>';
      document.getElementById('payBtn2').addEventListener('click', complete);
      document.querySelectorAll('[data-back]').forEach(function(btn){ btn.addEventListener('click', function(){ goToStep(parseInt(btn.dataset.back,10)); }); });
    }
  });
  var infoForm = document.getElementById('infoForm');
  infoForm.addEventListener('submit', function(e){
    e.preventDefault();
    var fields = this.querySelectorAll('.gs-field');
    var ok = true;
    fields[0].classList.toggle('invalid', !(ok = fields[0].querySelector('input').value.trim().length>1 && ok));
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields[1].querySelector('input').value.trim());
    fields[1].classList.toggle('invalid', !emailOk);
    if(ok && emailOk) goToStep(3);
  });
  function complete(){
    document.getElementById('regConfirmText').textContent = 'You\'re registered for ' + eventName + '. A QR pass has been sent to your email.';
    goToStep(4);
  }
  document.getElementById('payBtn').addEventListener('click', complete);
  goToStep(1);
})();
