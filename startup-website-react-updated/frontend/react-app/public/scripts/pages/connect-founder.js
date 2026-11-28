(function(){
  var founders = {'201':'Arjun Mehta','202':'Wanjiru Kamau','203':'Aisha Khan'};
  var params = new URLSearchParams(window.location.search);
  var startupId = params.get('startup') || '201';
  var founderName = founders[startupId] || 'the founder';
  document.getElementById('connectHeadline').textContent = 'Connect with ' + founderName;
  document.getElementById('chatFounderName').textContent = founderName;

  var panelEls = document.querySelectorAll('.gs-panel');
  var stepEls = document.querySelectorAll('.gs-step');
  var stepperFill = document.getElementById('stepperFill');
  function goToStep(n){
    panelEls.forEach(function(p){ p.classList.toggle('active', p.dataset.panel == n); });
    stepEls.forEach(function(s){ var sn=parseInt(s.dataset.step,10); s.classList.toggle('active', sn===n); s.classList.toggle('done', sn<n); });
    stepperFill.style.width = (((n-1)/2)*100) + '%';
    window.scrollTo({top:0, behavior:'smooth'});
  }
  document.getElementById('interestForm').addEventListener('submit', function(e){
    e.preventDefault();
    var field = this.querySelector('[data-field="message"]');
    var ok = field.querySelector('textarea').value.trim().length > 3;
    field.classList.toggle('invalid', !ok);
    if(ok){
      goToStep(2);
      var chatBody = document.getElementById('chatBody');
      var msg = document.createElement('div');
      msg.className = 'chat-msg bot';
      msg.textContent = 'Thanks for your interest! Happy to answer any questions about the business.';
      chatBody.appendChild(msg);
    }
  });
  document.getElementById('chatSendBtn').addEventListener('click', function(){
    var input = document.getElementById('chatInput');
    if(!input.value.trim()) return;
    var chatBody = document.getElementById('chatBody');
    var msg = document.createElement('div'); msg.className='chat-msg user'; msg.textContent = input.value.trim();
    chatBody.appendChild(msg);
    input.value = '';
    chatBody.scrollTop = chatBody.scrollHeight;
  });
  document.getElementById('requestMeetingBtn').addEventListener('click', function(){
    document.getElementById('reqSentText').textContent = 'Your meeting request has been sent to ' + founderName + '.';
    goToStep(3);
  });
  goToStep(1);
})();
