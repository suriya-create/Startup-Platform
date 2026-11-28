(function(){
  var resources = [
    { title:'Career Guides', desc:'Structured guidance for every stage of your professional journey.' },
    { title:'Learning Paths', desc:'Step-by-step skill-building tracks across in-demand fields.' },
    { title:'Portfolio Building', desc:'Tips and templates to showcase your best work effectively.' },
    { title:'Resume Templates', desc:'Professional, ATS-friendly resume templates to get you noticed.' },
    { title:'AI Tools', desc:'Recommended AI tools to speed up your work and career growth.' },
    { title:'Interview Preparation', desc:'Practice questions and strategies to ace your next interview.' },
    { title:'Freelancing Tips', desc:'Pricing, client communication, and growing an independent career.' },
    { title:'Business Growth', desc:'Strategies for scaling a business, team, or client base.' },
    { title:'Startup Guides', desc:'From idea validation to fundraising — practical startup playbooks.' }
  ];
  var grid = document.getElementById('resourceGrid');
  resources.forEach(function(r){
    var card = document.createElement('div');
    card.className = 'dash-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/></svg></div><h4>' + r.title + '</h4><p>' + r.desc + '</p>';
    grid.appendChild(card);
  });
})();
