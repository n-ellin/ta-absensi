// Halaman daftar akun. Data diambil dari GET /api/v1/users.
const currentUser = EAbsensi.requireAdmin();
if (currentUser) EAbsensi.initShell(currentUser);

const PER_HALAMAN = 20;

const roleList = [
  'Admin / Staf Kurikulum',
  'Waka Kurikulum',
  'Waka Kesiswaan',
  'Guru Mata Pelajaran',
  'Wali Kelas',
  'Siswa Inti',
  'Siswa'
];

const statusList = [
  { value: 'semua',  text: 'Semua' },
  { value: 'aktif',  text: 'Aktif' },
  { value: 'tidak',  text: 'Tidak aktif' }
];

// ============ STATE ============
const state = {
  search: '',
  roles: new Set(),
  status: 'semua',
  archive: false,
  page: 1
};

let daftarAkun = [];
let metaHalaman = { page: 1, limit: PER_HALAMAN, total: 0, total_pages: 0 };
let urutanPermintaan = 0;

// Akun yang baru ditambahkan (dikirim dari halaman Tambah Akun)
let surelBaru = null;
try {
  surelBaru = sessionStorage.getItem('eabsensi_akun_baru_surel');
  sessionStorage.removeItem('eabsensi_akun_baru_surel');
} catch (err) {}

// ============ ELEMEN ============
const tbody        = document.getElementById('tbody');
const pageInfo     = document.getElementById('pageInfo');
const searchInput  = document.getElementById('searchInput');
const archiveInput = document.getElementById('archiveInput');
const pager        = document.getElementById('pager');
const pagination   = document.querySelector('.pagination');

const roleDropdown = document.getElementById('roleDropdown');
const roleBtn      = document.getElementById('roleBtn');
const roleMenu     = document.getElementById('roleMenu');
const roleLabel    = document.getElementById('roleLabel');

const statusDropdown = document.getElementById('statusDropdown');
const statusBtn      = document.getElementById('statusBtn');
const statusMenu     = document.getElementById('statusMenu');
const statusLabel    = document.getElementById('statusLabel');

// ============ BARIS "FILTER AKTIF" ============
const chipRow = document.createElement('div');
chipRow.id = 'chipRow';
chipRow.className = 'chip-row';
chipRow.style.display = 'none';
const filterCard = document.querySelector('.filter-card');
if (filterCard) filterCard.insertAdjacentElement('afterend', chipRow);

// ============ CSS TAMBAHAN ============
(function () {
  const style = document.createElement('style');
  style.textContent = `
    .sk {
      display: block;
      border-radius: 8px;
      background: linear-gradient(90deg, #ebe8ec 25%, #f6f4f7 50%, #ebe8ec 75%);
      background-size: 200% 100%;
      animation: sk-shimmer 1.2s ease-in-out infinite;
    }
    .sk-nama   { width: 80px;  height: 9px; }
    .sk-surel1 { width: 142px; height: 9px; }
    .sk-surel2 { width: 48px;  height: 7px; margin-top: 6px; }
    .sk-peran  { width: 62px;  height: 12px; border-radius: 999px; }
    .sk-status { width: 34px;  height: 12px; border-radius: 999px; }
    .sk-aksi   { width: 40px;  height: 30px; border-radius: 8px; }
    @keyframes sk-shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    .tr.sk-row  { animation: sk-fade .25s ease both; }
    .tr.fade-in { animation: sk-fade .35s ease both; }
    @keyframes sk-fade {
      from { opacity: 0; transform: translateY(4px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .page-head  { animation: halaman-masuk .45s ease backwards; }
    .filter-card{ animation: halaman-masuk .45s ease .06s backwards; }
    .table-card { animation: halaman-masuk .45s ease .12s backwards; }
    @keyframes halaman-masuk {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .page-info.fade-in { animation: sk-fade .35s ease both; }
    @media (prefers-reduced-motion: reduce) {
      .page-head, .filter-card, .table-card,
      .tr.fade-in, .tr.sk-row, .page-info.fade-in, .fchip { animation: none !important; }
    }
    .tr.gabung-bawah { border-bottom: none !important; }
    .tr.gabung-atas  { border-top: none !important; }
    .chip-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin: -4px 0 14px;
      padding: 0 12px;
      font-size: 11px;
    }
    .chip-row-label { color: #777; margin-right: 14px; }
    .fchip {
      display: inline-flex; align-items: center; gap: 8px;
      background: #ece3f1; color: #3a3345; border-radius: 999px;
      padding: 5px 8px 5px 12px; font-size: 11px;
      animation: chip-in .2s ease both;
    }
    .fchip-x {
      display: inline-flex; align-items: center; justify-content: center;
      width: 14px; height: 14px; padding: 0; border: 0; border-radius: 50%;
      background: transparent; color: #5a5266; font-size: 13px; line-height: 1;
      cursor: pointer; transition: background .15s, color .15s;
    }
    .fchip-x:hover { background: rgba(0,0,0,.12); color: #000; }
    @keyframes chip-in {
      from { opacity: 0; transform: scale(.9); }
      to   { opacity: 1; transform: scale(1); }
    }
    .state-error {
      padding: 46px 20px; text-align: center; color: #6c6877;
    }
    .state-error b { display: block; color: #272333; font-size: 14px; margin-bottom: 6px; }
    .state-error p { font-size: 12px; line-height: 1.6; }
    .state-error button {
      margin-top: 14px; border: 0; border-radius: 9px; background: #272333;
      color: #fff; font-family: inherit; font-size: 12px; padding: 9px 16px; cursor: pointer;
    }
  `;
  document.head.appendChild(style);
})();

