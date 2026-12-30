# Checklist pengujian manual E-Absensi

Ringkasan kasus dari [TESTING-PLAN.md](TESTING-PLAN.md) untuk dicentang saat pengujian.

**Status** - `- [ ]` belum, `- [x]` lulus. Jika gagal atau terhalang, tandai `- [ ]` lalu tambahkan catatan: `ID · mode (dummy/BE lokal) · hasil yang terlihat`. Rincian langkah dan hasil yang diharapkan ada di TESTING-PLAN.md.

## E01 · Autentikasi dan akun

### Alur normal

- [ ] **T01-01** · Registrasi · Calon siswa
- [ ] **T01-02** · Logout · Siswa
- [ ] **T01-03** · Ganti password · Guru
- [ ] **T01-04** · Lupa password · Siswa
- [ ] **T01-05** · Dashboard gabungan · Guru + Wali
- [ ] **T01-10** · Manajemen sesi · Guru
- [ ] **T01-12** · Sesi antar tab · Siswa
- [ ] **T01-13** · Menu profil · Guru + Wali
- [ ] **T01-15** · Login berhasil · Guru
- [ ] **T01-16** · Login dengan Google · Siswa, Calon siswa

### Validasi input

- [ ] **T01-06** · Verifikasi OTP · Siswa
- [ ] **T01-07** · Registrasi · Calon siswa

### Alur gagal

- [ ] **T01-08** · Login · Siswa
- [ ] **T01-11** · Verifikasi OTP · Siswa
- [ ] **T01-14** · Kuota kirim ulang OTP · Siswa
- [ ] **T01-17** · Pulih setelah server mati · Admin

### Uji hak akses

- [ ] **T01-09** · Manajemen sesi · Siswa

## E02 · Manajemen akun dan role

### Alur normal

- [ ] **T02-01** · Daftar dan pencarian · Admin
- [ ] **T02-02** · Tambah akun staf · Admin
- [ ] **T02-03** · Ubah data akun · Admin
- [ ] **T02-08** · Aktif/nonaktif · Admin
- [ ] **T02-09** · Tombol terkunci saat menyimpan · Admin

### Validasi input

- [ ] **T02-04** · Kelola role · Admin

### Alur gagal

- [ ] **T02-05** · Aktif/nonaktif · Admin
- [ ] **T02-06** · Hapus akun guru dan Admin · Admin

### Uji hak akses

- [ ] **T02-07** · Otorisasi berbasis role · Guru

## E03 · Data master

### Alur normal

- [ ] **T03-01** · Siswa · Waka Kurikulum
- [ ] **T03-02** · Mata pelajaran · Guru

### Validasi input

- [ ] **T03-03** · Guru · Admin

### Alur gagal

- [ ] **T03-04** · Tahun ajaran · Admin
- [ ] **T03-06** · Kelas dan data master lain · Admin
- [ ] **T03-07** · Mata pelajaran · Admin
- [ ] **T03-08** · Hapus mapel terpakai · Admin
- [ ] **T03-09** · Kelas tidak aktif · Admin

### Uji hak akses

- [ ] **T03-05** · Kelas · Guru

## E04 · Manajemen jadwal

### Alur normal

- [ ] **T04-01** · Unduh templat Excel · Admin
- [ ] **T04-02** · Ubah jadwal harian · Waka Kurikulum
- [ ] **T04-03** · Hapus jadwal · Admin
- [ ] **T04-04** · Kelola kegiatan sekolah · Admin
- [ ] **T04-11** · Kelola kegiatan sekolah · Admin
- [ ] **T04-05** · Kelola hari libur · Admin
- [ ] **T04-13** · Konfirmasi hari libur · Admin
- [ ] **T04-10** · Kelola pola mingguan (F4.2b) · Admin
- [ ] **T04-12** · Tahun ajaran aktif di layar jadwal · Admin

### Validasi input

- [ ] **T04-06** · Validasi dan impor · Admin

### Alur gagal

