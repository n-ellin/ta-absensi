// Halaman Detail Akun. Data & aksi berasal dari backend E-Absensi.
const currentUser = EAbsensi.requireAdmin();
if (currentUser) EAbsensi.initShell(currentUser);

const params = new URLSearchParams(location.search);
const idUrl  = params.get('id');
const surelUrl = (params.get('surel') || '').toLowerCase();
const root   = document.getElementById('detail');
const SISWA  = ['Siswa', 'Siswa Inti'];
const ALASAN_LABEL = { graduated: 'Lulus', transferred: 'Keluar / Mutasi', other: 'Lainnya' };
let akun = null;

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico = (n) => `<svg><use href="#i-${n}"/></svg>`;
const isSiswa = a => a && a.roleNames.some(p => p === 'siswa' || p === 'siswa_inti');
function nisn(a) {
  if (a && a.nisn) return a.nisn;
  let h = 0; for (const c of a.surel) h = (h * 31 + c.charCodeAt(0)) % 1e8;
  return '00' + String(h).padStart(8, '0');
}
function tanggal(value, fallback) {
  const teks = EAbsensi.formatDate(value);
  return teks || fallback || '-';
}
function pesanError(err, fallback) {
  return (err && err.message) || fallback || 'Terjadi kesalahan. Silakan coba lagi.';
}

// ---- Toast hijau ----
let toastT;
function toast(pesan) {
  document.getElementById('toastTeks').textContent = pesan;
  const t = document.getElementById('toastOk'); t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3000);
}
document.getElementById('toastX').onclick = () => document.getElementById('toastOk').classList.remove('show');

// ---- Modal ----
function modal(html, setelahTampil, kelas) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal ${kelas || ''}" role="dialog" aria-modal="true">${html}</div>`;
  const tutup = () => bg.remove();
  bg.addEventListener('mousedown', e => { if (e.target === bg) tutup(); });
  bg.addEventListener('keydown', e => { if (e.key === 'Escape') tutup(); });
  bg.querySelectorAll('[data-tutup]').forEach(b => b.onclick = tutup);
  document.body.appendChild(bg); setelahTampil && setelahTampil(bg, tutup);
}

// ---- Muat data ----
async function cariAkun() {
  try {
    let data = null;
    if (idUrl) {
      data = await EAbsensi.users.get(idUrl);
    } else if (surelUrl) {
      const ditemukan = await EAbsensi.users.findByEmail(surelUrl);
      if (ditemukan) data = await EAbsensi.users.get(ditemukan.id);
    }
    return data ? EAbsensi.normalizeUser(data) : null;
  } catch (err) {
    if (err && err.code === 'ACCOUNT_NOT_FOUND') return null;
    throw err;
  }
}

function tampilTidakDitemukan() {
  document.getElementById('toastOk').classList.remove('show');
  root.innerHTML = `<div class="nf"><div class="empty-state">
    <img class="empty-illustration" src="sekolah.png" alt="Akun tidak ditemukan">
    <h3 class="empty-title">Akun tidak ditemukan</h3>
    <p class="empty-desc">Akun ini mungkin sudah dihapus atau alamat yang dibuka salah.</p>
    <a href="beranda.html" class="dbtn dbtn-dark">${ico('arrowleft')}Kembali ke Daftar Akun</a></div></div>`;
}

function tampilError(pesan) {
  root.innerHTML = `<div class="nf"><div class="empty-state">
    <h3 class="empty-title">Gagal memuat data</h3>
    <p class="empty-desc">${esc(pesan)}</p>
    <button type="button" class="dbtn dbtn-dark" id="btnUlang">Muat Ulang</button></div></div>`;
  document.getElementById('btnUlang').onclick = () => location.reload();
}

