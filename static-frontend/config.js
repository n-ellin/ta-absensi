// Konfigurasi koneksi frontend ke backend E-Absensi.
// Ubah API_BASE_URL bila backend berjalan di alamat/port lain.
window.EABSENSI_CONFIG = Object.assign(
  { API_BASE_URL: 'http://localhost:8080' },
  window.EABSENSI_CONFIG || {}
);
