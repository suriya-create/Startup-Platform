(function(){
  var data = {
    competitions: { title:'Startup Competitions', items:['National Startup Challenge','University Startup Contest','Innovation Showcase','Business Pitch Finals','Founder Demo Day'] },
    workshops: { title:'Workshops & Masterclasses', items:['Business Plan Workshop','Startup Funding Masterclass','AI for Entrepreneurs','Product Development Workshop','Digital Marketing Bootcamp'] },
    funding: { title:'Investor & Funding Events', items:['Investor Meet & Connect','Angel Investment Forum','Venture Capital Summit','Startup Funding Expo'] },
    technology: { title:'Technology & Innovation', items:['AI Innovation Summit','Software Developer Conference','Cybersecurity Forum','Cloud Technology Meetup'] },
    meetups: { title:'Community Meetups', items:['Startup Community Meetup','Freelancer Networking Event','Student Innovation Club','Women in Technology Meetup'] },
    launches: { title:'Product Launch Events', items:['Startup Product Showcase','SaaS Launch Event','Mobile App Launch','Technology Product Demo'] }
  };
  var params = new URLSearchParams(window.location.search);
  var type = params.get('type') || 'competitions';
  var d = data[type] || data.competitions;
  document.getElementById('evCatTitle').textContent = d.title;
  document.getElementById('evCatList').innerHTML = d.items.map(function(i){
    return '<div class="listing-card"><h4>' + i + '</h4><div class="listing-actions"><a href="/events-discovery" class="primary">View Details</a></div></div>';
  }).join('');
})();
