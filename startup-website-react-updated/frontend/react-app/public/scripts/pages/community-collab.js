(function(){
  var data = {
    cofounders: { title:'Find Co-Founders', sub:'Meet entrepreneurs looking for business partners.',
      items:[{n:'Wanjiru Kamau',d:'Looking for a technical co-founder for an AgriTech startup.'},{n:'Carlos Rivera',d:'FinTech founder seeking a co-founder with growth marketing experience.'}] },
    teams: { title:'Join Startup Teams', sub:'Startups searching for developers, designers, marketers, and business professionals.',
      items:[{n:'Agrivo',d:'Looking for a Frontend Developer to join a 4-person team.'},{n:'PayNest',d:'Hiring a Product Designer for our early-stage fintech product.'}] },
    projects: { title:'Find Freelance Projects', sub:'Connect with businesses seeking skilled professionals.',
      items:[{n:'E-Commerce Redesign',d:'UI/UX project for a growing online retailer.'},{n:'AI Chatbot Build',d:'Looking for an ML engineer to build a customer support bot.'}] },
    networking: { title:'Build Professional Networks', sub:'Connect with professionals, follow members, and message directly.',
      items:[{n:'Emily Johnson',d:'Marketing Strategist open to networking with fellow founders.'},{n:'Daniel Morgan',d:'Full Stack Developer active in the AI community.'}] },
    discussions: { title:'Learn from Experts', sub:'Live discussions, Q&A sessions, AMAs, and knowledge sharing.',
      items:[{n:'AMA: Raising a Seed Round',d:'Live Q&A with experienced founders and investors.'},{n:'Discussion: Scaling Remote Teams',d:'Community discussion on hiring and managing remote teams.'}] }
  };
  var params = new URLSearchParams(window.location.search);
  var type = params.get('type') || 'cofounders';
  var d = data[type] || data.cofounders;
  document.getElementById('collabTitle').textContent = d.title;
  document.getElementById('collabSub').textContent = d.sub;
  document.getElementById('collabList').innerHTML = d.items.map(function(item){
    return '<div class="listing-card"><div class="listing-top"><div class="listing-logo">' + item.n.slice(0,2).toUpperCase() + '</div>' +
      '<div class="listing-info"><h4>' + item.n + '</h4></div></div><div class="sub">' + item.d + '</div>' +
      '<div class="listing-actions"><button type="button" class="primary">Connect</button><button type="button">Save</button></div></div>';
  }).join('');
})();
