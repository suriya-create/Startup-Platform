(function(){
  var stages = [
    { title:'Application Submitted', desc:'Your founder application was received.', status:'approved', eta:'Completed' },
    { title:'Profile Verification', desc:'We verified your founder profile details.', status:'approved', eta:'Completed' },
    { title:'Business Review', desc:'Our team is reviewing your business information and plan.', status:'inreview', eta:'Est. 2-3 business days' },
    { title:'Document Verification', desc:'Pitch deck, financials, and supporting documents are checked.', status:'pending', eta:'Pending previous step' },
    { title:'Expert Evaluation', desc:'Industry experts evaluate your startup\'s potential.', status:'pending', eta:'Pending previous step' },
    { title:'Investor Ready', desc:'Your startup is marked ready to be shown to investors.', status:'pending', eta:'Pending previous step' },
    { title:'Published on Startup Platform', desc:'Your startup profile goes live for the community.', status:'pending', eta:'Pending previous step' },
    { title:'Eligible for Funding & Investor Connections', desc:'Unlock funding applications and direct investor introductions.', status:'pending', eta:'Pending previous step' }
  ];
  var badgeLabel = { approved:'Approved', inreview:'In Review', pending:'Pending' };
  var dotContent = { approved:'✓', inreview:'●', pending:'' };

  var container = document.getElementById('statusTimeline');
  container.innerHTML = stages.map(function(s, i){
    return '<div class="status-item ' + s.status + '">' +
      '<div class="status-dot">' + (dotContent[s.status] || (i+1)) + '</div>' +
      '<div class="status-content">' +
        '<h4>' + s.title + '</h4>' +
        '<p>' + s.desc + '</p>' +
        '<p style="margin-top:4px;">' + s.eta + '</p>' +
        '<span class="status-badge ' + s.status + '">' + badgeLabel[s.status] + '</span>' +
      '</div></div>';
  }).join('');
})();
