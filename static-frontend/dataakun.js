// ============ DATA AKUN (dipakai bersama oleh beranda & tambahakun) ============
// Total 134 akun untuk tiap tampilan (normal & arsip). 20 akun pertama ditulis manual
// sesuai desain, sisanya (114 akun) dibuat otomatis sebagai data contoh.
// Nanti data ini diganti dengan data dari server/database.

const JUMLAH_AKUN = 134;
const DOMAIN_SEKOLAH = '@sekolah.sch.id';

// ---- 20 akun pertama, tampilan normal (toggle "Tampilkan Arsip" mati) ----
const akunHalaman1 = [
  { nama: 'Aditya Pratama',  surel: 'aditya.p'   , peran: ['Siswa'],                               aktif: true  },
  { nama: 'Ahmad Fauzan',    surel: 'ahmad.f'    , peran: ['Siswa'],                               aktif: true  },
  { nama: 'Alif Ramadhan',   surel: 'alif.r'     , peran: ['Guru Mata Pelajaran'],                 aktif: false },
  { nama: 'Alya Putri',      surel: 'alya.p'     , peran: ['Guru Mata Pelajaran', 'Wali Kelas'],   aktif: true  },
  { nama: 'Ananda Safitri',  surel: 'ananda.s'   , peran: ['Admin / Staf Kurikulum'],              aktif: true  },
  { nama: 'Bagas Wicaksono', surel: 'bagas.w'    , peran: ['Waka Kesiswaan'],                      aktif: true  },
  { nama: 'Citra Maharani',  surel: 'citra.m'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Daffa Kurniawan', surel: 'daffa.k'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Dinda Amelia',    surel: 'dinda.a'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Fajar Nugraha',   surel: 'fajar.n'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Farhan Akbar',    surel: 'farhan.a'   , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Hana Permata',    surel: 'hana.p'     , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Intan Puspita',   surel: 'intan.p'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Kevin Saputra',   surel: 'kevin.s'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Laila Zahra',     surel: 'laila.z'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Muhammad Rizky',  surel: 'muhammad.r' , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Nadia Azzahra',   surel: 'nadia.a'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Putra Mahendra',  surel: 'putra.m'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Rania Oktaviani', surel: 'rania.o'    , peran: ['Siswa Inti'],                          aktif: false },
  { nama: 'Zahra Nabila',    surel: 'zahra.n'    , peran: ['Siswa Inti'],                          aktif: false }
];

// ---- 20 akun pertama, tampilan arsip (daftarnya berbeda: 6 akun pertama berperan Siswa) ----
const arsipHalaman1 = akunHalaman1.map((a, i) => ({
  nama: a.nama,
  surel: a.surel,
  peran: i < 6 ? ['Siswa'] : ['Siswa Inti'],
  aktif: false,
  arsip: true
}));

// ---- Pembuat data contoh (hasilnya selalu sama setiap dimuat) ----
const NAMA_DEPAN = ['Agus','Andini','Arif','Ayu','Bayu','Bella','Cahya','Dewi','Dimas','Eka','Fadli','Gilang','Hendra','Indah','Joko','Kartika','Lukman','Maya','Naufal','Olivia','Prasetyo','Qori','Rendy','Sinta','Tegar','Umi','Vina','Wahyu','Yoga','Zaki'];
const NAMA_BELAKANG = ['Anggraini','Basuki','Cahyono','Darmawan','Firmansyah','Gunawan','Hidayat','Irawan','Kusuma','Lestari','Maulana','Nugroho','Pangestu','Ramadani','Susanto','Utomo','Wijaya','Yulianto'];