- [ ] **T04-07** · Kelola pola mingguan (F4.2b) · Waka Kurikulum

### Uji hak akses

- [ ] **T04-08** · Lihat jadwal · Siswa
- [ ] **T04-14** · Tab jadwal guru dan wali · Guru + Wali
- [ ] **T04-09** · Unduh templat Excel · Waka Kurikulum

## E05 · Absensi siswa

### Alur normal

- [ ] **T05-01** · Ceklis pelajaran · Guru
- [ ] **T05-13** · Absen Sekarang · Guru
- [ ] **T05-02** · Rekap dan ekspor · Wali Kelas
- [ ] **T05-03** · Ajukan izin/sakit · Siswa
- [ ] **T05-17** · Izin saat tidak ada jadwal · Siswa
- [ ] **T05-16** · Kotak unggah bukti · Siswa
- [ ] **T05-04** · Setujui/tolak · Wali Kelas
- [ ] **T05-05** · Surat pulang tatib/dispensasi · Siswa Inti
- [ ] **T05-11** · Alpha harian dan peringatan · Waka Kesiswaan

### Validasi input

- [ ] **T05-06** · Ceklis pengganti · Wali Kelas
- [ ] **T05-07** · Alpha harian dan peringatan · Wali Kelas

### Alur gagal

- [ ] **T05-08** · Ubah absensi · Guru

### Uji hak akses

- [ ] **T05-09** · Lihat dan filter · Siswa
- [ ] **T05-14** · Kalender riwayat · Siswa
- [ ] **T05-15** · Tab absensi guru dan wali · Guru + Wali
- [ ] **T05-10** · Ringkasan izin/sakit sekelas · Siswa
- [ ] **T05-12** · Alpha harian dan peringatan · Wali Kelas

## E06 · Kehadiran guru

### Alur normal

- [ ] **T06-01** · Buat QR dan kode cadangan · Siswa Inti
- [ ] **T06-02** · Catat tidak hadir otomatis · Admin

### Validasi input

- [ ] **T06-03** · Filter, anotasi, input manual dan koreksi · Waka Kurikulum

### Alur gagal

- [ ] **T06-04** · Konfirmasi kehadiran · Guru

### Uji hak akses

- [ ] **T06-05** · Rekap dan ekspor · Guru

## E07 · Jurnal mengajar

### Alur normal

- [ ] **T07-01** · Isi/ubah jurnal · Guru pengganti aktif
- [ ] **T07-02** · Isi manual dan koreksi · Admin

### Validasi input

- [ ] **T07-03** · Rekap seluruh guru · Waka Kurikulum

### Alur gagal

- [ ] **T07-04** · Pengingat jurnal kosong · Guru

### Uji hak akses

- [ ] **T07-05** · Riwayat dan unduh · Guru asal

## E08 · Absensi kegiatan sekolah

### Alur normal

- [ ] **T08-01** · Sinkron izin/sakit · Wali Kelas
- [ ] **T08-02** · Rekap dan ekspor · Wali Kelas
- [ ] **T08-06** · Rekap dan ekspor · Admin

### Validasi input

- [ ] **T08-03** · Kegiatan kelas dan peserta · Wali Kelas

### Alur gagal

- [ ] **T08-04** · Isi/ubah ceklis kegiatan · Wali Kelas

### Uji hak akses

- [ ] **T08-05** · Filter, koreksi, dan isi baris kosong · Waka Kesiswaan

## E09 · Manajemen wali dan anggota kelas

### Alur normal

- [ ] **T09-01** · Penugasan wali · Admin
- [ ] **T09-02** · Lihat anggota · Siswa

### Validasi input

- [ ] **T09-03** · Kelola Siswa Inti · Wali Kelas

### Alur gagal

- [ ] **T09-04** · Undang siswa · Wali Kelas

### Uji hak akses

- [ ] **T09-05** · Pantau kelas · Waka Kesiswaan

## E10 · Migrasi semester dan tahun ajaran

### Alur normal

