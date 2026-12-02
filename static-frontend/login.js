// Halaman login Admin. Token disimpan oleh api.js.
(function () {
  'use strict';

  const params = new URLSearchParams(location.search);
  const errorParam = params.get('error') || '';
  const form = document.getElementById('loginForm');
  const identifierInput = document.getElementById('identifier');
  const passwordInput = document.getElementById('password');
  const errorBox = document.getElementById('loginError');
  const button = document.getElementById('btnLogin');
  const buttonText = document.getElementById('btnLoginText');

  document.getElementById('apiBase').textContent = EAbsensi.API_BASE_URL;

  function safeNext() {
    const next = params.get('next') || '';
    if (!next || /^https?:/i.test(next) || next.startsWith('//') || next.startsWith('login.html')) {
      return 'beranda.html';
    }
    return next;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.add('show');
  }

  function clearError() {
    errorBox.textContent = '';
    errorBox.classList.remove('show');
    identifierInput.classList.remove('invalid');
    passwordInput.classList.remove('invalid');
  }

  const existingUser = EAbsensi.getUser();
  if (existingUser && EAbsensi.isAdmin(existingUser) && EAbsensi.getAccessToken()) {
    location.replace(safeNext());
    return;
  }

  if (errorParam === 'forbidden') {
    showError('Akun yang Anda gunakan tidak memiliki akses Admin untuk halaman manajemen akun.');
  } else if (errorParam === 'expired') {
    showError('Sesi Anda telah berakhir. Silakan masuk kembali.');
  }

  identifierInput.addEventListener('input', clearError);
  passwordInput.addEventListener('input', clearError);

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    clearError();

    const identifier = identifierInput.value.trim();
    const password = passwordInput.value;
    if (!identifier) {
      identifierInput.classList.add('invalid');
      showError('Surel atau username wajib diisi.');
      identifierInput.focus();
      return;
    }
    if (!password) {
      passwordInput.classList.add('invalid');
      showError('Kata sandi wajib diisi.');
      passwordInput.focus();
      return;
    }

    button.disabled = true;
    button.classList.add('loading');
    buttonText.textContent = 'Memproses...';

    try {
      const user = await EAbsensi.login(identifier, password);
      if (!EAbsensi.isAdmin(user)) {
        EAbsensi.clearSession();
        throw new Error('Akun ini tidak memiliki akses Admin. Hubungi administrator sistem.');
      }
      location.replace(safeNext());
    } catch (err) {
      if (err && err.code === 'AUTH_INVALID_CREDENTIALS') {
        showError('Surel/username atau kata sandi salah.');
      } else if (err && err.code === 'AUTH_ACCOUNT_LOCKED') {
        showError('Akun terkunci sementara karena terlalu banyak percobaan login. Coba lagi beberapa saat.');
      } else if (err && err.code === 'AUTH_ACCOUNT_INACTIVE') {
        showError('Akun ini tidak aktif. Hubungi administrator sistem.');
      } else {
        showError((err && err.message) || 'Login gagal. Silakan coba lagi.');
      }
      passwordInput.value = '';
      passwordInput.focus();
    } finally {
      button.disabled = false;
      button.classList.remove('loading');
      buttonText.textContent = 'Masuk';
    }
  });
})();
