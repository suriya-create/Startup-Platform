(function(){
  var cards = document.querySelectorAll('.role-glass-card');
  var continueBtn = document.getElementById('roleContinueBtn');
  var loading = document.getElementById('roleLoading');
  var selected = null;
  var buttonLabels = { professional:'Join as a Professional', freelancer:'Apply as a Freelancer' };
  var destinations = { professional:'/professional-application', freelancer:'/freelancer-application' };

  cards.forEach(function(card){
    card.addEventListener('click', function(){
      cards.forEach(function(c){ c.classList.remove('selected'); });
      card.classList.add('selected');
      selected = card.dataset.role;
      continueBtn.disabled = false;
      continueBtn.textContent = buttonLabels[selected];
    });
  });

  continueBtn.addEventListener('click', function(){
    if(!selected) return;
    continueBtn.style.display = 'none';
    loading.classList.add('show');
    setTimeout(function(){
      window.AppAPI.navigate(destinations[selected]);
    }, 500);
  });
})();
