(function(){
  var events = [
    { id:'301', name:'Bangalore Startup Summit', date:'July 14-15, 2026', desc:'Present your business idea to investors, mentors, and industry experts.' },
    { id:'302', name:'Mumbai Innovation Expo', date:'July 21-22, 2026', desc:'Explore the latest technology and innovation showcases.' },
    { id:'303', name:'AI & Technology Conference', date:'Aug 22, 2026', desc:'Explore the latest trends in AI, Machine Learning, and Cloud Computing.' }
  ];
  document.getElementById('upcomingList').innerHTML = events.map(function(e){
    return '<div class="listing-card"><h4>' + e.name + '</h4><div class="sub">' + e.date + '</div><p class="sub" style="margin-top:8px;">' + e.desc + '</p>' +
      '<div class="listing-actions"><a href="event-registration.html?id=' + e.id + '" class="primary">Register</a></div></div>';
  }).join('');
})();
