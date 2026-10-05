(function(){
  var data = {
    'startup-entrepreneurship': { title:'Startup & Entrepreneurship', types:['Startup Founders','Business Coaches','Incubator Mentors','Scale-up Advisors'] },
    'business-strategy': { title:'Business Strategy', types:['Business Consultants','Growth Strategists','Operations Experts','Market Expansion Advisors'] },
    'technology-software': { title:'Technology & Software', types:['Software Architects','Full Stack Developers','Cloud Experts','DevOps Mentors'] },
    'artificial-intelligence': { title:'Artificial Intelligence', types:['AI Engineers','Machine Learning Experts','Data Scientists','Prompt Engineers','AI Product Leaders'] },
    'product-management': { title:'Product Management', types:['Product Managers','UX Strategists','Product Owners','Agile Coaches'] },
    'marketing-branding': { title:'Marketing & Branding', types:['Brand Strategists','SEO Experts','Digital Marketing Leaders','Growth Marketers'] },
    'finance-investment': { title:'Finance & Investment', types:['Angel Investors','Financial Advisors','Venture Capital Experts','Startup Finance Mentors'] },
    'leadership-career': { title:'Leadership & Career Growth', types:['Leadership Coaches','Career Mentors','Executive Coaches','Public Speaking Experts'] }
  };
  var params = new URLSearchParams(window.location.search);
  var type = params.get('type') || 'startup-entrepreneurship';
  var d = data[type] || data['startup-entrepreneurship'];
  document.getElementById('catTitle').textContent = d.title;
  document.getElementById('catSubtitle').textContent = 'Explore mentors specializing in ' + d.title.toLowerCase() + '.';

  var typeListEl = document.getElementById('mentorTypeList');
  typeListEl.innerHTML = '<div class="cat-grid">' + d.types.map(function(t){
    return '<div class="cat-card"><div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></div><h4>' + t + '</h4></div>';
  }).join('') + '</div>';

  var sampleMentors = [
    { id:'101', name:'Dr. Sophia Carter', title: d.types[0] },
    { id:'102', name:'Michael Anderson', title: d.types[Math.min(1,d.types.length-1)] },
    { id:'103', name:'Emily Johnson', title: d.types[Math.min(2,d.types.length-1)] }
  ];
  document.getElementById('catMentorListings').innerHTML = sampleMentors.map(function(m){
    return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + m.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2) + '</div>' +
      '<div class="listing-info"><h4>' + m.name + '</h4><div class="sub">' + m.title + '</div></div></div>' +
      '<div class="listing-actions"><a href="mentor-profile.html?id=' + m.id + '">View Profile</a><a href="book-session.html?mentor=' + m.id + '" class="primary">Book Session</a></div></div>';
  }).join('');
})();
