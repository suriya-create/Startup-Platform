(function(){
  var collections = ['Startup Summit Highlights','Investor Meetups','Pitch Competition Finals','Hackathon Moments','Product Launches','Networking Sessions','AI Conference Highlights','Startup Expo','Award Ceremony','Community Celebrations'];
  var grid = document.getElementById('galleryGrid');
  collections.forEach(function(c){
    var card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg></div><h4>' + c + '</h4>';
    grid.appendChild(card);
  });
})();