// ---- Tampilan ----
function render() {
  const siswa = isSiswa(akun), arsip = akun.arsip === true;
  const badge = akun.aktif ? '<span class="badge badge-aktif">Aktif</span>' : '<span class="badge badge-nonaktif">Tidak aktif</span>';
  const badgeArsip = arsip ? `<span class="badge" style="display:inline-flex;gap:4px;align-items:center;background:#ececec;color:#666;border:1px solid #ccc">${ico('archive').replace('<svg>','<svg style="width:12px;height:12px">')}Arsip</span>` : '';
  const chips = akun.peran.map(p => {
    const kunciPeran = SISWA.includes(p) || p === 'Wali Kelas';
    return `<span class="${chipClass(p)}">${kunciPeran ? ico('lock') + ' ' : ''}${esc(p)}</span>`;
  }).join('');
  const catatan = [siswa ? 'Otomatis dari registrasi' : '', akun.peran.includes('Wali Kelas') ? 'Diatur di Manajemen Wali Kelas' : ''].filter(Boolean).join(' · ');
  const alasan = alasanLabel(akun.alasan) || (siswa ? 'Keluar/Mutasi' : 'Dinonaktifkan oleh Admin');
  const sejak  = tanggal(akun.sejak);
  const diriSendiri = currentUser && akun.id === currentUser.id;

  root.innerHTML = `
    <div class="d-head">
      <div class="d-title"><h1>${esc(akun.nama)}</h1>${badge}${badgeArsip}
        ${arsip ? `<div class="d-sub">Diarsipkan otomatis pada ${esc(tanggal(akun.mentah.archived_at))}</div>` : ''}</div>
      <div class="d-actions">
        <button class="dbtn" id="bUbah" ${siswa ? 'disabled data-tip="Data siswa dikelola di Data Master Siswa"' : ''}>${ico('pencil')}Ubah</button>
        ${akun.aktif ? `<button class="dbtn dbtn-warn" id="bStatus" ${diriSendiri ? 'disabled data-tip="Tidak dapat mengubah status akun sendiri"' : ''}>${ico('userx')}Nonaktifkan</button>`
                     : `<button class="dbtn dbtn-dark" id="bStatus" ${diriSendiri ? 'disabled data-tip="Tidak dapat mengubah status akun sendiri"' : ''}>${ico("usercheck")}Aktifkan</button>`}
        <button class="dbtn" id="bPeran">${ico('shield')}Kelola Peran</button>
        ${siswa || diriSendiri ? '' : `<button class="dbtn dbtn-danger" id="bHapus">${ico('trash')}Hapus Akun</button>`}
      </div>
    </div>
    <div class="d-grid">
      <div class="d-card"><h3>${ico("usercheck")}Informasi Akun</h3>
        <div class="d-row"><span>Surel</span><b>${esc(akun.surel)}</b></div>
        ${siswa ? `<div class="d-row"><span>NISN</span><b class="nisn">${esc(nisn(akun))} ${ico('lock')}</b></div>` : ''}
        <div class="d-row"><span>Dibuat</span><b>${esc(tanggal(akun.dibuat))}</b></div>
      </div>
      <div class="d-card"><h3>${ico('shield')}Peran Akun Ini</h3>
        <div class="d-chips">${chips}</div>${catatan ? `<div class="d-note">${catatan}</div>` : ''}
      </div>
    </div>
    ${akun.aktif ? '' : `<div class="d-info">
      <div class="d-info-top"><span>${ico('alert')}Informasi Tidak Aktif</span><small>${ico('lock')}Hanya terlihat oleh Admin</small></div>
      <div class="d-info-body"><div>ALASAN<b>${esc(alasan)}</b></div><div>TIDAK AKTIF SEJAK<b>${esc(sejak)}</b></div></div></div>`}`;

  document.getElementById('bStatus').onclick = akun.aktif ? nonaktifkanAkun : aktifkanAkun;
  const u = document.getElementById('bUbah'); if (u && !siswa) u.onclick = () => { location.href = 'ubahakun.html?id=' + encodeURIComponent(akun.id); };
  const p = document.getElementById('bPeran'); if (p) p.onclick = kelolaPeran;
  const h = document.getElementById('bHapus'); if (h) h.onclick = hapusAkun;
}
function alasanLabel(kode) { return ALASAN_LABEL[kode] || kode || ''; }
function chipClass(role) {
  if (SISWA.includes(role)) return 'chip';
  if (role === 'Admin / Staf Kurikulum') return 'chip chip-dark';
  return 'chip chip-fill';
}

