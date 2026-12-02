// Halaman Tambah Akun Staf. Akun dibuat lewat POST /api/v1/users.
const currentUser = EAbsensi.requireAdmin();
if (currentUser) EAbsensi.initShell(currentUser);

const formAkun = document.getElementById('formAkun');
const fNama    = document.getElementById('fNama');
const fSurel   = document.getElementById('fSurel');
const roleGrid = document.getElementById('roleGrid');
const errNama  = document.getElementById('errNama');
const errSurel = document.getElementById('errSurel');
const errPeran = document.getElementById('errPeran');
const btnSimpan = formAkun.querySelector('.btn-save');
let sedangKirim = false;

function tampilError(el, input, pesan) {
  el.textContent = pesan;
  el.classList.add('show');
  if (input) input.classList.add('invalid');
}
function hapusError(el, input) {
  el.textContent = '';
  el.classList.remove('show');
  if (input) input.classList.remove('invalid');
}

// Hapus pesan error begitu pengguna mulai memperbaiki isiannya
fNama.addEventListener('input',  () => hapusError(errNama, fNama));
fSurel.addEventListener('input', () => hapusError(errSurel, fSurel));
roleGrid.addEventListener('change', () => hapusError(errPeran));

formAkun.addEventListener('submit', async e => {
  e.preventDefault();
  if (sedangKirim) return;

  const nama  = fNama.value.trim().replace(/\s+/g, ' ');
  const surel = fSurel.value.trim();
  const peranLabel = Array.from(roleGrid.querySelectorAll('input:checked')).map(i => i.value);
  const peran = peranLabel.map(label => EAbsensi.ROLE_NAME_BY_LABEL[label]).filter(Boolean);
  let valid = true;

  hapusError(errNama, fNama);
  hapusError(errSurel, fSurel);
  hapusError(errPeran, null);

  if (!nama) {
    tampilError(errNama, fNama, 'Nama lengkap wajib diisi.');
    valid = false;
  } else if (nama.length < 2) {
    tampilError(errNama, fNama, 'Nama minimal 2 karakter.');
    valid = false;
  }

  if (!surel) {
    tampilError(errSurel, fSurel, 'Surel wajib diisi.');
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(surel)) {
    tampilError(errSurel, fSurel, 'Format surel tidak valid.');
    valid = false;
  }

  if (peran.length === 0) {
    tampilError(errPeran, null, 'Pilih minimal satu peran.');
    valid = false;
  }

  if (!valid) return;

  sedangKirim = true;
  btnSimpan.disabled = true;
  btnSimpan.textContent = 'Menyimpan...';

  try {
    await EAbsensi.users.create({ name: nama, email: surel, roles: peran });

    // Beri tahu halaman beranda akun mana yang baru, supaya animasinya muncul di sana
    try { sessionStorage.setItem('eabsensi_akun_baru_surel', surel.toLowerCase()); } catch (err) {}
    window.location.href = 'beranda.html';
  } catch (err) {
    sedangKirim = false;
    btnSimpan.disabled = false;
    btnSimpan.textContent = 'Simpan';

    const pesanSurel = err && err.fieldError ? err.fieldError('email') : '';
    const pesanNama  = err && err.fieldError ? err.fieldError('name') : '';
    const pesanPeran = err && err.fieldError ? err.fieldError('roles') : '';

    if (err && err.code === 'EMAIL_ALREADY_EXISTS') {
      tampilError(errSurel, fSurel, 'Surel ini sudah terdaftar.');
    } else if (pesanSurel) {
      tampilError(errSurel, fSurel, pesanSurel);
    } else if (pesanNama) {
      tampilError(errNama, fNama, pesanNama);
    } else if (pesanPeran) {
      tampilError(errPeran, null, pesanPeran);
    } else if (err && (err.code === 'ROLE_NOT_ASSIGNABLE' || err.code === 'INVALID_ROLE_COMBINATION' || err.code === 'ROLE_NOT_FOUND')) {
      tampilError(errPeran, null, err.message || 'Kombinasi peran tidak valid.');
    } else {
      tampilError(errSurel, fSurel, (err && err.message) || 'Gagal menyimpan akun. Silakan coba lagi.');
    }
    fSurel.focus();
  }
});

if (currentUser) fNama.focus();
