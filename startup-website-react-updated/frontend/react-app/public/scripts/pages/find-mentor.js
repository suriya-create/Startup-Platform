(function(){
  var activeFilters = {};
  var mentors = [
    { id:'101', name:'Dr. Sophia Carter', title:'Startup Advisor & Angel Investor', category:'Startup', stage:'Idea', price:'Paid', availability:'Available Now', rating:4.9, expertise:'Startup Growth, Fundraising, Leadership' },
    { id:'102', name:'Michael Anderson', title:'Technology Mentor', category:'Technology', stage:'Growth', price:'Free', availability:'Available Now', rating:4.9, expertise:'React, Python, Django, Cloud Computing' },
    { id:'103', name:'Emily Johnson', title:'Marketing & Brand Consultant', category:'Marketing', stage:'Growth', price:'Paid', availability:'Available Now', rating:4.8, expertise:'SEO, Branding, Digital Marketing' }
  ];
  var listEl = document.getElementById('mentorListings');
  function render(){
    var filtered = mentors.filter(function(m){
      if(activeFilters.category && m.category !== activeFilters.category) return false;
      if(activeFilters.stage && m.stage !== activeFilters.stage) return false;
      if(activeFilters.price && m.price !== activeFilters.price) return false;
      if(activeFilters.availability && m.availability !== activeFilters.availability) return false;
      return true;
    });
    listEl.innerHTML = filtered.map(function(m){
      return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + m.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2) + '</div>' +
        '<div class="listing-info"><h4>' + m.name + '</h4><div class="sub">' + m.title + '</div></div></div>' +
        '<div class="listing-meta"><span>★ ' + m.rating + '</span><span>' + m.price + '</span><span>' + m.availability + '</span></div>' +
        '<div class="sub">' + m.expertise + '</div>' +
        '<div class="listing-actions"><a href="mentor-profile.html?id=' + m.id + '">View Profile</a><a href="book-session.html?mentor=' + m.id + '" class="primary">Book Session</a></div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No mentors match these filters.</p>';
  }
  document.getElementById('mentorSearchBtn').addEventListener('click', render);
  document.querySelectorAll('.filter-sidebar .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      var group = chip.dataset.filter;
      document.querySelectorAll('.filter-sidebar .option-chip[data-filter="' + group + '"]').forEach(function(c){ c.classList.remove('selected'); });
      if(activeFilters[group] === chip.dataset.value){ delete activeFilters[group]; }
      else{ chip.classList.add('selected'); activeFilters[group] = chip.dataset.value; }
      render();
    });
  });
  render();
})();
