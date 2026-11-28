(function(){
  var categories = ['Artificial Intelligence','SaaS','FinTech','HealthTech','EdTech','AgriTech','E-Commerce','Green Energy','Manufacturing','Robotics','Cybersecurity','Consumer Products'];
  var grid = document.getElementById('invCatGrid');
  categories.forEach(function(c){
    var count = Math.floor(Math.random()*80)+10;
    var card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V3M4 20h17"/></svg></div><h4>' + c + '</h4><p>' + count + ' startups</p>';
    card.addEventListener('click', function(){ window.AppAPI.navigate('/investment-opportunities'); });
    grid.appendChild(card);
  });
})();