// ---- Aksi status ----
async function ubahStatus(payload, pesanSukses) {
  try {
    const data = await EAbsensi.users.setStatus(akun.id, payload);
    akun = EAbsensi.normalizeUser(data);
    render();
    toast(pesanSukses);
    return null;
  } catch (err) {
    toast(pesanError(err, 'Gagal mengubah status akun'));
    return err;
  }
}

async function nonaktifkanAkun() {
  const opsi = (isSiswa(akun) ? [{ value: 'graduated', label: 'Lulus' }] : [])
    .concat([{ value: 'transferred', label: 'Keluar / Mutasi' }, { value: 'other', label: 'Lainnya' }]);
  let adminTerakhir = false;
  if (akun.roleNames.includes('admin')) {
    try {
      const daftar = await EAbsensi.users.list({ status: 'active', role: ['admin'], limit: 1 });
      adminTerakhir = !!daftar && daftar.meta && daftar.meta.total <= 1;
    } catch (err) { /* abaikan: backend tetap memvalidasi */ }
  }

  const inisial = akun.nama.split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase();
  const chips = akun.peran.map(p => `<span class="${chipClass(p)}">${SISWA.includes(p) || p === 'Wali Kelas' ? ico('lock') + ' ' : ''}${esc(p)}</span>`).join('');

  modal(`<h3 class="am-title"><span class="dr-ico rd">${ico('userx')}</span>Nonaktifkan Akun?</h3>
    <div class="am-card nk-card"><span class="am-av">${esc(inisial)}</span>
      <div class="am-info"><div class="nk-nm"><b>${esc(akun.nama)}</b>${chips}</div><span>${esc(akun.surel)}</span></div></div>
    <div class="nk-lbl">Alasan Menonaktifkan <span class="nk-req">*</span></div>
    <div class="nk-dd"><button type="button" class="nk-sel" id="nkSel"><span id="nkTeks" class="ph">Pilih alasan</span>${ico('chevdown')}</button>
      <div class="nk-menu" id="nkMenu" hidden>${opsi.map(o => `<div class="nk-opt" data-v="${o.value}">${o.label}</div>`).join('')}</div></div>
    <small class="nk-err" id="nkErr" hidden></small>
    <div class="nk-warn">${ico('alert')}<span>Akun tidak akan bisa login dan seluruh sesi aktifnya langsung berakhir.</span></div>
    <div class="nk-warn" id="nkBlok" hidden>${ico('info')}<span id="nkBlokTeks"></span></div>
    <div class="modal-act"><button class="dbtn" id="nkBatal">Batal</button><button class="dbtn dbtn-merah" id="nkOk">Nonaktifkan</button></div>`,
  (bg, tutupAsli) => {
    const $ = s => bg.querySelector(s);
    const sel = $('#nkSel'), menu = $('#nkMenu'), err = $('#nkErr'), ok = $('#nkOk');
    let pilihan = '';
    const blok = (teks) => { $('#nkBlokTeks').textContent = teks; $('#nkBlok').hidden = false; ok.disabled = true; };
    const galat = (teks, el) => { err.textContent = teks; err.hidden = false; (el || sel).classList.add('invalid'); };
    const bersih = () => { err.hidden = true; sel.classList.remove('invalid'); };

    sel.onclick = (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; sel.classList.toggle('open', !menu.hidden); };
    bg.addEventListener('click', e => { if (!e.target.closest('.nk-dd')) { menu.hidden = true; sel.classList.remove('open'); } });
    menu.onclick = (e) => {
      const o = e.target.closest('.nk-opt'); if (!o) return;
      pilihan = o.dataset.v; bersih();
      $('#nkTeks').textContent = o.textContent.trim(); $('#nkTeks').classList.remove('ph');
      menu.querySelectorAll('.nk-opt').forEach(x => x.classList.toggle('sel', x === o));
      menu.hidden = true; sel.classList.remove('open');
    };
    $('#nkBatal').onclick = tutupAsli;

    if (adminTerakhir) blok('Sistem harus memiliki minimal 1 Admin aktif');

    ok.onclick = async () => {
      if (ok.disabled) return;
      if (!pilihan) return galat('Alasan wajib dipilih');
      ok.disabled = true; ok.textContent = 'Memproses...';
      const galatAksi = await ubahStatus({ is_active: false, inactive_reason: pilihan }, 'Akun berhasil dinonaktifkan');
      if (galatAksi) {
        ok.disabled = false; ok.textContent = 'Nonaktifkan';
        if (galatAksi.code === 'ACCOUNT_ALREADY_INACTIVE') { tutupAsli(); location.reload(); }
        else galat(pesanError(galatAksi, 'Gagal menonaktifkan akun'));
      } else {
        tutupAsli();
      }
    };
  }, 'am');
}

