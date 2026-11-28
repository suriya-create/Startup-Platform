(function(){
  var resources = [
    { title:'How to Raise Funding', desc:'A step-by-step overview of the fundraising process.' },
    { title:'Pitch Deck Templates', desc:'Proven templates to structure a compelling pitch deck.' },
    { title:'Business Plan Guide', desc:'Build a business plan that investors take seriously.' },
    { title:'Financial Planning', desc:'Model your finances and plan for sustainable growth.' },
    { title:'Investor Pitch Tips', desc:'Practical advice for presenting to investors with confidence.' },
    { title:'Due Diligence Preparation', desc:'Get your documents and data room ready ahead of time.' },
    { title:'Startup Valuation', desc:'Understand how startups are valued at each funding stage.' },
    { title:'Grant Writing Guide', desc:'Write grant applications that stand out to reviewers.' },
    { title:'Founder Success Stories', desc:'Learn from founders who successfully raised funding.' },
    { title:'Video Tutorials', desc:'Short videos covering fundraising fundamentals.' },
    { title:'Downloadable Resources', desc:'Checklists, worksheets, and templates to download.' }
  ];
  var grid = document.getElementById('resourceGrid');
  resources.forEach(function(r){
    var card = document.createElement('div');
    card.className = 'dash-card';
    card.innerHTML = '<div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/></svg></div><h4>' + r.title + '</h4><p>' + r.desc + '</p>';
    grid.appendChild(card);
  });
})();
