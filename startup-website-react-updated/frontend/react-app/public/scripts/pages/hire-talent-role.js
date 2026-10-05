(function(){
  var cards = document.querySelectorAll('.role-glass-card');
  var continueBtn = document.getElementById('roleContinueBtn');
  var loading = document.getElementById('roleLoading');
  var selected = null;
  var buttonLabels = { client:'Join as a Client', company:'Join as a Company' };
  var destinations = { client:'/client-registration', company:'/company-registration' };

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