// Pola peran & status untuk akun contoh (tampilan normal)
const POLA_NORMAL = [
  { peran: ['Siswa Inti'],                           aktif: false },
  { peran: ['Siswa'],                                aktif: true  },
  { peran: ['Siswa Inti'],                           aktif: false },
  { peran: ['Guru Mata Pelajaran'],                  aktif: true  },
  { peran: ['Siswa Inti'],                           aktif: false },
  { peran: ['Siswa'],                                aktif: true  },
  { peran: ['Guru Mata Pelajaran', 'Wali Kelas'],    aktif: true  },
  { peran: ['Siswa Inti'],                           aktif: false },
  { peran: ['Waka Kurikulum'],                       aktif: true  },
  { peran: ['Siswa'],                                aktif: true  },
  { peran: ['Siswa Inti'],                           aktif: false },
  { peran: ['Waka Kesiswaan'],                       aktif: false },
  { peran: ['Admin / Staf Kurikulum'],               aktif: true  }
];

function buatAkunContoh(jumlah, dipakai, arsip) {
  const hasil = [];
  let n = 0;
  while (hasil.length < jumlah && n < 5000) {
    const depan = NAMA_DEPAN[(n * 7) % NAMA_DEPAN.length];
    const belakang = NAMA_BELAKANG[(n * 5 + Math.floor(n / NAMA_DEPAN.length)) % NAMA_BELAKANG.length];
    n++;
    const nama = depan + ' ' + belakang;
    let surel = (depan + '.' + belakang[0]).toLowerCase();
    if (dipakai.has(nama) || dipakai.has(surel)) continue;
    dipakai.add(nama); dipakai.add(surel);
    hasil.push({ nama, surel });
  }
  hasil.sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  return hasil.map((h, i) => {
    if (arsip) {
      return { nama: h.nama, surel: h.surel, peran: (i % 4 === 0) ? ['Siswa'] : ['Siswa Inti'], aktif: false, arsip: true };
    }
    const p = POLA_NORMAL[i % POLA_NORMAL.length];
    return { nama: h.nama, surel: h.surel, peran: p.peran.slice(), aktif: p.aktif };
  });
}

function susunDaftar(halaman1, arsip) {
  const dipakai = new Set();
  halaman1.forEach(a => { dipakai.add(a.nama); dipakai.add(a.surel); });
  const sisa = buatAkunContoh(JUMLAH_AKUN - halaman1.length, dipakai, arsip);
  return halaman1.concat(sisa).map(a => Object.assign({}, a, { surel: a.surel + DOMAIN_SEKOLAH }));
}

const STORAGE_KEY = 'eabsensi_akun_baru';
const akunAwal = susunDaftar(akunHalaman1, false);       // 134 akun, tampilan normal
// ---- Perubahan dari halaman Detail (hapus / ubah / aktifkan) disimpan di localStorage ----
const KEY_HAPUS = 'eabsensi_akun_hapus';   // daftar surel akun yang dihapus
const KEY_UBAH  = 'eabsensi_akun_ubah';    // { surel: {nama, aktif, alasan, sejak, arsip} }
function bacaLS(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function tulisLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
// "kunci" = surel asli akun (tidak berubah walau surel diganti), dipakai sebagai pengenal tetap
function terapkanPerubahan(daftar) {
  const hapus = new Set(bacaLS(KEY_HAPUS, [])), ubah = bacaLS(KEY_UBAH, {});
  return daftar.map(a => Object.assign({}, a, { kunci: (a.kunci || a.surel).toLowerCase() }))
               .filter(a => !hapus.has(a.kunci))
               .map(a => Object.assign(a, ubah[a.kunci] || {}));
}
function simpanUbah(kunci, data) {   // tiap simpan menaikkan nomor versi (untuk deteksi perubahan dari pihak lain)
  const ubah = bacaLS(KEY_UBAH, {}), k = kunci.toLowerCase();
  const lama = ubah[k] || {};
  ubah[k] = Object.assign(lama, data, { v: (lama.v || 0) + 1 }); tulisLS(KEY_UBAH, ubah);
}
function hapusPermanen(kunci) {
  const k = kunci.toLowerCase(), h = bacaLS(KEY_HAPUS, []);
  if (!h.includes(k)) h.push(k);
  tulisLS(KEY_HAPUS, h);
  tulisLS(STORAGE_KEY, bacaLS(STORAGE_KEY, []).filter(a => (a.kunci || a.surel).toLowerCase() !== k));
}
function pulihkanSurel(surel) {  // dipakai Tambah Akun: surel yang pernah dihapus boleh dipakai lagi
  const k = surel.toLowerCase();
  tulisLS(KEY_HAPUS, bacaLS(KEY_HAPUS, []).filter(x => x !== k));
  const u = bacaLS(KEY_UBAH, {}); delete u[k]; tulisLS(KEY_UBAH, u);
}
const accountsArsip = terapkanPerubahan(susunDaftar(arsipHalaman1, true)).filter(a => a.arsip !== false);

// ============ PENYIMPANAN AKUN BARU (localStorage) ============
// Akun yang ditambah lewat halaman Tambah Akun disimpan di browser, jadi tidak hilang saat refresh.
function muatAkunBaru() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(data) ? data : [];
  } catch (e) { return []; }
}
function simpanAkunBaru() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts.filter(a => a.baru)));
  } catch (e) { /* abaikan jika penyimpanan diblokir */ }
}
const accounts = terapkanPerubahan(akunAwal.concat(muatAkunBaru()));

