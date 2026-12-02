// Halaman Ubah Data Akun. Profil diubah lewat PATCH /api/v1/users/{id}.
const currentUser = EAbsensi.requireAdmin();
if (currentUser) EAbsensi.initShell(currentUser);

const params   = new URLSearchParams(location.search);
const idUrl    = params.get('id');
const surelUrl = (params.get('surel') || '').toLowerCase();

const $ = id => document.getElementById(id);
const form = $('formUbah'), fNama = $('fNama'), fSurel = $('fSurel');
const errNama = $('errNama'), errSurel = $('errSurel'), hintSurel = $('hintSurel');
const btnSimpan = $('btnSimpan'), btnBatal = $('btnBatal');
const btnMuat = $('btnMuat');

let akun = null;
let sedangKirim = false;

const urlDetail = (id) => 'detailakun.html?id=' + encodeURIComponent(id);

function tampilError(el, input, pesan) { el.textContent = pesan; el.classList.add('show'); input.classList.add('invalid'); }
function hapusError(el, input) { el.textContent = ''; el.classList.remove('show'); input.classList.remove('invalid'); }
function tampilHint() { hintSurel.hidden = errSurel.classList.contains('show'); }

function banner(jenis) {
  const b = $('banner'); b.hidden = false; b.classList.toggle('danger', jenis === 'hapus');
  $('bannerTeks').textContent = jenis === 'hapus'
    ? 'Akun tidak ditemukan, kemungkinan sudah dihapus'
    : 'Data telah diubah pihak lain, muat ulang halaman';
  btnSimpan.disabled = true;
}

function pesanError(err, fallback) {
  return (err && err.message) || fallback || 'Terjadi kesalahan. Silakan coba lagi.';
}

async function muatAkun() {
  if (idUrl) return EAbsensi.users.get(idUrl);
  if (surelUrl) {
    const ditemukan = await EAbsensi.users.findByEmail(surelUrl);
    if (ditemukan) return EAbsensi.users.get(ditemukan.id);
  }
  return null;
}

(async function init() {
  if (!currentUser) return;
  if (!idUrl && !surelUrl) { location.replace('beranda.html'); return; }

  fNama.disabled = fSurel.disabled = true;
  btnSimpan.disabled = true;

  try {
    const data = await muatAkun();
    if (!data) {
      location.replace('beranda.html');
      return;
    }
    akun = EAbsensi.normalizeUser(data);

    if (akun.roleNames.some(p => p === 'siswa' || p === 'siswa_inti')) {
      location.replace(urlDetail(akun.id));
      return;
    }

    $('judul').textContent = 'Ubah Data Akun — ' + akun.nama;
    fNama.value = akun.nama; fSurel.value = akun.surel;
    btnBatal.href = urlDetail(akun.id);
    fNama.disabled = fSurel.disabled = false;
    btnSimpan.disabled = false;
    fNama.focus();

    fNama.addEventListener('input', () => hapusError(errNama, fNama));
    fSurel.addEventListener('input', () => { hapusError(errSurel, fSurel); tampilHint(); });
    btnMuat.onclick = () => location.reload();
  } catch (err) {
    fNama.disabled = fSurel.disabled = false;
    if (err && err.code === 'ACCOUNT_NOT_FOUND') { banner('hapus'); return; }
    errNama.textContent = pesanError(err, 'Gagal memuat data akun');
    errNama.classList.add('show');
  }
})();

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (sedangKirim || btnSimpan.disabled || !akun) return;

  const nama = fNama.value.trim().replace(/\s+/g, ' ');
  const surel = fSurel.value.trim();
  hapusError(errNama, fNama);
  hapusError(errSurel, fSurel);

  let valid = true;
  if (!nama) { tampilError(errNama, fNama, 'Nama lengkap wajib diisi.'); valid = false; }
  else if (nama.length < 2) { tampilError(errNama, fNama, 'Nama minimal 2 karakter.'); valid = false; }
  if (!surel) { tampilError(errSurel, fSurel, 'Surel wajib diisi.'); valid = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(surel)) { tampilError(errSurel, fSurel, 'Format surel tidak valid.'); valid = false; }
  tampilHint();
  if (!valid) return;

  sedangKirim = true;
  btnSimpan.disabled = true; btnBatal.classList.add('disabled'); fNama.disabled = fSurel.disabled = true;
  btnSimpan.querySelector('.spin').hidden = false; $('teksSimpan').textContent = 'Menyimpan...';

  try {
    await EAbsensi.users.update(akun.id, {
      name: nama,
      email: surel,
      updated_at: akun.updated_at
    });
    try { sessionStorage.setItem('eabsensi_toast', 'ubah'); } catch (err) {}
    location.href = urlDetail(akun.id);
  } catch (err) {
    sedangKirim = false;
    btnSimpan.disabled = false; btnBatal.classList.remove('disabled'); fNama.disabled = fSurel.disabled = false;
    btnSimpan.querySelector('.spin').hidden = true; $('teksSimpan').textContent = 'Simpan';

    if (err && err.code === 'STALE_DATA') {
      banner('ubah');
    } else if (err && err.code === 'ACCOUNT_NOT_FOUND') {
      banner('hapus');
    } else if (err && err.code === 'ACCOUNT_TYPE_NOT_EDITABLE') {
      location.replace(urlDetail(akun.id));
    } else if (err && err.code === 'EMAIL_ALREADY_EXISTS') {
      tampilError(errSurel, fSurel, 'Surel sudah terdaftar. Gunakan surel lain.');
      tampilHint();
    } else {
      const pesanSurel = err && err.fieldError ? err.fieldError('email') : '';
      const pesanNama  = err && err.fieldError ? err.fieldError('name') : '';
      if (pesanSurel) { tampilError(errSurel, fSurel, pesanSurel); tampilHint(); }
      else if (pesanNama) tampilError(errNama, fNama, pesanNama);
      else tampilError(errSurel, fSurel, pesanError(err, 'Gagal menyimpan perubahan'));
    }
  }
});
