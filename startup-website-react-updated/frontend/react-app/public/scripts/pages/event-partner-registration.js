(function(){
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
  document.getElementById('companyForm').addEventListener('submit', function(e){
    e.preventDefault();
    var fields = this.querySelectorAll('.gs-field');
    var ok1 = fields[0].querySelector('input').value.trim().length>1;
    var ok2 = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields[1].querySelector('input').value.trim());
    fields[0].classList.toggle('invalid', !ok1);
    fields[1].classList.toggle('invalid', !ok2);
    if(ok1 && ok2) goToStep(2);
  });
  document.querySelectorAll('#partnerTypeChips .skill-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#partnerTypeChips .skill-chip').forEach(function(c){c.classList.remove('selected');});
      chip.classList.add('selected');
    });
  });
  document.getElementById('typeContinueBtn').addEventListener('click', function(){ goToStep(3); });
  document.getElementById('brandForm').addEventListener('submit', function(e){ e.preventDefault(); goToStep(4); });
  goToStep(1);
})();
