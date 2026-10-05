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
