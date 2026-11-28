(function(){
  var grants = {
    '301': { name:'Global Founder Grant', amount:'Up to $250,000', category:'Innovation Grant',
      description:'Supporting entrepreneurs solving real-world challenges through innovation. This non-dilutive grant is designed to help early-stage founders validate and build their solutions without giving up equity.',
      eligibility:'Open to early-stage founders (Idea to MVP stage) with a registered or soon-to-be-registered company.',
      selectionProcess:'Applications are reviewed by a panel of industry experts. Shortlisted founders are invited for a short interview before final selection.',
      documents:'Business plan, founder ID, pitch deck (optional), and a short video introduction.',
      dates:'Applications open now — deadline Aug 15, 2026. Winners announced Sep 15, 2026.' },
    default: { name:'Startup Grant', amount:'Varies', category:'Grant',
      description:'A non-dilutive funding opportunity for eligible startups on the Startup platform.',
      eligibility:'Eligibility varies by grant — review details before applying.',
      selectionProcess:'Applications are reviewed by the grant committee.',
      documents:'Business plan and founder identification.',
      dates:'Check the grant page for current deadlines.' }
  };
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id') || '301';
  var g = grants[id] || grants.default;

  document.getElementById('grantContainer').innerHTML =
    '<div class="detail-header"><div class="listing-logo">' + g.name.slice(0,2).toUpperCase() + '</div>' +
    '<div><h2>' + g.name + '</h2><div class="sub">' + g.category + ' &middot; ' + g.amount + '</div></div></div>' +
    '<div class="detail-section"><h4>Grant Description</h4><p>' + g.description + '</p></div>' +
    '<div class="detail-section"><h4>Founder Eligibility</h4><p>' + g.eligibility + '</p></div>' +
    '<div class="detail-section"><h4>Grant Amount</h4><p>' + g.amount + '</p></div>' +
    '<div class="detail-section"><h4>Selection Process</h4><p>' + g.selectionProcess + '</p></div>' +
    '<div class="detail-section"><h4>Required Documents</h4><p>' + g.documents + '</p></div>' +
    '<div class="detail-section"><h4>Important Dates</h4><p>' + g.dates + '</p></div>';

  document.getElementById('applyGrantLink').href = 'apply-funding.html?program=' + encodeURIComponent(g.name);
})();