function aktifkanAkun() {
  const inisial = akun.nama.split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase();
  const kartu = `<div class="am-card"><span class="am-av">${esc(inisial)}</span>
    <div class="am-info"><b>${esc(akun.nama)}</b><span>${esc(akun.surel)}</span>${isSiswa(akun) ? `<span>${esc(nisn(akun))}</span>` : ''}</div>
    <div class="am-tags">${akun.peran.map(p => `<span class="${chipClass(p)}">${esc(p)}</span>`).join('')}</div></div>`;
  modal(`<h3 class="am-title"><span class="dr-ico">${ico('usercheck')}</span>Aktifkan Akun?</h3>
    <div>${kartu}</div><div class="modal-act" id="amAct">
      <button class="dbtn" id="amBatal">Batal</button><button class="dbtn dbtn-dark" id="amOk">${ico('usercheck')}Aktifkan</button>
    </div>`, (bg, tutupAsli) => {
    const ok = bg.querySelector('#amOk');
    bg.querySelector('#amBatal').onclick = tutupAsli;
    ok.onclick = async () => {
      ok.disabled = true;
      const galat = await ubahStatus({ is_active: true }, 'Akun berhasil diaktifkan kembali');
      if (galat) {
        ok.disabled = false;
        if (galat.code === 'ACCOUNT_ALREADY_ACTIVE') { tutupAsli(); location.reload(); }
        else toast(pesanError(galat, 'Gagal mengaktifkan akun'));
      } else {
        tutupAsli();
      }
    };
    ok.focus();
  }, 'am');
}

