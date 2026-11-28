(function(){
  var mentorNames = {'101':'Dr. Sophia Carter','102':'Michael Anderson','103':'Emily Johnson'};
  var params = new URLSearchParams(window.location.search);
  var mentorId = params.get('mentor') || '102';
  var mentorName = mentorNames[mentorId] || 'this mentor';
  document.getElementById('connectHeadline').textContent = 'Connect with ' + mentorName;
  var panelEls = document.querySelectorAll('.gs-panel');
  var stepEls = document.querySelectorAll('.gs-step');
  var stepperFill = document.getElementById('stepperFill');
  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){ var sn=parseInt(s.dataset.step,10); s.classList.toggle('active', sn===n); s.classList.toggle('done', sn<n); });
    stepperFill.style.width = (((n-1)/1)*100) + '%';
  }
  document.getElementById('introForm').addEventListener('submit', function(e){
    e.preventDefault();
    var field = this.querySelector('[data-field="intro"]');
    var ok = field.querySelector('textarea').value.trim().length > 3;
    field.classList.toggle('invalid', !ok);
    if(ok){
      document.getElementById('waitingText').textContent = 'Waiting for ' + mentorName + ' to accept your request. You\'ll be notified once they respond.';
      goToStep(2);
    }
  });
  goToStep(1);
})();
