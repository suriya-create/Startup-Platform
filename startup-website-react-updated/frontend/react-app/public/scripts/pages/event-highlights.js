(function(){
  var videos = ['Keynote: The Future of Startups','Startup Pitch: AI Productivity Platform','Founder Interview: Building in Public','Success Story: From Idea to Series A','Demo Day Highlights 2026'];
  var grid = document.getElementById('highlightsGrid');
  videos.forEach(function(v){
    var card = document.createElement('div');
    card.className = 'dash-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10v4h3l9 5V5L6 10z"/></svg></div><h4>' + v + '</h4><p>Watch the recording from this session.</p>';
    grid.appendChild(card);
  });
})();
