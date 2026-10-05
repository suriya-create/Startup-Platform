(function(){
  var data = {
    entrepreneurs: { title:'Entrepreneurs', items:['Founder Network','Startup Discussions','Business Collaboration','Pitch Events'] },
    professionals: { title:'Professionals', items:['Developers','Designers','Marketers','Freelancers','Consultants'] },
    investors: { title:'Investors', items:['Angel Investors','Venture Capital','Investment Groups','Startup Funding Network'] },
    mentors: { title:'Mentors', items:['Business Coaches','Startup Advisors','Technology Mentors','Career Coaches'] },
    students: { title:'Students', items:['Student Projects','Hackathons','Learning Groups','Internship Opportunities'] },
    businesses: { title:'Businesses', items:['Companies','MSMEs','Enterprise Partners','Hiring Organizations'] }
  };
  var params = new URLSearchParams(window.location.search);
  var type = params.get('type') || 'entrepreneurs';
  var d = data[type] || data.entrepreneurs;
  document.getElementById('commCatTitle').textContent = d.title;
  document.getElementById('commCatSub').textContent = 'Explore the ' + d.title + ' community space.';

  var grid = document.getElementById('commCatGrid');
  d.items.forEach(function(i){
    var card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c0-3.5 3-5.5 6-5.5M22 20c0-3.5-3-5.5-6-5.5"/></svg></div><h4>' + i + '</h4>';
    grid.appendChild(card);
  });

  var members = [
    { name:'Ananya Rao', role:d.title.slice(0,-1) || d.title },
    { name:'Michael Chen', role:d.title.slice(0,-1) || d.title },
    { name:'Sarah Wilson', role:d.title.slice(0,-1) || d.title }
  ];
  document.getElementById('commCatMembers').innerHTML = members.map(function(m){
    return '<div class="follow-row"><div class="fr-info"><div class="avatar">' + m.name.split(' ').map(function(w){return w[0];}).join('') + '</div><div><h5>' + m.name + '</h5><span class="role">' + d.title + '</span></div></div><button type="button" class="follow-toggle">Follow</button></div>';
  }).join('');
  document.querySelectorAll('.follow-toggle').forEach(function(btn){
    btn.addEventListener('click', function(){
      btn.classList.toggle('following');
      btn.textContent = btn.classList.contains('following') ? 'Following' : 'Follow';
    });
  });
})();