// ---- Hapus akun ----
function hapusAkun() {
  const inisial = akun.nama.split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase();
  const chips = akun.peran.map(p => `<span class="${chipClass(p)}">${SISWA.includes(p) || p === 'Wali Kelas' ? ico('lock') + ' ' : ''}${esc(p)}</span>`).join('');
  modal(`<h3 class="am-title"><span class="dr-ico rd">${ico('trash')}</span>Hapus Akun</h3>
    <div class="nk-warn" style="margin:0 0 14px">${ico('alert')}<span>Penghapusan ini permanen dan tidak bisa dibatalkan. Akun yang memiliki riwayat data tidak dapat dihapus.</span></div>
    <div class="am-card nk-card"><span class="am-av dark">${esc(inisial)}</span>
      <div class="am-info"><b>${esc(akun.nama)}</b><div class="nk-nm">${chips}</div></div></div>
    <div class="nk-lbl">Ketik ulang surel akun untuk konfirmasi</div>
    <div class="hp-wrap"><input type="text" class="nk-in" id="hpIn" placeholder="contoh: ${esc(akun.surel)}" autocomplete="off" spellcheck="false"><span class="hp-ic" id="hpIc"></span></div>
    <div class="nk-warn" id="hpErr" hidden>${ico('info')}<b id="hpErrTeks"></b></div>
    <div class="modal-act" id="hpAct"><button class="dbtn" id="hpBatal">Batal</button><button class="dbtn dbtn-merah" id="hpOk" disabled>Hapus Permanen</button></div>`,
  (bg, tutupAsli) => {
    const $ = s => bg.querySelector(s);
    const inp = $('#hpIn'), ok = $('#hpOk'), err = $('#hpErr'), ic = $('#hpIc');
    const tampilErr = (teks) => { $('#hpErrTeks').textContent = teks; err.hidden = false; };
    const cocok = () => inp.value.trim().toLowerCase() === akun.surel.toLowerCase();
    const segarkan = () => {
      const c = cocok();
      inp.classList.toggle('ok', c);
      ic.className = 'hp-ic' + (c ? ' ok' : '');
      ic.innerHTML = c ? ico('checkc') : '';
      ok.disabled = !c;
    };
    $('#hpBatal').onclick = tutupAsli;
    inp.addEventListener('input', segarkan);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok.click(); });
    segarkan(); inp.focus();

    ok.onclick = async () => {
      if (ok.disabled) return;
      ok.disabled = true; ok.textContent = 'Menghapus...';
      try {
        await EAbsensi.users.remove(akun.id);
        tutupAsli();
        akun = null; tampilTidakDitemukan();
        toast('Akun berhasil dihapus');
      } catch (e) {
        ok.disabled = false; ok.textContent = 'Hapus Permanen';
        if (e && e.code === 'ACCOUNT_HAS_HISTORY') {
          tampilErr('Akun ini memiliki riwayat dan tidak dapat dihapus.');
          $('#hpAct').innerHTML = '<button class="dbtn" id="hpBatal2">Batal</button>' +
            (akun.aktif ? `<button class="dbtn dbtn-dark" id="hpNon">${ico('userx')}Nonaktifkan akun ini</button>` : '');
          $('#hpBatal2').onclick = tutupAsli;
          const non = $('#hpNon'); if (non) non.onclick = () => { tutupAsli(); nonaktifkanAkun(); };
        } else if (e && e.code === 'ACCOUNT_NOT_FOUND') {
          tutupAsli(); akun = null; tampilTidakDitemukan();
        } else {
          tampilErr(pesanError(e, 'Gagal menghapus akun'));
        }
      }
    };
  }, 'am');
}

// ---- Kelola Peran (panel samping) ----
const URUT_PERAN = [
  'admin', 'waka_kurikulum', 'waka_kesiswaan', 'guru_mapel', 'wali_kelas', 'siswa_inti', 'siswa'
];
const CATATAN_KUNCI = { 'wali_kelas': 'Diatur di Manajemen Wali Kelas', 'siswa': 'Otomatis dari registrasi', 'siswa_inti': 'Otomatis dari registrasi' };
const AKSES = {
  'admin': 'Beranda, Jadwal, Rekap absensi, Kegiatan sekolah, Kehadiran guru, Rekap jurnal, Data master, Manajemen akun, Migrasi, Log aktivitas',
  'waka_kurikulum': 'Jadwal, Rekap absensi, Kehadiran guru, Rekap jurnal',
  'waka_kesiswaan': 'Rekap absensi, Kegiatan sekolah, Persetujuan izin/sakit',
  'guru_mapel': 'Jadwal mengajar, Scan QR kehadiran, Form absensi, Jurnal mengajar',
  'wali_kelas': 'Daftar siswa kelas, Input & edit absensi fallback, Persetujuan izin/sakit, Kelola Siswa Inti',
  'siswa_inti': 'Beranda, Jadwal, Riwayat absensi, Input absensi kelas',
  'siswa': 'Beranda, Jadwal, Riwayat absensi, Ajukan izin, Kelas saya'
};
const punyaTugasMengajar = a => a.roleNames.includes('wali_kelas');

