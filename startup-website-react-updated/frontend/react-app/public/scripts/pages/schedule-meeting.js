(function(){
  var mentorNames = {'101':'Dr. Sophia Carter','102':'Michael Anderson','103':'Emily Johnson'};
  var params = new URLSearchParams(window.location.search);
  var mentorId = params.get('mentor') || '103';
  var mentorName = mentorNames[mentorId] || 'your mentor';
  document.getElementById('scheduleHeadline').textContent = 'Schedule a Meeting with ' + mentorName;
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
  document.querySelectorAll('#meetingTypeGrid .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){ document.querySelectorAll('#meetingTypeGrid .option-chip').forEach(function(c){c.classList.remove('selected');}); chip.classList.add('selected'); });
  });
  document.getElementById('typeContinueBtn').addEventListener('click', function(){ goToStep(2); });
  document.getElementById('dateForm').addEventListener('submit', function(e){
    e.preventDefault();
    var field = this.querySelector('[data-field="date"]');
    var ok = field.querySelector('input').value.trim().length>0;
    field.classList.toggle('invalid', !ok);
    if(ok) goToStep(3);
  });
  document.getElementById('timeForm').addEventListener('submit', function(e){
    e.preventDefault();
    var field = this.querySelector('[data-field="time"]');
    var ok = field.querySelector('input').value.trim().length>0;
    field.classList.toggle('invalid', !ok);
    if(ok){
      document.getElementById('scheduledText').textContent = 'Your meeting with ' + mentorName + ' has been scheduled.';
      goToStep(4);
    }
  });
  goToStep(1);
})();
