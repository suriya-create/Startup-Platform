
  // ---- Sign In: real-time validation, password toggle, spinner, simulated auth ----
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');
  const signInBtn = document.getElementById('signInBtn');
  const formBanner = document.getElementById('formBanner');
  const togglePw = document.getElementById('togglePw');

  function showError(input, errorEl, msg){
    input.classList.add('invalid');
    errorEl.textContent = msg;
    errorEl.classList.add('show');
  }
  function clearError(input, errorEl){
    input.classList.remove('invalid');
    errorEl.classList.remove('show');
  }
  function isValidEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  function validateEmail(){
    const v = emailInput.value.trim();
    if (!v){ showError(emailInput, emailError, 'Email address is required.'); return false; }
    if (!isValidEmail(v)){ showError(emailInput, emailError, 'Enter a valid email address.'); return false; }
    clearError(emailInput, emailError);
    return true;
  }
  function validatePassword(){
    const v = passwordInput.value;
    if (!v){ showError(passwordInput, passwordError, 'Password is required.'); return false; }
    clearError(passwordInput, passwordError);
    return true;
  }

  emailInput.addEventListener('input', validateEmail);
  passwordInput.addEventListener('input', validatePassword);

  togglePw.addEventListener('click', () => {
    const showing = passwordInput.type === 'text';
    passwordInput.type = showing ? 'password' : 'text';
    togglePw.textContent = showing ? 'Show' : 'Hide';
  });

  function showBanner(type, msg){
    formBanner.className = 'form-banner show ' + type;
    formBanner.textContent = msg;
  }

  function setLoading(isLoading){
    signInBtn.classList.toggle('loading', isLoading);
    signInBtn.disabled = isLoading;
  }

  signInBtn.addEventListener('click', async () => {
    const emailOk = validateEmail();
    const passOk = validatePassword();
    if (!emailOk || !passOk){
      showBanner('error', 'Please fix the errors above and try again.');
      return;
    }
    setLoading(true);
    formBanner.classList.remove('show');

    try {
      await window.AppAPI.auth.login(emailInput.value.trim(), passwordInput.value);
      setLoading(false);
      showBanner('info', 'Signed in successfully. Redirecting...');
      const params = new URLSearchParams(window.location.search);
      const redirectTo = params.get('next') || '/founder-dashboard';
      setTimeout(() => { window.AppAPI.navigate(redirectTo); }, 600);
    } catch (err) {
      setLoading(false);
      const msg = (err && err.data && (err.data.detail || err.data.non_field_errors?.[0]))
        || 'Invalid email or password.';
      showBanner('error', msg);
    }
  });

  document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const provider = btn.dataset.provider;
      showBanner('info', `Continue with ${provider} (demo) — a real app would redirect to ${provider}'s OAuth sign-in page here.`);
    });
  });


/* ---- next block ---- */


(function(){
  var btn = document.querySelector('.ai-hub-hamburger');
  var menu = document.querySelector('.ai-hub-mobile-menu');
  if(!btn || !menu) return;

  function openMenu(){
    btn.classList.add('open');
    menu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu(){
    btn.classList.remove('open');
    menu.classList.remove('open');
    document.body.style.overflow = '';
  }
  function toggleMenu(){
    menu.classList.contains('open') ? closeMenu() : openMenu();
  }

  btn.addEventListener('click', function(e){
    e.stopPropagation();
    toggleMenu();
  });
  menu.addEventListener('click', function(e){ e.stopPropagation(); });
  document.addEventListener('click', function(e){
    if (menu.classList.contains('open') && !menu.contains(e.target) && e.target !== btn){
      closeMenu();
    }
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') closeMenu();
  });
  menu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', closeMenu);
  });
  window.addEventListener('resize', function(){
    if (window.innerWidth > 900) closeMenu();
  });
})();