// ============ HAK AKSES HALAMAN MANAJEMEN AKUN ============
// Halaman ini hanya untuk peran "Admin / Staf Kurikulum". Pengguna lain melihat "Akses Ditolak".
// Saat ini login-nya masih contoh (selalu Dedi Admin). Untuk melihat tampilan Akses Ditolak,
// tambahkan  ?sebagai=guru  di akhir alamat halaman mana pun (kembali normal dengan ?sebagai=admin).
const URL_DASHBOARD = '#';   // ganti dengan alamat halaman Beranda/Dashboard
const DAFTAR_PENGGUNA = {
  admin: { nama: 'Dedi Admin',   peran: 'Admin',               inisial: 'DA', boleh: true  },
  guru:  { nama: 'Rina Safitri', peran: 'Guru Mata Pelajaran', inisial: 'RS', boleh: false }
};
const penggunaAktif = (function () {
  let kode = 'admin';
  try {
    const q = new URLSearchParams(location.search).get('sebagai');
    if (q && DAFTAR_PENGGUNA[q]) sessionStorage.setItem('eabsensi_pengguna', q);
    kode = sessionStorage.getItem('eabsensi_pengguna') || 'admin';
  } catch (e) {}
  return DAFTAR_PENGGUNA[kode] || DAFTAR_PENGGUNA.admin;
})();

(function terapkanAkses() {
  const profil = document.querySelector('.profile');
  if (profil) {
    profil.querySelector('.avatar').textContent = penggunaAktif.inisial;
    profil.querySelector('.profile-text strong').textContent = penggunaAktif.nama;
    profil.querySelector('.profile-text small').textContent = penggunaAktif.peran;
  }
  if (penggunaAktif.boleh) return;
  const isi = document.querySelector('main .content');
  if (!isi) return;
  isi.style.display = 'none';   // isi asli disembunyikan, bukan dihapus, supaya skrip halaman tidak error
  isi.insertAdjacentHTML('afterend', `
    <section class="content akses-ditolak">
      <div class="ad-card">
        <svg viewBox="0 0 48 48" class="ad-ico" aria-hidden="true"><rect x="9" y="20" width="30" height="24" rx="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 20v-6a9 9 0 0 1 18 0v6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="30" r="2.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M24 33v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
        <h2>Akses Ditolak</h2>
        <p>Anda tidak memiliki akses ke halaman ini</p>
        <a href="${URL_DASHBOARD}" class="ad-btn">Kembali ke Dashboard</a>
      </div>
    </section>`);
})();
