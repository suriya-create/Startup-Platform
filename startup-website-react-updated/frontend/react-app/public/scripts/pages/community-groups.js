(function(){
  var groups = ['AI Community','Startup Founders','Freelancers','Investors Club','Women Entrepreneurs','Student Innovators','Product Builders','Open Source Developers'];
  var grid = document.getElementById('groupsGrid');
  groups.forEach(function(g){
    var members = Math.floor(Math.random()*8000)+500;
    var card = document.createElement('div');
    card.className = 'group-card';
    card.innerHTML = '<div class="icon" style="margin:0 auto;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:19px;height:19px;"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c0-3.5 3-5.5 6-5.5M22 20c0-3.5-3-5.5-6-5.5"/></svg></div><h4>' + g + '</h4><p>' + members.toLocaleString() + ' members</p><button type="button" class="gs-btn gs-btn-outline join-group">Join Group</button>';
    var btn = card.querySelector('.join-group');
    btn.addEventListener('click', function(){
      var joined = btn.textContent.trim() === 'Joined ✓';
      btn.textContent = joined ? 'Join Group' : 'Joined ✓';
    });
    grid.appendChild(card);
  });
})();