- [ ] **T10-01** · Nonaktifkan akun tanpa kelas · Admin
- [ ] **T10-02** · Arsipkan akun lulusan · Admin

### Validasi input

- [ ] **T10-03** · Next Semester / Naik Kelas · Waka Kurikulum

### Alur gagal

- [ ] **T10-04** · Koreksi pascamigrasi · Admin

### Uji hak akses

- [ ] **T10-05** · Riwayat migrasi · Admin

## E11 · Rekap terpadu dan ekspor

### Alur normal

- [ ] **T11-01** · Rekap milik saya · Guru
- [ ] **T11-05** · Ekspor dan riwayat · Admin

### Validasi input

- [ ] **T11-02** · Rekap kelas saya · Wali Kelas

### Alur gagal

- [ ] **T11-03** · Ekspor dan riwayat · Peminta ekspor
- [ ] **T11-06** · Tautan unduhan kedaluwarsa · Admin

### Uji hak akses

- [ ] **T11-04** · Rekap lintas sekolah · Waka Kesiswaan

## E12 · Notifikasi

### Alur normal

- [ ] **T12-01** · Pengingat jurnal · Guru pengganti aktif
- [ ] **T12-02** · Kegiatan dan pembatalan · Siswa
- [ ] **T12-03** · Keanggotaan dan jabatan · Siswa Inti
- [ ] **T12-04** · Hasil izin/sakit · Siswa
- [ ] **T12-08** · Buka data dari notifikasi · Guru, Siswa

### Validasi input

- [ ] **T12-05** · Peringatan Alpha · Wali Kelas

### Alur gagal

- [ ] **T12-06** · Hasil ekspor · Guru

### Uji hak akses

- [ ] **T12-07** · Pusat Notifikasi · Siswa

## E13 · Log aktivitas

### Alur normal

- [ ] **T13-01** · Catat aktivitas · Admin

### Validasi input

- [ ] **T13-02** · Lihat dan filter · Admin

### Alur gagal

- [ ] **T13-03** · Lihat dan filter · Admin

### Uji hak akses

- [ ] **T13-04** · Lihat dan filter · Guru

## E14 · Dashboard

### Alur normal

- [ ] **T14-01** · Dashboard siswa · Siswa
- [ ] **T14-08** · Batas baris jadwal · Siswa
- [ ] **T14-02** · Dashboard pengurus · Siswa Inti
- [ ] **T14-03** · Dashboard guru · Guru
- [ ] **T14-07** · Status jam di dashboard guru · Guru

### Validasi input

- [ ] **T14-04** · Dashboard wali · Wali Kelas

### Alur gagal

- [ ] **T14-05** · Dashboard gabungan · Guru + Waka Kurikulum

### Uji hak akses

- [ ] **T14-06** · Dashboard staf · Waka Kesiswaan

## C. Uji lintas fitur dan lintas role

- [ ] **C01** · Registrasi → kelas → pengurus
- [ ] **C02** · Jadwal → kehadiran → ceklis → rekap
- [ ] **C03** · Penggantian guru → jurnal → rekap
- [ ] **C04** · Izin → keputusan → kegiatan
- [ ] **C05** · Rekap → ekspor → pesan
- [ ] **C06** · Migrasi → penugasan baru → riwayat
- [ ] **C07** · Ceklis pengganti → Alpha → notifikasi

## Regresi hak akses tambahan

- [ ] **R01** · E03-F03 · Guru membuka detail kelas diajar dan kelas lain
- [ ] **R02** · E04-F05 · Bandingkan Daftar Jadwal Admin dan Waka Kurikulum
- [ ] **R03** · E05-F03/F08 · Balik urutan role Waka Kesiswaan + Waka Kurikulum dan Siswa + Siswa Inti
- [ ] **R04** · E11-F02 · Guru + Waka membuka rekap dan riwayat ekspor di ponsel
- [ ] **R05** · E08-F04 · Staf pengelola mengisi baris kosong dan mengoreksi baris terisi dengan alasan
