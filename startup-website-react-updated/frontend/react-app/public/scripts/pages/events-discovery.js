(function(){
  var activeFilters = {};
  var events = [
    { id:'301', name:'Bangalore Startup Summit', city:'Bangalore', date:'July 14-15, 2026', category:'Startup', format:'Offline' },
    { id:'302', name:'Mumbai Innovation Expo', city:'Mumbai', date:'July 21-22, 2026', category:'Technology', format:'Offline' },
    { id:'303', name:'AI & Technology Conference', city:'Online', date:'Aug 22, 2026', category:'AI', format:'Online' },
    { id:'304', name:'Founder Networking Night', city:'Delhi', date:'Sep 3, 2026', category:'Networking', format:'Offline' },
    { id:'305', name:'Startup Funding Masterclass', city:'Online', date:'Sep 10, 2026', category:'Funding', format:'Online' }
  ];
  var listEl = document.getElementById('eventsList');
  function render(){
    var filtered = events.filter(function(e){
      if(activeFilters.category && e.category !== activeFilters.category) return false;
      if(activeFilters.format && e.format !== activeFilters.format) return false;
      return true;
    });
    listEl.innerHTML = filtered.map(function(e){
      return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + e.city.slice(0,2).toUpperCase() + '</div>' +
        '<div class="listing-info"><h4>' + e.name + '</h4><div class="sub">' + e.city + ' &middot; ' + e.date + '</div></div></div>' +
        '<div class="listing-meta"><span>' + e.category + '</span><span>' + e.format + '</span></div>' +
        '<div class="listing-actions"><a href="event-registration.html?id=' + e.id + '" class="primary">Register</a></div></div>';
    }).join('') || '<p style="color:var(--muted);font-size:13px;">No events match these filters.</p>';
  }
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