async function kelolaPeran() {
  let daftarRole = [];
  try { daftarRole = await EAbsensi.roles.list(); }
  catch (err) { toast(pesanError(err, 'Gagal memuat daftar peran')); return; }

  const editNames = daftarRole.filter(r => r.assignable).map(r => r.name);
  const labelOf = name => EAbsensi.ROLE_LABEL_BY_NAME[name] || (daftarRole.find(r => r.name === name) || {}).label || name;
  const awal = akun.roleNames.filter(p => editNames.includes(p));
  const terkunci = akun.roleNames.filter(p => !editNames.includes(p));
  const pilih = new Set(awal);
  const dirisendiri = currentUser && akun.id === currentUser.id;

  const kartu = editNames.map(name => {
    const label = labelOf(name);
    const kunci = dirisendiri && name === 'admin';
    return `<label class="pcard${kunci ? ' locked' : ''}" data-role="${esc(name)}" ${kunci ? 'data-tip="Tidak dapat mengubah peran Admin pada akun sendiri"' : ''}>
      <input type="checkbox" value="${esc(name)}" ${pilih.has(name) ? 'checked' : ''} ${kunci ? 'disabled' : ''}>
      <span class="pbox">${ico('check')}</span><span class="pnama">${esc(label)}</span>${kunci ? ico('lock') : ''}</label>`;
  }).join('');
  const baris = terkunci.map(p => `<div class="plock"><span class="chip">${ico('lock')} ${esc(labelOf(p))}</span><span>${CATATAN_KUNCI[p] || ''}</span></div>`).join('');

  const bg = document.createElement('div'); bg.className = 'dr-bg';
  bg.innerHTML = `<aside class="drawer" role="dialog" aria-modal="true" aria-label="Kelola Peran">
    <div class="dr-head"><span class="dr-ico">${ico('shield')}</span><h3>Kelola Peran</h3><button type="button" class="dr-x" data-tutup aria-label="Tutup">${ico('x')}</button></div>
    <div class="dr-body">
      <p class="dr-desc">Pilih satu atau beberapa Peran operasional yang diberikan kepada staf ini.</p>
      <div class="dr-list">${kartu}</div>${baris}
      <div class="dr-err" id="drErr" hidden></div>
      <div class="dr-akses"><b>Akses gabungan akun ini setelah perubahan:</b><div id="drAkses"></div></div>
    </div>
    <div class="dr-foot"><button type="button" class="dbtn" data-tutup>Batal</button><button type="button" class="dbtn dbtn-dark" id="drSimpan">Simpan</button></div>
  </aside>`;
  const tutup = () => { bg.classList.add('out'); setTimeout(() => bg.remove(), 220); document.removeEventListener('keydown', esc2); };
  const esc2 = e => { if (e.key === 'Escape' && !document.querySelector('.modal-bg')) tutup(); };
  document.addEventListener('keydown', esc2);
  bg.addEventListener('mousedown', e => { if (e.target === bg) tutup(); });
  bg.querySelectorAll('[data-tutup]').forEach(b => b.onclick = tutup);
  document.body.appendChild(bg);

  const errEl = bg.querySelector('#drErr'), simpanBtn = bg.querySelector('#drSimpan');
  function perbarui() {
    const G = 'guru_mapel';
    const tugasBlok = awal.includes(G) && !pilih.has(G) && punyaTugasMengajar(akun);
    const kosong = pilih.size + terkunci.length === 0;
    const berubah = awal.length !== pilih.size || awal.some(p => !pilih.has(p));
    bg.querySelectorAll('.pcard').forEach(c => {
      const p = c.dataset.role;
      c.classList.toggle('on', pilih.has(p));
      c.classList.toggle('bad', tugasBlok && p === G);
    });
    errEl.hidden = !(tugasBlok || kosong);
    errEl.className = 'dr-err ' + (tugasBlok ? 'box' : 'inline');
    errEl.innerHTML = tugasBlok
      ? `${ico('alert')}<span>Peran ${labelOf(G)} tidak dapat dicabut karena akun ini masih memiliki penugasan Wali Kelas.</span>`
      : kosong ? `${ico('alert')}<span>Akun harus memiliki minimal 1 peran</span>` : '';
    const aktif = URUT_PERAN.filter(p => pilih.has(p) || terkunci.includes(p));
    bg.querySelector('#drAkses').innerHTML = aktif.length
      ? '<ul>' + aktif.map(p => `<li><b>${esc(labelOf(p))}</b>: ${AKSES[p] || '-'}</li>`).join('') + '</ul>'
      : '<span class="dr-kosong">Belum ada peran dipilih</span>';
    simpanBtn.disabled = !berubah || tugasBlok || kosong;
  }
  bg.querySelector('.dr-list').addEventListener('change', e => {
    if (e.target.checked) pilih.add(e.target.value); else pilih.delete(e.target.value);
    perbarui();
  });
  const simpanPeran = async () => {
    simpanBtn.disabled = true; simpanBtn.textContent = 'Menyimpan...';
    try {
      const roles = URUT_PERAN.filter(p => pilih.has(p));
      const data = await EAbsensi.users.replaceRoles(akun.id, roles);
      akun = EAbsensi.normalizeUser(data);
      tutup(); render(); toast('Peran akun berhasil diperbarui');
    } catch (err) {
      simpanBtn.disabled = false; simpanBtn.textContent = 'Simpan';
      errEl.hidden = false; errEl.className = 'dr-err box';
      errEl.innerHTML = `${ico('alert')}<span>${esc(pesanError(err, 'Gagal menyimpan peran'))}</span>`;
    }
  };
  simpanBtn.onclick = () => {
    if (simpanBtn.disabled) return;
    const dicabut = awal.filter(p => !pilih.has(p));
    if (dicabut.length === 0) return simpanPeran();
    const daftar = dicabut.length === 1 ? 'peran ' + labelOf(dicabut[0]) : dicabut.length + ' peran';
    modal(`<div class="cb-ico">${ico('userminus')}</div>
      <h3 class="cb-title">Cabut Peran?</h3>
      <p class="cb-desc">Yakin mencabut ${esc(daftar)} dari akun ini?</p>
      <div class="cb-info"><div><span>Nama akun</span><b>${esc(akun.nama)}</b></div>
        <div><span>Peran yang dicabut</span><span class="cb-chips">${dicabut.map(p => `<span class="${chipClass(labelOf(p))}">${esc(labelOf(p))}</span>`).join('')}</span></div></div>
      <div class="nk-warn">${ico('alert')}<span>Akses dari peran ini langsung ditutup pada permintaan berikutnya, tanpa pengguna perlu masuk ulang.</span></div>
      <div class="modal-act"><button class="dbtn" data-tutup>Batal</button><button class="dbtn dbtn-merah" id="cbYa">Ya, Cabut</button></div>`,
    (m, tutupM) => { m.querySelector('#cbYa').onclick = () => { tutupM(); simpanPeran(); }; m.querySelector('[data-tutup]').focus(); }, 'am cb');
  };
  perbarui();
  const pertama = bg.querySelector('input:not(:disabled)'); if (pertama) pertama.focus();
}

// ---- Mulai ----
(async function init() {
  if (!currentUser) return;
  if (!idUrl && !surelUrl) { tampilTidakDitemukan(); return; }
  root.innerHTML = '<div class="nf"><div class="empty-state"><h3 class="empty-title">Memuat data...</h3></div></div>';
  try {
    akun = await cariAkun();
    if (akun) {
      render();
      try {
        if (sessionStorage.getItem('eabsensi_toast') === 'ubah') toast('Data akun berhasil diperbarui');
        sessionStorage.removeItem('eabsensi_toast');
      } catch (e) {}
    } else {
      tampilTidakDitemukan();
    }
  } catch (err) {
    tampilError(pesanError(err, 'Gagal memuat detail akun'));
  }
})();