// ============ HELPER ============
function chipClass(role) {
  if (role === 'Siswa' || role === 'Siswa Inti') return 'chip';
  if (role === 'Admin / Staf Kurikulum') return 'chip chip-dark';
  return 'chip chip-fill';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function isSiswa(acc) {
  return acc.roleNames.every(p => p === 'siswa' || p === 'siswa_inti') && acc.roleNames.length > 0;
}

function badgeStatus(acc) {
  if (acc.arsip) {
    return `<span class="badge" style="display:inline-flex;align-items:center;gap:5px;background:#ececec;color:#666;border:1px solid #ccc;border-radius:6px;padding:3px 10px;font-size:10px;font-weight:500;">
      <svg viewBox="0 0 24 24" style="width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>Arsip
    </span>`;
  }
  return `<span class="badge ${acc.aktif ? 'badge-aktif' : 'badge-nonaktif'}">${acc.aktif ? 'Aktif' : 'Tidak aktif'}</span>`;
}

const EMPTY_STATE = `
  <div class="empty-state">
    <img class="empty-illustration" src="sekolah.png" alt="Akun tidak ditemukan">
    <h3 class="empty-title">Akun tidak ditemukan</h3>
    <p class="empty-desc">Coba ubah kata kunci atau filter pencarian</p>
  </div>`;

function tampilError(pesan) {
  tbody.innerHTML = `<div class="state-error">
    <b>Gagal memuat data</b>
    <p>${escapeHtml(pesan)}</p>
    <button type="button" id="btnCobaLagi">Coba lagi</button>
  </div>`;
  const retry = document.getElementById('btnCobaLagi');
  if (retry) retry.onclick = () => muatDenganAnimasi(0);
  pageInfo.textContent = 'Data gagal dimuat';
  renderPager(0);
}

// ============ SKELETON LOADING ============
const SKELETON_ROWS = 8;
const SKELETON_MS   = 400;
const SEARCH_MS     = 300;
let skeletonTimer = null;
let sedangMemuat  = false;

function showSkeleton() {
  if (sedangMemuat) return;
  sedangMemuat = true;
  tbody.innerHTML = Array.from({ length: SKELETON_ROWS }).map(() => `
    <div class="tr sk-row">
      <div class="td td-nama"><span class="sk sk-nama"></span></div>
      <div class="td td-surel">
        <div><span class="sk sk-surel1"></span><span class="sk sk-surel2"></span></div>
      </div>
      <div class="td td-peran"><span class="sk sk-peran"></span></div>
      <div class="td td-status"><span class="sk sk-status"></span></div>
      <div class="td td-aksi"><span class="sk sk-aksi"></span></div>
    </div>
  `).join('');
  pageInfo.textContent = 'Memuat data...';
}

// ============ MUAT DATA DARI BACKEND ============
async function muatData(animate) {
  const seq = ++urutanPermintaan;
  const roleNames = Array.from(state.roles)
    .map(label => EAbsensi.ROLE_NAME_BY_LABEL[label])
    .filter(Boolean);

  const params = {
    page: state.page,
    limit: PER_HALAMAN,
    include_archived: state.archive ? 'true' : undefined,
    q: state.search.trim() || undefined,
    role: roleNames.length ? roleNames : undefined
  };
  if (state.status === 'aktif') params.status = 'active';
  if (state.status === 'tidak') params.status = 'inactive';

  try {
    const data = await EAbsensi.users.list(params);
    if (seq !== urutanPermintaan) return;   // abaikan respons lama
    daftarAkun = ((data && data.items) || []).map(EAbsensi.normalizeUser);
    metaHalaman = (data && data.meta) || { page: 1, limit: PER_HALAMAN, total: 0, total_pages: 0 };
    if (metaHalaman.page !== state.page) state.page = metaHalaman.page;
    renderTable(animate);
  } catch (err) {
    if (seq !== urutanPermintaan) return;
    if (err && err.status === 401) return;   // api.js sudah mengarahkan ke login
    tampilError(err && err.message ? err.message : 'Terjadi kesalahan tak terduga.');
  } finally {
    if (seq === urutanPermintaan) sedangMemuat = false;
  }
}

function muatDenganAnimasi(ms, tetapDiHalaman) {
  if (!tetapDiHalaman) state.page = 1;
  clearTimeout(skeletonTimer);
  showSkeleton();
  skeletonTimer = setTimeout(() => {
    muatData(true);
  }, ms);
}

// ============ RENDER TABEL ============
function renderTable(animate) {
  const rows = daftarAkun;

  if (rows.length === 0) {
    tbody.innerHTML = EMPTY_STATE;
    pageInfo.textContent = 'Menampilkan 0 akun';
    renderPager(0);
    return;
  }

  tbody.innerHTML = rows.map((acc, i) => {
    const kelas = ['tr'];
    const barusaja = !!surelBaru && acc.surel.toLowerCase() === surelBaru.toLowerCase();
    if (barusaja) kelas.push('baru');
    else if (animate === true) kelas.push('fade-in');

    const prev = rows[i - 1];
    const next = rows[i + 1];
    if (isSiswa(acc) && next && isSiswa(next)) kelas.push('gabung-bawah');
    if (isSiswa(acc) && prev && isSiswa(prev)) kelas.push('gabung-atas');

    const delay = (animate === true && !barusaja) ? ` style="animation-delay:${Math.min(i, 20) * 35}ms"` : '';

    return `
    <div class="${kelas.join(' ')}"${delay}>
      <div class="td td-nama">${escapeHtml(acc.nama)}</div>
      <div class="td td-surel">${escapeHtml(acc.surel)}</div>
      <div class="td td-peran">
        ${acc.peran.map(p => `<span class="${chipClass(p)}">${escapeHtml(p)}</span>`).join('')}
      </div>
      <div class="td td-status">
        ${badgeStatus(acc)}
      </div>
      <div class="td td-aksi">
        <a href="detailakun.html?id=${encodeURIComponent(acc.id)}${acc.arsip ? '&arsip=1' : ''}" class="btn-detail">Detail <svg><use href="#i-chevright"/></svg></a>
      </div>
    </div>`;
  }).join('');

  const awal = (metaHalaman.page - 1) * metaHalaman.limit;
  pageInfo.textContent = `Menampilkan ${awal + 1} sampai ${awal + rows.length} dari ${metaHalaman.total} akun`;
  renderPager(metaHalaman.total_pages);
  if (animate === true) {
    pageInfo.classList.remove('fade-in');
    void pageInfo.offsetWidth;
    pageInfo.classList.add('fade-in');
  }
}

// ============ PAGINATION ============
function daftarNomor(total, now) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (now <= 4)         return [1, 2, 3, 4, 5, '...', total];
  if (now >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
  return [1, '...', now - 1, now, now + 1, '...', total];
}

function renderPager(total) {
  pagination.classList.toggle('single', total <= 1);
  if (total <= 1) { pager.innerHTML = ''; return; }

  const now = state.page;
  const nomor = daftarNomor(total, now).map(n =>
    n === '...'
      ? '<span class="dots">..</span>'
      : `<button type="button" class="pg pg-num ${n === now ? 'active' : ''}" data-page="${n}" ${n === now ? 'aria-current="page"' : ''}>${n}</button>`
  ).join('');

  pager.innerHTML =
    `<button type="button" class="pg pg-nav" data-page="${now - 1}" ${now === 1 ? 'disabled' : ''}><svg><use href="#i-chevleft"/></svg>Sebelumnya</button>` +
    nomor +
    `<button type="button" class="pg pg-nav" data-page="${now + 1}" ${now === total ? 'disabled' : ''}>Berikutnya<svg><use href="#i-chevright"/></svg></button>`;
}

pager.addEventListener('click', e => {
  const btn = e.target.closest('.pg');
  if (!btn || btn.disabled || btn.classList.contains('active')) return;
  state.page = Number(btn.dataset.page);
  muatDenganAnimasi(150, true);
  const kartu = document.querySelector('.table-card');
  if (kartu) kartu.scrollIntoView({ block: 'start', behavior: 'smooth' });
});

// ============ FILTER AKTIF ============
function renderChips() {
  if (state.roles.size === 0) {
    chipRow.style.display = 'none';
    chipRow.innerHTML = '';
    return;
  }
  chipRow.style.display = 'flex';
  chipRow.innerHTML =
    '<span class="chip-row-label">Filter aktif:</span>' +
    Array.from(state.roles).map(role => `
      <span class="fchip">
        ${escapeHtml(role)}
        <button type="button" class="fchip-x" data-role="${escapeHtml(role)}" aria-label="Hapus filter ${escapeHtml(role)}">&times;</button>
      </span>
    `).join('');
}

chipRow.addEventListener('click', e => {
  const btn = e.target.closest('.fchip-x');
  if (!btn) return;
  state.roles.delete(btn.dataset.role);
  renderRoleMenu();
  updateRoleLabel();
  muatDenganAnimasi(SKELETON_MS);
});

// ============ DROPDOWN PERAN ============
function renderRoleMenu() {
  roleMenu.innerHTML = roleList.map(role => `
    <label class="dd-item ${state.roles.has(role) ? 'selected' : ''}">
      <input type="checkbox" value="${role}" ${state.roles.has(role) ? 'checked' : ''}>
      <span class="box"><svg><use href="#i-check"/></svg></span>
      <span>${role}</span>
    </label>
  `).join('');
}

function updateRoleLabel() {
  const n = state.roles.size;
  if (n === 0) {
    roleLabel.innerHTML = 'Peran : <b>Semua</b>';
    roleDropdown.classList.remove('has-value');
  } else {
    roleLabel.innerHTML = `<b>Peran (${n})</b>`;
    roleDropdown.classList.add('has-value');
  }
  renderChips();
}

roleMenu.addEventListener('change', e => {
  if (e.target.type !== 'checkbox') return;
  const role = e.target.value;
  if (e.target.checked) state.roles.add(role);
  else state.roles.delete(role);
  e.target.closest('.dd-item').classList.toggle('selected', e.target.checked);
  updateRoleLabel();
  muatDenganAnimasi(SKELETON_MS);
});

// ============ DROPDOWN STATUS ============
function renderStatusMenu() {
  statusMenu.innerHTML = statusList.map(s => `
    <div class="dd-item single ${state.status === s.value ? 'selected' : ''}" data-value="${s.value}">
      <span>${s.text}</span>
      ${state.status === s.value ? '<svg><use href="#i-check"/></svg>' : ''}
    </div>
  `).join('');
}

function updateStatusLabel() {
  const current = statusList.find(s => s.value === state.status);
  statusLabel.innerHTML = `Status : <b>${current.text}</b>`;
}

statusMenu.addEventListener('click', e => {
  const item = e.target.closest('.dd-item');
  if (!item) return;
  state.status = item.dataset.value;
  renderStatusMenu();
  updateStatusLabel();
  muatDenganAnimasi(SKELETON_MS);
  statusDropdown.classList.remove('open');
});

// ============ BUKA / TUTUP DROPDOWN ============
function toggleDropdown(target, other) {
  other.classList.remove('open');
  target.classList.toggle('open');
}

roleBtn.addEventListener('click', e => {
  e.stopPropagation();
  toggleDropdown(roleDropdown, statusDropdown);
});

statusBtn.addEventListener('click', e => {
  e.stopPropagation();
  toggleDropdown(statusDropdown, roleDropdown);
});

roleMenu.addEventListener('click', e => e.stopPropagation());
statusMenu.addEventListener('click', e => e.stopPropagation());

document.addEventListener('click', () => {
  roleDropdown.classList.remove('open');
  statusDropdown.classList.remove('open');
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    roleDropdown.classList.remove('open');
    statusDropdown.classList.remove('open');
  }
});

// ============ TAMPILKAN ARSIP ============
archiveInput.addEventListener('change', e => {
  state.archive = e.target.checked;
  muatDenganAnimasi(SKELETON_MS);
});

// ============ PENCARIAN ============
let searchTimer = null;
searchInput.addEventListener('input', e => {
  state.search = e.target.value;
  clearTimeout(searchTimer);
  showSkeleton();
  searchTimer = setTimeout(() => {
    state.page = 1;
    muatData(true);
  }, SEARCH_MS);
});

// ============ INISIALISASI ============
renderRoleMenu();
renderStatusMenu();
updateRoleLabel();
updateStatusLabel();
muatDenganAnimasi(SKELETON_MS);

// Pemberitahuan setelah menambah akun
function tampilToast(pesan) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = pesan;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
}
if (surelBaru) {
  setTimeout(() => tampilToast('Akun baru berhasil ditambahkan'), SKELETON_MS + 150);
}
