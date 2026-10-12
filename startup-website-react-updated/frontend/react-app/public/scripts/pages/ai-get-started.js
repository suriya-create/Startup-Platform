
  // ---- Create Account: real-time validation, password strength, spinner, simulated flow ----
  const fullnameInput = document.getElementById('fullname');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmInput = document.getElementById('confirm-password');
  const termsCheck = document.getElementById('termsCheck');

  const fullnameError = document.getElementById('fullnameError');
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');
  const confirmError = document.getElementById('confirmError');
  const termsError = document.getElementById('termsError');

  const pwStrengthBar = document.getElementById('pwStrengthBar');
  const createBtn = document.getElementById('createBtn');
  const formBanner = document.getElementById('formBanner');

  function showError(input, errorEl, msg){
    if (input) input.classList.add('invalid');
    errorEl.textContent = msg;
    errorEl.classList.add('show');
  }
  function clearError(input, errorEl){
    if (input) input.classList.remove('invalid');
    errorEl.classList.remove('show');
  }
  function isValidEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  function validateFullname(){
    if (!fullnameInput.value.trim()){ showError(fullnameInput, fullnameError, 'Full name is required.'); return false; }
    clearError(fullnameInput, fullnameError);
    return true;
  }
  function validateEmail(){
    const v = emailInput.value.trim();
    if (!v){ showError(emailInput, emailError, 'Email address is required.'); return false; }
    if (!isValidEmail(v)){ showError(emailInput, emailError, 'Enter a valid email address.'); return false; }
    clearError(emailInput, emailError);
    return true;
  }

  function passwordScore(v){
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    return score; // 0-4
  }
  function updateStrengthBar(){
    const score = passwordScore(passwordInput.value);
    const pct = (score / 4) * 100;
    pwStrengthBar.style.width = pct + '%';
    pwStrengthBar.style.background = score <= 1 ? '#E42527' : score === 2 ? '#F9B21D' : score === 3 ? '#CADCED' : '#049949';
  }
  function validatePassword(){
    const v = passwordInput.value;
    if (!v){ showError(passwordInput, passwordError, 'Password is required.'); return false; }
    if (v.length < 8){ showError(passwordInput, passwordError, 'Password must be at least 8 characters.'); return false; }
    clearError(passwordInput, passwordError);
    return true;
  }
  function validateConfirm(){
    if (confirmInput.value !== passwordInput.value || !confirmInput.value){
      showError(confirmInput, confirmError, 'Passwords do not match.');
      return false;
    }
    clearError(confirmInput, confirmError);
    return true;
  }
  function validateTerms(){
    if (!termsCheck.checked){
      showError(null, termsError, 'You must agree to the Terms of Service and Privacy Policy.');
      return false;
    }
    clearError(null, termsError);
    return true;
  }

  fullnameInput.addEventListener('input', validateFullname);
  emailInput.addEventListener('input', validateEmail);
  passwordInput.addEventListener('input', () => { updateStrengthBar(); validatePassword(); if (confirmInput.value) validateConfirm(); });
  confirmInput.addEventListener('input', validateConfirm);
  termsCheck.addEventListener('change', validateTerms);

  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      const showing = target.type === 'text';
      target.type = showing ? 'password' : 'text';
      btn.textContent = showing ? 'Show' : 'Hide';
    });
  });

  function showBanner(type, msg){
    formBanner.className = 'form-banner show ' + type;
    formBanner.textContent = msg;
  }
  function setLoading(isLoading){
    createBtn.classList.toggle('loading', isLoading);
    createBtn.disabled = isLoading;
  }

  createBtn.addEventListener('click', async () => {
    const checks = [validateFullname(), validateEmail(), validatePassword(), validateConfirm(), validateTerms()];
    if (checks.includes(false)){
      showBanner('error', 'Please fix the errors above before continuing.');
      return;
    }
    setLoading(true);
    formBanner.classList.remove('show');

    try {
      await window.AppAPI.auth.register({
        email: emailInput.value.trim(),
        password: passwordInput.value,
        confirmPassword: confirmInput.value,
        fullName: fullnameInput.value.trim(),
      });
      setLoading(false);
      showBanner('success', 'Your account has been created. Check your email for a verification code. Redirecting...');
      setTimeout(() => { window.AppAPI.navigate('/founder-dashboard'); }, 900);
    } catch (err) {
      setLoading(false);
      const fieldErrors = err && err.data && typeof err.data === 'object' ? err.data : null;
      const firstFieldError = fieldErrors && Object.values(fieldErrors)[0];
      const msg = (Array.isArray(firstFieldError) ? firstFieldError[0] : firstFieldError)
        || (err && err.message)
        || 'Could not create your account. Please try again.';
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
