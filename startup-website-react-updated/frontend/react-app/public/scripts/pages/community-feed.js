(function(){
  var posts = [
    { name:'Ananya Rao', role:'Startup Founder', category:'Startup Updates', content:'Just closed our seed round! Grateful for the mentors and community that helped us get here.', tags:'#Startup #Funding', likes:42 },
    { name:'Michael Chen', role:'Professional', category:'Hiring Posts', content:'We are hiring a Senior React Developer — remote friendly. DM me if interested!', tags:'#Hiring #Remote', likes:31 },
    { name:'Sarah Wilson', role:'Investor', category:'Funding News', content:'Looking for early-stage HealthTech startups to review this quarter.', tags:'#Investing #HealthTech', likes:63 },
    { name:'Tom Becker', role:'Startup Founder', category:'Business Ideas', content:'Exploring an idea around AI-powered tutoring — would love feedback from educators.', tags:'#EdTech #AI', likes:19 },
    { name:'Startup Team', role:'Community', category:'Events', content:'Founder Networking Night is happening next month — save the date!', tags:'#Events #Networking', likes:27 }
  ];
  var activeCat = 'All';
  var listEl = document.getElementById('feedList');
  function render(){
    var filtered = posts.filter(function(p){ return activeCat === 'All' || p.category === activeCat; });
    listEl.innerHTML = filtered.map(function(p){
      return '<div class="feed-post"><div class="feed-post-head"><div class="avatar">' + p.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2) + '</div><div><h5>' + p.name + '</h5><span class="role">' + p.role + ' &middot; ' + p.category + '</span></div></div>' +
        '<p class="content">' + p.content + '</p><div class="hashtags">' + p.tags + '</div>' +
        '<div class="feed-actions"><button type="button">Like (' + p.likes + ')</button><button type="button">Comment</button><button type="button">Share</button><button type="button">Save</button></div></div>';
    }).join('');
  }
  document.querySelectorAll('#feedFilterRow .option-chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      document.querySelectorAll('#feedFilterRow .option-chip').forEach(function(c){ c.classList.remove('selected'); });
      chip.classList.add('selected');
      activeCat = chip.dataset.value;
      render();
    });
  });
  document.querySelector('#feedFilterRow .option-chip').classList.add('selected');
  render();
})();
