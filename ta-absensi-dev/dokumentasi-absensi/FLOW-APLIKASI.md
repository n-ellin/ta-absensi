# Flow aplikasi E-Absensi

**Urutan ketergantungan antar epic.** E01 menyediakan sesi, E02 akun staf, dan E03 data master. E09 memakai akun dan kelas untuk membentuk keanggotaan. E04 memakai master untuk menerbitkan jadwal. Dari Dashboard E14, slot pelajaran menghubungkan E06 → E05 serta E07, sementara slot kegiatan menghubungkan E04 dan keputusan izin E05 ke E08. E11 merekap hasil. E12 menyampaikan pemberitahuan dan E13 mencatat aktivitas sepanjang alur. E10 menutup periode dan mengembalikan sekolah ke persiapan kelas dan jadwal.

Sumber tunggal: [Fitur dan hak akses](FITUR-DAN-HAK-AKSES.md). ⚠ menandai selisih atau bukti FE parsial. ❌ menandai langkah yang belum tersedia pada layar terkait. Panah pada blok bertanda ❌ menunjukkan alur yang dirancang.

## 1. Masuk dan memulihkan akses

```mermaid
flowchart TD
    N0["Siswa · Daftar / Lengkapi Profil Google"]
    N1["Semua role · Login"]
    N2["Pemilik akun · Lupa Password / Ganti Password"]
    N3["Pemilik akun · Verifikasi OTP → Password Baru"]
    N4["Pengguna · Dashboard"]
    N0 --> N1
    N1 -->|Berhasil| N4
    N1 -->|Lupa password| N2
    N4 -->|Ganti password| N2
    N2 --> N3
    N3 -->|Masuk kembali| N1
```

1. **Siswa · Daftar / Lengkapi Profil Google** (E01-F01).
   1. Daftar mandiri dengan NISN unik 10 digit. Pada jalur manual, lengkapi password sesuai syarat. Pada jalur Google, lengkapi profil.
2. **Semua role · Login** (E01-F02, E01-F07).
   1. Masuk dengan email dan password atau Google. Akun nonaktif ditolak. Lima kegagalan berturut-turut dalam 15 menit mengunci akun selama 15 menit.
3. **Pemilik akun · Lupa Password / Ganti Password** (E01-F04, E01-F05).
   1. Jika lupa sebelum masuk, pilih Lupa Password. Jika sudah masuk, pilih Ganti Password. Semua tahap memerlukan sesi aktif.
4. **Pemilik akun · Verifikasi OTP → Password Baru** (E01-F06).
   1. Masukkan OTP enam karakter dalam lima menit. Jika kedaluwarsa, gunakan kirim ulang setelah jeda 60 detik. Batasnya lima percobaan dan lima pengiriman ulang per jam.
5. **Pengguna · Dashboard** (E01-F08, E02-F07).
   1. Sesi dan role menentukan layar yang dapat dibuka. Perubahan role dari Admin terbaca saat aplikasi dibuka atau tab kembali aktif. Untuk persiapan sekolah, lanjutkan dengan akun Admin aktif.

## 2. Menyiapkan staf dan data master

```mermaid
flowchart TD
    N0["Admin · Manajemen Akun"]
    N1["Admin · Detail Akun / dialog peran"]
    N2["Admin · Data Master Tahun Ajaran"]
    N3["Admin / Waka Kurikulum · Mapel dan Guru"]
    N4["Admin / Waka Kurikulum · Kelas dan Siswa"]
    N0 --> N1
    N1 -->|Akun guru siap| N3
    N2 -->|Tahun ajaran siap| N4
```

1. **Admin · Manajemen Akun** (E02-F01, E02-F02, E02-F03).
   1. Cari akun terlebih dahulu. Tambahkan staf yang dibutuhkan atau buka detail untuk mengubah akun yang sudah ada.
2. **Admin · Detail Akun / dialog peran** (E02-F04, E02-F05, E02-F06).
   1. Atur role dan status. Pencabutan role Guru ditolak jika masih ada jadwal aktif. Saat menonaktifkan atau menghapus, perlindungan akun sendiri dan Admin aktif terakhir berlaku.
3. **Admin · Data Master Tahun Ajaran** (E03-F05).
   1. Siapkan semester dan tanggal mulai. Tanggal akhir tidak boleh mendahului awal. Waka Kurikulum dapat melihat tahun ajaran.
4. **Admin / Waka Kurikulum · Mapel dan Guru** (E03-F04, E03-F02).
   1. Siapkan mapel dan kaitkan profil guru dengan akun staf. NIP wajib unik.
5. **Admin / Waka Kurikulum · Kelas dan Siswa** (E03-F03, E03-F01).
   1. Buat kelas pada tahun ajaran terkait. Periksa data siswa hasil registrasi. Perpindahan kelas siswa inti juga melepas jabatan dan role pengurus.

## 3. Membentuk kelas sebelum kegiatan harian

```mermaid
flowchart TD
    N0["Admin · Manajemen Wali Kelas"]
    N1["Wali Kelas · Kelas Saya"]
    N2["Wali Kelas · Kelas Saya → Siswa Inti"]
    N3["Siswa / Siswa Inti · Notifikasi → Kelas Saya"]
    N0 --> N1
    N1 -->|Tetapkan pengurus| N2
    N1 -->|Anggota biasa| N3
    N2 --> N3
```

1. **Admin · Manajemen Wali Kelas** (E09-F01, E09-F02).
   1. Tetapkan staf sebagai wali kelas. Jika penugasan berubah, ganti atau lepas wali. Kedua Waka dapat memantau daftar.
2. **Wali Kelas · Kelas Saya** (E09-F03).
   1. Cari siswa aktif yang belum memiliki kelas. Undangan langsung memasukkan siswa ke kelas tujuan.
3. **Wali Kelas · Kelas Saya → Siswa Inti** (E09-F04).
   1. Pilih pengurus dari anggota kelas. Masing-masing dari empat jabatan hanya dapat dipegang satu siswa.
4. **Siswa / Siswa Inti · Notifikasi → Kelas Saya** (E12-F05, E09-F05).
   1. Periksa pemberitahuan keanggotaan atau jabatan dan lihat anggota kelas. Siswa mencari teman melalui nama. Wali juga dapat mencari melalui NISN.

## 4. Menerbitkan jadwal semester

```mermaid
flowchart TD
    N0["Admin / Waka Kurikulum · Hari Libur"]
    N1["Admin · Daftar Jadwal → Impor"]
    N2["Admin / Waka Kurikulum · Pola Mingguan / Daftar Jadwal"]
    N3["Admin / Waka Kurikulum · Kegiatan Sekolah"]
    N4["Semua role · Daftar Jadwal / Jadwal Mengajar / Jadwal Kelas"]
    N0 --> N1
    N1 --> N4
    N1 -->|Perubahan jadwal| N2
    N2 --> N4
    N2 -->|Konversi slot| N3
    N3 --> N4
```

1. **Admin / Waka Kurikulum · Hari Libur** (E04-F07).
   1. Siapkan hari libur aktif sebelum pembentukan jadwal. Waka Kesiswaan dapat melihat kalender.
2. **Admin · Daftar Jadwal → Impor** (E04-F01, E04-F02).
   1. Unduh templat, unggah pola mingguan, periksa validasi, lalu impor. Perbaiki isian jika validasi gagal. Impor dan hapus jadwal khusus Admin.
3. **Admin / Waka Kurikulum · Pola Mingguan / Daftar Jadwal** (E04-F08, E04-F04, E04-F05).
   1. Untuk perubahan berulang, ubah pola mulai hari ini ke depan. Jika pola tidak dipakai lagi, nonaktifkan atau hapus. Hapus ikut menghapus jadwal mendatang yang belum terpakai. Untuk satu tanggal, ubah jadwal harian. Penghapusan jadwal satuan atau massal khusus Admin dan harus memperhatikan catatan operasional.
4. **Admin / Waka Kurikulum · Kegiatan Sekolah** (E04-F06, E12-F04).
   1. Jika ada kegiatan khusus, tambah kegiatan atau konversi slot. Jika dibatalkan, Wali dan siswa kelas terdampak menerima pemberitahuan di Pusat Notifikasi.
5. **Semua role · Daftar Jadwal / Jadwal Mengajar / Jadwal Kelas** (E04-F03).
   1. Staf melihat jadwal sekolah, Guru melihat jadwal mengajar, Wali dan siswa melihat jadwal kelas. Jenis slot menentukan alur pelajaran atau kegiatan.

## 5. Membuka pekerjaan hari ini

```mermaid
flowchart TD
    N0["Siswa / Siswa Inti · Dashboard"]
    N1["Wali Kelas / Guru Mapel · Dashboard"]
    N2["Admin / kedua Waka · Dashboard desktop"]
    N3["Pengguna multi-role · Dashboard gabungan"]
    N3 -->|Role siswa| N0
    N3 -->|Role guru atau wali| N1
    N3 -->|Role staf di desktop| N2
```

1. **Siswa / Siswa Inti · Dashboard** (E14-F01, E14-F02).
   1. Buka jadwal dan ringkasan pribadi. Siswa Inti juga memiliki pintasan unggah surat.
2. **Wali Kelas / Guru Mapel · Dashboard** (E14-F03, E14-F04).
   1. Wali membuka kelas dan kegiatan perwaliannya. Guru membuka jadwal mengajarnya.
3. **Admin / kedua Waka · Dashboard desktop** (E14-F05).
   1. Admin dan Waka Kurikulum mendapat tiga kartu. Waka Kesiswaan melihat Alpha dan kegiatan.
4. **Pengguna multi-role · Dashboard gabungan** (E14-F06).
   1. Gunakan bagian sesuai role tanpa berganti akun. Bagian staf khusus desktop. Ponsel menampilkan pintasan role personal.

## 6. Memproses izin sebelum memeriksa kehadiran

```mermaid
flowchart TD
    N0["Siswa / Siswa Inti · Izin/Sakit"]
    N1["Wali Kelas · Tinjau Izin"]
    N2["Pemohon · Notifikasi / Status Pengajuan"]
    N3["Wali dan siswa · Dashboard kelas"]
    N4["Siswa Inti · Unggah Surat"]
    N0 --> N1
    N1 -->|Disetujui atau ditolak| N2
    N2 --> N3
    N4 -->|Lihat riwayat unggahan sendiri| N4
```

1. **Siswa / Siswa Inti · Izin/Sakit** (E05-F06).
   1. Jika berhalangan hadir, ajukan izin atau sakit untuk diri sendiri dengan bukti.
2. **Wali Kelas · Tinjau Izin** (E05-F07).
   1. Buka bukti pengajuan siswa kelasnya dan pilih setujui atau tolak.
3. **Pemohon · Notifikasi / Status Pengajuan** (E12-F07).
   1. Baca hasil keputusan. Keputusan juga menjadi masukan untuk status peserta kegiatan.
4. **Wali dan siswa · Dashboard kelas** (E05-F09).
   1. Lihat ringkasan izin/sakit sekelas hari ini. Alasan dan bukti pribadi tidak ditampilkan kepada teman sekelas.
5. **Siswa Inti · Unggah Surat** (E05-F08).
   1. Untuk surat pulang tatib atau dispensasi, gunakan jalur unggah surat. Guru dan Wali melihat sesuai kelas, staf sesuai cakupan sekolah.

## 7. Slot pelajaran · konfirmasi guru dan ceklis siswa

```mermaid
flowchart TD
    N0["Siswa Inti / Wali Kelas · Generate QR di ponsel"]
    N1["Guru Mapel · Scan QR / Kode Cadangan"]
    N2["Guru Mapel · Form Ceklis"]
    N3["Sistem · tanpa layar → Wali Kelas · Form Ceklis"]
    N4["Guru / Wali / staf / siswa · Absensi Kelas, Absensi Siswa atau Riwayat"]
    N5["Wali Kelas / staf · Peringatan Alpha, Wali juga menerima Notifikasi"]
    N0 --> N1
    N1 -->|Terkonfirmasi| N2
    N0 -->|Guru tidak hadir tanpa pengganti| N3
    N2 --> N4
    N3 --> N4
    N4 -->|Ambang tercapai| N5
```

1. **Siswa Inti / Wali Kelas · Generate QR di ponsel** (E06-F01).
   1. Siswa Inti membuat QR dan kode cadangan di kelas. Wali dapat menggantikan.
2. **Guru Mapel · Scan QR / Kode Cadangan** (E06-F02).
   1. Konfirmasi kehadiran untuk jadwal yang menjadi tanggung jawabnya. Gunakan kode cadangan bila kamera tidak dapat dipakai.
3. **Guru Mapel · Form Ceklis** (E05-F01).
   1. Setelah terkonfirmasi, isi kehadiran siswa pada jadwal yang diajar.
4. **Sistem · tanpa layar → Wali Kelas · Form Ceklis** (E06-F03, E05-F02).
   1. Jika guru tidak hadir, sistem mencatat hasil otomatis. Saat tidak ada pengganti, Wali dapat mengisi ceklis kelasnya hingga tujuh hari ke belakang.
5. **Guru / Wali / staf / siswa · Absensi Kelas, Absensi Siswa atau Riwayat** (E05-F03, E05-F04).
   1. Lihat hasil sesuai lingkup. Guru mengubah ceklis sendiri pada hari yang sama. Wali mengoreksi kelasnya, Admin dan Waka Kurikulum mengoreksi lintas sekolah. Siswa melihat riwayat pribadi.
6. **Wali Kelas / staf · Peringatan Alpha, Wali juga menerima Notifikasi** (E05-F10, E12-F03).
   1. Buka Peringatan Alpha dan pilih ambang 3, 5, atau 9 hari. Wali melihat kelasnya, Admin dan kedua Waka melihat lintas sekolah. Setiap ambang hanya memicu satu kali per siswa per tahun ajaran.

## 8. Menutup catatan mengajar

```mermaid
flowchart TD
    N0["Guru terjadwal / pengganti aktif · Jurnal Mengajar"]
    N1["Guru · Detail Jurnal / Riwayat Kehadiran"]
    N2["Admin / Waka Kurikulum · Kehadiran Guru / Rekap Jurnal"]
    N3["Admin · Kelola Jurnal"]
    N0 --> N1
    N0 --> N2
    N2 -->|Perlu koreksi jurnal| N3
```

1. **Guru terjadwal / pengganti aktif · Jurnal Mengajar** (E07-F01, E07-F05, E12-F02).
   1. Isi atau ubah jurnal pelajaran pada hari yang sama. Jika masih kosong, penanggung jawab menerima pengingat di Pusat Notifikasi.
2. **Guru · Detail Jurnal / Riwayat Kehadiran** (E07-F02, E06-F05).
   1. Unduh jurnal per entri sebagai PDF atau rekap jurnal per periode. Di Riwayat Kehadiran, unduh rekap pribadi. Jurnal pengganti hanya dapat dibaca guru asal.
3. **Admin / Waka Kurikulum · Kehadiran Guru / Rekap Jurnal** (E06-F04, E07-F03).
   1. Filter dan periksa hasil. Pada Kehadiran Guru, pengelola dapat memberi keterangan, mengisi catatan kosong, atau mengoreksi status.
4. **Admin · Kelola Jurnal** (E07-F04).
   1. Bila jurnal perlu diisi manual atau dikoreksi, Admin membuka Kelola Jurnal. Waka Kurikulum hanya membaca dan merekap jurnal.

## 9. Slot kegiatan · menggantikan alur pelajaran

```mermaid
flowchart TD
    N0["Wali / staf · Dashboard kelas / Kegiatan Sekolah"]
    N1["Wali Kelas · Absensi Kegiatan"]
    N2["Sistem · tanpa layar → status peserta"]
    N3["Staf / Wali · Riwayat Absensi Kegiatan"]
    N4["Staf / Wali · Kegiatan Sekolah → Rekap Absensi"]
    N0 --> N1
    N1 -->|Simpan ceklis| N3
    N2 -->|Status izin atau sakit| N3
    N3 --> N4
```

1. **Wali / staf · Dashboard kelas / Kegiatan Sekolah** (E08-F01).
   1. Buka agenda kelas peserta. Kegiatan tidak memakai konfirmasi guru, jurnal pelajaran, atau hitungan Alpha harian. ⚠ Progres pada dashboard demo memakai penyebut tetap 30.
2. **Wali Kelas · Absensi Kegiatan** (E08-F02).
   1. Pilih kegiatan kelas, isi status peserta, lalu simpan. Saat ada konflik, periksa status terbaru sebelum menyimpan kembali.
3. **Sistem · tanpa layar → status peserta** (E08-F03).
   1. Keputusan izin/sakit dari langkah sebelumnya menjadi dasar sinkronisasi. Cocokkan keputusan dengan hasil izin/sakit peserta di tab kegiatan.
4. **Staf / Wali · Riwayat Absensi Kegiatan** (E08-F04).
   1. Admin dan Waka Kurikulum dapat mengoreksi atau mengisi baris kosong. Waka Kesiswaan membaca dan memfilter, Wali membaca kelasnya.
5. **Staf / Wali · Kegiatan Sekolah → Rekap Absensi** (E08-F05).
   1. Filter catatan lalu unduh Excel per peserta. Tanpa pilihan tanggal, rekap memakai bulan berjalan. Kategori kegiatan juga tersedia di Rekap Terpadu dan Rekap Kelas.

## 10. Merekap, mengunduh, dan menelusuri hasil

```mermaid
flowchart TD
    N0["Admin / kedua Waka · Rekap Terpadu"]
    N1["Guru / Wali · Rekap / Rekap Kelas"]
    N2["Peminta ekspor · Riwayat Ekspor → Pusat Notifikasi"]
    N3["Sistem · tanpa layar → Admin · Log Aktivitas"]
    N4["Semua role · Menu keluar → Login"]
    N0 --> N2
    N1 --> N2
    N2 --> N4
    N0 -->|Perlu penelusuran aktivitas| N3
```

1. **Admin / kedua Waka · Rekap Terpadu** (E11-F01, E05-F05).
   1. Pilih periode dan domain. Admin dan Waka Kurikulum melihat absensi siswa, kehadiran guru, jurnal, dan kegiatan. Waka Kesiswaan melihat absensi siswa dan kegiatan.
2. **Guru / Wali · Rekap / Rekap Kelas** (E11-F03, E11-F04).
   1. Guru memilih lingkup mengajarnya. Wali memilih absensi pelajaran dan kegiatan kelasnya. Rekap absensi siswa tersedia mingguan atau bulanan.
3. **Peminta ekspor · Riwayat Ekspor → Pusat Notifikasi** (E11-F02, E12-F06, E12-F01).
   1. Ajukan ekspor dan periksa hasil selesai atau gagal. Status ekspor yang masih diproses diperbarui otomatis selama riwayat terbuka. Jika selesai, unduh sesuai cakupan perangkat. Semua role dapat menandai pesan pribadinya sebagai dibaca.
4. **Sistem · tanpa layar → Admin · Log Aktivitas** (E13-F01, E13-F02).
   1. Sistem dirancang mencatat tindakan secara otomatis. Admin membuka Log Aktivitas pada sesi biasa untuk memfilter transaksi nyata menurut pelaku, jenis dan waktu.
5. **Semua role · Menu keluar → Login** (E01-F03).
   1. Keluar mengakhiri sesi perangkat saat ini. Untuk hari berikutnya, masuk kembali dan buka Dashboard.

## 11. Pergantian periode dan kembali ke persiapan

```mermaid
flowchart TD
    N0["Waka Kurikulum · Migrasi Tahun Ajaran"]
    N1["Admin / Waka Kurikulum · Riwayat Migrasi"]
    N2["Admin · Data Master Siswa/Kelas dan Manajemen Akun"]
    N3["Sistem · tanpa layar → Admin · Manajemen Akun"]
    N0 --> N1
    N1 -->|Kasus khusus| N2
    N1 -->|Kondisi waktu terpenuhi| N3
```

1. **Waka Kurikulum · Migrasi Tahun Ajaran** (E10-F01).
   1. Periksa pratinjau. Dari semester 1, lanjutkan ke semester 2. Dari semester 2, buka tahun baru, naikkan kelas, lepas penugasan lama, dan nonaktifkan lulusan. Eksekusi dengan jarak kurang dari 30 hari memerlukan konfirmasi ekstra.
2. **Admin / Waka Kurikulum · Riwayat Migrasi** (E10-F04).
   1. Periksa hasil transisi. Admin mendapat akses baca ke riwayat.
3. **Admin · Data Master Siswa/Kelas dan Manajemen Akun** (E10-F05).
   1. Koreksi kasus khusus seperti siswa tidak naik kelas, tidak lulus, atau pindah. Kembali ke penugasan wali dan penyusunan jadwal untuk periode baru.
4. **Sistem · tanpa layar → Admin · Manajemen Akun** (E10-F02, E10-F03).
   1. Akun siswa tanpa kelas selama 30 hari berturut-turut dinonaktifkan. Lulusan yang sudah nonaktif 30 hari diarsipkan otomatis. Admin dapat memeriksa status akun.

## 12. Alur kerja menurut peran

Pilih peran yang digunakan. ID pada diagram merujuk ke rincian fitur di bagian 13. Untuk uji lintas peran di lokal, buka sesi terpisah pada instalasi yang sama.

### Calon siswa

```mermaid
flowchart TD
    N0["Daftar atau lengkapi profil Google E01-F01"]
    N1["Masuk E01-F02"]
    N2["Buka dashboard siswa E14-F01"]
    N0 --> N1
    N1 --> N2
```

### Siswa

```mermaid
flowchart TD
    N0["Buka dashboard dan jadwal kelas E14-F01"]
    N1["Ajukan izin atau sakit E05-F06"]
    N2["Baca keputusan wali E12-F07"]
    N3["Periksa riwayat pribadi E05-F04"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

### Siswa Inti

```mermaid
flowchart TD
    N0["Buka dashboard pengurus E14-F02"]
    N1["Pilih pekerjaan kelas"]
    N2["Tampilkan QR pelajaran E06-F01"]
    N3["Unggah surat kelas E05-F08"]
    N0 --> N1
    N1 --> N2
    N1 --> N3
```

### Guru Mapel dan guru pengganti

```mermaid
flowchart TD
    N0["Pilih jadwal tanggung jawab sendiri E04-F03"]
    N1["Konfirmasi hadir E06-F02"]
    N2["Catat kehadiran siswa E05-F01"]
    N3["Isi jurnal dan periksa rekap E07-F01, E11-F03"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

### Wali Kelas

```mermaid
flowchart TD
    N0["Buka kelas perwalian E09-F05"]
    N1["Pilih pekerjaan kelas"]
    N2["Tinjau izin atau isi ceklis kegiatan E05-F07, E08-F02"]
    N3["Isi ceklis pelajaran jika guru absen tanpa pengganti E05-F02"]
    N4["Periksa peringatan Alpha dan rekap kelas E05-F10, E11-F04"]
    N0 --> N1
    N1 --> N2
    N1 --> N3
    N2 --> N4
    N3 --> N4
```

### Admin

```mermaid
flowchart TD
    N0["Siapkan akun dan data master E02, E03"]
    N1["Tetapkan wali dan impor jadwal E09-F01, E04-F02"]
    N2["Periksa catatan dan koreksi sesuai kewenangan E05–E08"]
    N3["Telusuri laporan dan aktivitas E11, E13"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

### Waka Kurikulum

```mermaid
flowchart TD
    N0["Periksa data akademik E03"]
    N1["Sesuaikan jadwal atau guru pengganti E04-F04"]
    N2["Periksa kehadiran dan rekap jurnal E06-F04, E07-F03"]
    N3["Tinjau dampak migrasi sebelum konfirmasi E10-F01"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

### Waka Kesiswaan

```mermaid
flowchart TD
    N0["Buka dashboard staf E14-F05"]
    N1["Pantau kelas dan kegiatan E09-F02, E08-F01"]
    N2["Periksa peringatan Alpha, rekap absensi siswa dan kegiatan E05-F10, E08-F05, E11-F01"]
    N3["Ekspor sesuai domain E11-F02"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

### Akun dengan beberapa role

```mermaid
flowchart TD
    N0["Masuk dengan satu akun E01-F08"]
    N1["Buka dashboard gabungan E14-F06"]
    N2["Pilih menu sesuai role aktif dan perangkat E02-F07"]
    N0 --> N1
    N1 --> N2
```

### Sistem

```mermaid
flowchart TD
    N0["Periksa kondisi fitur"]
    N1["Jadwal tanpa konfirmasi guru E06-F03"]
    N2["Ambang Alpha siswa tercapai E05-F10"]
    N3["Masa tanpa kelas atau nonaktif lulusan mencapai batas E10-F02, E10-F03"]
    N0 --> N1
    N0 --> N2
    N0 --> N3
```

## 13. Alur rinci setiap fitur

Setiap diagram berdiri sendiri. Keterangan peran menunjukkan siapa yang menjalankan langkah, siapa yang hanya melihat, dan batas kelas atau jadwal yang berlaku. Cabang menunjukkan pilihan atau kondisi yang mengubah hasil.

### E01 · Autentikasi dan akun

#### E01-F01 · Registrasi

**Peran dan cakupan** — Calon siswa mendaftar mandiri

```mermaid
flowchart TD
    N0["Pilih Daftar atau lanjutkan registrasi Google"]
    N1["Lengkapi identitas dan NISN unik 10 digit"]
    N2["Kirim formulir"]
    N3["Masuk dengan akun siswa"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Daftar (`/register`) atau Lengkapi Profil Google (`/register/google`). NISN unik 10 digit. Pada jalur manual, password minimal 8 karakter dengan huruf besar, huruf kecil, angka, dan simbol.

#### E01-F02 · Login

**Peran dan cakupan** — Semua role dengan akun aktif

```mermaid
flowchart TD
    N0["Pilih email dan password atau Google"]
    N1{"Periksa akun dan kredensial"}
    N0 --> N1
    N1 -->|"Valid"| B0["Buka dashboard"]
    N1 -->|"Tidak valid"| B1["Tampilkan penolakan login"]
```

Login via email/password atau Google. PRD menetapkan penguncian 15 menit setelah 5 kegagalan berturut-turut dalam 15 menit. Akun nonaktif ditolak.

#### E01-F03 · Logout

**Peran dan cakupan** — Semua role yang sedang masuk

```mermaid
flowchart TD
    N0["Pilih Keluar"]
    N1["Akhiri sesi perangkat ini"]
    N2["Buka kembali halaman terlindungi"]
    N3["Tampilkan Login"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Aksi keluar pada layout utama mengakhiri sesi perangkat saat ini. Halaman terlindungi mengarahkan pengguna tanpa sesi ke Login.

#### E01-F04 · Ganti password

**Peran dan cakupan** — Semua role yang sedang masuk

```mermaid
flowchart TD
    N0["Buka Ganti Password dari sesi aktif"]
    N1["Verifikasi OTP"]
    N2["Simpan password baru"]
    N0 --> N1
    N1 --> N2
```

Ganti Password → Verifikasi OTP → Password Baru, mulai di `/change-password`. Halaman berada di rute terlindungi.

#### E01-F05 · Lupa password

**Peran dan cakupan** — Pemilik akun yang belum masuk

```mermaid
flowchart TD
    N0["Dari Login pilih Lupa Password"]
    N1["Ajukan pemulihan"]
    N2["Verifikasi OTP"]
    N3["Buat password baru"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Login → Lupa Password → Verifikasi OTP → Password Baru, mulai di `/forgot-password`.

#### E01-F06 · Verifikasi OTP

**Peran dan cakupan** — Pengguna yang memulai E01-F04 atau E01-F05

```mermaid
flowchart TD
    N0["Masukkan OTP enam karakter"]
    N1{"Periksa kode dan masa berlaku lima menit"}
    N0 --> N1
    N1 -->|"Valid"| B0["Lanjut ke Password Baru"]
    N1 -->|"Salah atau kedaluwarsa"| B1["Periksa batas percobaan dan opsi kirim ulang"]
```

Kedua alur memakai halaman verifikasi. Kode terdiri dari 6 karakter huruf besar/angka (PRD semula menulis 8), masa berlaku 5 menit, maksimal 5 percobaan, jeda kirim ulang 60 detik dan maksimal 5 pengiriman ulang per jam.

#### E01-F07 · Manajemen sesi

**Peran dan cakupan** — Semua role

```mermaid
flowchart TD
    N0["Buka halaman terlindungi"]
    N1{"Periksa sesi"}
    N0 --> N1
    N1 -->|"Aktif"| B0["Buka halaman sesuai hak akses"]
    N1 -->|"Berakhir"| B1["Kembali ke Login"]
```

Saat halaman terlindungi dibuka kembali, FE memeriksa status autentikasi. Sesi tidak valid mengharuskan login kembali. Saat aplikasi dibuka atau tab kembali aktif, nama, foto, dan role disamakan dengan server.

#### E01-F08 · Dashboard gabungan

**Peran dan cakupan** — Akun dengan beberapa role

```mermaid
flowchart TD
    N0["Masuk dengan akun rangkap"]
    N1["Baca seluruh role aktif"]
    N2["Tampilkan menu dan dashboard gabungan"]
    N0 --> N1
    N1 --> N2
```

Dashboard dan navigasi menampilkan kewenangan gabungan. Contoh PRD ialah Guru Mata Pelajaran sekaligus Wali Kelas yang memakai satu dashboard tanpa memilih role.

### E02 · Manajemen akun

#### E02-F01 · Daftar dan pencarian

**Peran dan cakupan** — Admin melihat akun

```mermaid
flowchart TD
    N0["Buka Manajemen Akun"]
    N1["Cari atau filter akun"]
    N2["Pilih hasil"]
    N3["Baca detail"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Manajemen Akun → cari atau filter → buka detail akun terpilih.

#### E02-F02 · Tambah akun staf

**Peran dan cakupan** — Admin membuat akun staf

```mermaid
flowchart TD
    N0["Buka Manajemen Akun"]
    N1["Pilih Tambah"]
    N2["Isi identitas dan role staf"]
    N3["Simpan dan periksa daftar"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Manajemen Akun → Tambah. Pendaftaran mandiri siswa memakai E01-F01.

#### E02-F03 · Ubah data akun

**Peran dan cakupan** — Admin memperbarui akun

```mermaid
flowchart TD
    N0["Pilih akun"]
    N1["Buka Ubah"]
    N2["Koreksi data akun"]
    N3["Simpan lalu periksa detail"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Detail → Ubah. Koreksi identitas akademik siswa, termasuk NISN, dilakukan lewat E03-F01.

#### E02-F04 · Aktif/nonaktif

**Peran dan cakupan** — Admin mengubah status akun

```mermaid
flowchart TD
    N0["Buka detail akun"]
    N1["Pilih perubahan status"]
    N2{"Periksa akun sendiri, Admin terakhir dan perubahan dari sesi lain"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Diizinkan"| B0["Simpan status"]
    N2 -->|"Terhalang"| B1["Tampilkan alasan dan periksa ulang akun"]
```

Dialog status memeriksa perubahan status sejak akun dibuka. Aksi pada akun sendiri dan penonaktifan Admin aktif terakhir diblokir.

#### E02-F05 · Kelola role

**Peran dan cakupan** — Admin menetapkan atau mencabut role staf

```mermaid
flowchart TD
    N0["Pilih role staf"]
    N1["Tambah atau konfirmasi pencabutan"]
    N2{"Periksa sisa role dan jadwal guru"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Memenuhi syarat"| B0["Simpan role"]
    N2 -->|"Melanggar syarat"| B1["Pertahankan role"]
```

Dialog peran meminta konfirmasi pencabutan. Akun harus memiliki sedikitnya satu role. Pilihan role berasal dari server. Guru dengan jadwal aktif tidak dapat dicabut role mengajarnya. Penetapan Siswa Inti berada di Epic 9.

#### E02-F06 · Hapus akun guru dan Admin

**Peran dan cakupan** — Admin menghapus akun yang memenuhi syarat PRD

```mermaid
flowchart TD
    N0["Pilih akun guru atau Admin"]
    N1["Buka dialog hapus"]
    N2{"Periksa perlindungan akun"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Memenuhi syarat"| B0["Konfirmasi penghapusan"]
    N2 -->|"Akun dilindungi"| B1["Blokir penghapusan"]
```

Dialog hapus pada Manajemen Akun. Perlindungan akun sendiri dan Admin aktif terakhir berlaku.

#### E02-F07 · Otorisasi berbasis role

**Peran dan cakupan** — Semua role menerima menu dan akses sesuai kewenangan

```mermaid
flowchart TD
    N0["Buka menu atau URL"]
    N1{"Periksa role pada rute"}
    N0 --> N1
    N1 -->|"Berhak"| B0["Tampilkan halaman"]
    N1 -->|"Akses terbatas"| B1["Tampilkan pembatasan"]
```

Navigasi dan penjaga rute memeriksa akses. Rute Manajemen Akun menampilkan pembatasan khusus Admin.

### E03 · Data master

#### E03-F01 · Siswa

**Peran dan cakupan** — Admin dan Waka Kurikulum melihat/mengubah. Waka Kesiswaan melihat.

```mermaid
flowchart TD
    N0["Buka detail siswa hasil registrasi"]
    N1{"Periksa hak ubah"}
    N0 --> N1
    N1 -->|"Admin atau Waka Kurikulum"| B0["Koreksi identitas lalu simpan"]
    N1 -->|"Waka Kesiswaan"| B1["Baca detail"]
```

Data Master → Siswa → Detail/Ubah. Data berasal dari registrasi. Perubahan kelas siswa inti harus melepas jabatan dan role terkait menurut PRD.

#### E03-F02 · Guru

**Peran dan cakupan** — Admin dan Waka Kurikulum mengelola

```mermaid
flowchart TD
    N0["Pilih Tambah atau Ubah Guru"]
    N1["Kaitkan akun, NIP dan mapel"]
    N2["Periksa keunikan NIP"]
    N3["Simpan profil"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Data Master → Guru → Tambah/Ubah. Profil terkait akun guru. NIP wajib unik dan profil memuat mata pelajaran yang diampu.

#### E03-F03 · Kelas

**Peran dan cakupan** — Admin dan Waka Kurikulum mengelola. Waka Kesiswaan melihat. Wali Kelas, Guru Mapel, Siswa dan Siswa Inti hanya melihat sesuai lingkup.

```mermaid
flowchart TD
    N0["Buka daftar kelas sesuai penugasan"]
    N1["Pilih kelas"]
    N2["Tampilkan detail sesuai peran"]
    N3["Pengelola dapat menambah atau mengubah kelas"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Data Master → Kelas → Detail/Tambah/Ubah. Daftar dan detail Kelas Diajar dibatasi pada ID kelas penugasan guru, tanpa daftar siswa. Wali membuka Siswa Kelas Saya. Untuk siswa, PRD membatasi informasi teman sekelas pada kelas sendiri dan melindungi NISN, email, serta avatar.

#### E03-F04 · Mata pelajaran

**Peran dan cakupan** — Admin dan Waka Kurikulum mengelola. Guru Mapel melihat mapel yang diampu.

```mermaid
flowchart TD
    N0["Buka menu mapel"]
    N1{"Periksa role"}
    N0 --> N1
    N1 -->|"Pengelola"| B0["Tambah atau ubah mapel"]
    N1 -->|"Guru"| B1["Lihat Mapel Saya"]
```

Data Master → Mata Pelajaran → Tambah/Ubah. Guru membuka Mapel Saya.

#### E03-F05 · Tahun ajaran

**Peran dan cakupan** — Admin mengelola. Waka Kurikulum hanya melihat.

```mermaid
flowchart TD
    N0["Pilih tahun ajaran"]
    N1{"Periksa role"}
    N0 --> N1
    N1 -->|"Admin"| B0["Isi semester dan rentang tanggal lalu simpan"]
    N1 -->|"Waka Kurikulum"| B1["Baca tahun ajaran"]
```

Data Master → Tahun Ajaran. Rute Tambah/Ubah khusus Admin. Semester bernilai 1 atau 2, tanggal mulai wajib, dan tanggal akhir tidak boleh mendahului tanggal mulai.

### E04 · Jadwal sekolah

#### E04-F01 · Unduh templat Excel

**Peran dan cakupan** — Admin

```mermaid
flowchart TD
    N0["Buka Daftar Jadwal"]
    N1["Pilih Impor"]
    N2["Unduh templat Excel"]
    N3["Isi hari, jam, kelas, mapel dan guru"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Daftar Jadwal → Impor. Templat pola mingguan memuat hari, jam mulai, jam selesai, kelas, mapel, dan guru. Rute dan tombol impor khusus Admin.

#### E04-F02 · Validasi dan impor

**Peran dan cakupan** — Admin

```mermaid
flowchart TD
    N0["Unggah pola Excel"]
    N1{"Periksa hasil validasi"}
    N0 --> N1
    N1 -->|"Valid"| B0["Impor jadwal semester dengan melewati libur aktif"]
    N1 -->|"Ada kesalahan"| B1["Perbaiki berkas lalu unggah ulang"]
```

Impor Jadwal → unggah Excel → periksa validasi → impor. Pola satu semester menghasilkan jadwal bertanggal dengan melewati hari libur aktif. Rute impor khusus Admin.

#### E04-F03 · Lihat jadwal

**Peran dan cakupan** — Admin dan kedua Waka melihat lintas sekolah. Guru melihat jadwal mengajarnya. Wali Kelas, Siswa Inti, dan Siswa melihat kelasnya.

```mermaid
flowchart TD
    N0["Buka jadwal sekolah, mengajar atau kelas"]
    N1["Pilih tanggal"]
    N2["Periksa pelajaran, libur atau kegiatan"]
    N3["Buka aksi yang tersedia"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Daftar Jadwal, Jadwal Mengajar, atau Jadwal Kelas menurut role. Tanggal libur dan kegiatan memengaruhi aksi yang tersedia.

#### E04-F04 · Ubah jadwal harian

**Peran dan cakupan** — Admin dan Waka Kurikulum

```mermaid
flowchart TD
    N0["Pilih satu kejadian bertanggal"]
    N1["Ubah rincian atau guru pengganti"]
    N2["Simpan dan periksa tanggal terkait"]
    N0 --> N1
    N1 --> N2
```

Daftar Jadwal → Ubah. Penyesuaian insidental menyasar kejadian bertanggal, termasuk penggantian guru.

#### E04-F05 · Hapus jadwal

**Peran dan cakupan** — Admin

```mermaid
flowchart TD
    N0["Pilih jadwal tunggal atau tanggal penghapusan massal"]
    N1["Periksa catatan operasional"]
    N2["Konfirmasi pilihan"]
    N3["Periksa kembali daftar"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Daftar Jadwal → hapus satu jadwal atau hapus massal per tanggal. Periksa jadwal yang sudah memiliki catatan operasional sebelum mengonfirmasi.

#### E04-F06 · Kelola kegiatan sekolah

**Peran dan cakupan** — Admin dan Waka Kurikulum mengelola. Role lain melihat sesuai cakupan jadwal.

```mermaid
flowchart TD
    N0["Buka kegiatan pada jadwal"]
    N1{"Periksa role"}
    N0 --> N1
    N1 -->|"Pengelola"| B0["Tambah, konversi, ubah atau batalkan agenda"]
    N1 -->|"Pembaca"| B1["Lihat agenda sesuai cakupan"]
```

Daftar Jadwal/Kegiatan Sekolah → konversi slot, tambah kegiatan khusus, ubah, atau batalkan. Waka Kesiswaan hanya melihat.

#### E04-F07 · Kelola hari libur

**Peran dan cakupan** — Admin dan Waka Kurikulum mengelola. Waka Kesiswaan melihat.

```mermaid
flowchart TD
    N0["Buka Hari Libur"]
    N1{"Periksa role"}
    N0 --> N1
    N1 -->|"Pengelola"| B0["Atur tanggal libur aktif untuk pembentukan jadwal"]
    N1 -->|"Waka Kesiswaan"| B1["Baca kalender"]
```

Jadwal → Hari Libur. Kalender libur aktif menjadi acuan pembentukan jadwal semester.

#### E04-F08 · Kelola pola mingguan (F4.2b)

**Peran dan cakupan** — Admin dan Waka Kurikulum

```mermaid
flowchart TD
    N0["Pilih slot pola mingguan"]
    N1{"Pilih tindakan"}
    N2["Terapkan mulai hari ini"]
    N3["Konfirmasi lalu hapus pola dan jadwal mendatang yang belum terpakai"]
    N4["Lindungi riwayat dan jadwal berisi catatan"]
    N0 --> N1
    N1 -->|"Tambah, ubah atau nonaktifkan"| N2
    N1 -->|"Hapus"| N3
    N2 --> N4
    N3 --> N4
```

Pola Mingguan → tambah, ubah, nonaktifkan, atau hapus slot. Perubahan berlaku mulai hari ini ke depan. Hapus meminta konfirmasi dan ikut menghapus jadwal mendatang yang belum terpakai. Nonaktifkan mempertahankan polanya. Riwayat dan jadwal berisi data operasional dilindungi.

### E05 · Absensi siswa

#### E05-F01 · Ceklis pelajaran

**Peran dan cakupan** — Guru Mapel pada jadwal yang diajar

```mermaid
flowchart TD
    N0["Konfirmasi hadir guru pada jadwal"]
    N1["Buka Form Ceklis"]
    N2["Pilih Hadir, Izin, Sakit, Alpha atau Dispensasi per siswa"]
    N3{"Periksa kelengkapan"}
    N0 --> N1
    N1 --> N2
    N2 --> N3
    N3 -->|"Lengkap"| B0["Simpan ceklis"]
    N3 -->|"Ada yang kosong"| B1["Isi manual atau gunakan Pilih Semua Hadir untuk baris kosong"]
```

Form Ceklis (`/attendance/checklist/:scheduleId`). Guru mengonfirmasi kehadirannya lewat E06-F02 sebelum mengisi absensi siswa.

#### E05-F02 · Ceklis pengganti

**Peran dan cakupan** — Wali Kelas untuk kelasnya

```mermaid
flowchart TD
    N0["Periksa guru absen tanpa pengganti"]
    N1["Pilih jadwal kelas perwalian"]
    N2{"Periksa batas tujuh hari"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Dalam batas"| B0["Isi dan simpan ceklis"]
    N2 -->|"Lewat batas"| B1["Pengisian dibatasi"]
```

Form Ceklis yang sama. Jalur ini berlaku ketika guru tidak hadir tanpa pengganti, maksimal tujuh hari ke belakang.

#### E05-F03 · Ubah absensi

**Peran dan cakupan** — Guru untuk ceklis sendiri pada hari yang sama, Wali untuk kelasnya, Admin dan Waka Kurikulum untuk koreksi lintas sekolah

```mermaid
flowchart TD
    N0["Pilih catatan absensi"]
    N1{"Periksa kelas, pengajar, tanggal dan role"}
    N0 --> N1
    N1 -->|"Berhak mengoreksi"| B0["Ubah status lalu simpan"]
    N1 -->|"Hanya berhak melihat"| B1["Baca catatan"]
```

Form Ceklis atau daftar Absensi Siswa sesuai cakupan. Waka Kesiswaan hanya melihat. Hak koreksi sekolah memperhitungkan gabungan role.

#### E05-F04 · Lihat dan filter

**Peran dan cakupan** — Admin dan kedua Waka lintas sekolah, Guru pada jadwalnya, Wali untuk kelasnya, siswa termasuk Siswa Inti untuk dirinya

```mermaid
flowchart TD
    N0["Buka daftar atau riwayat pribadi"]
    N1["Terapkan filter sesuai cakupan"]
    N2["Periksa status siswa pada tanggal pilihan"]
    N0 --> N1
    N1 --> N2
```

Absensi Siswa, Absensi Kelas, atau Riwayat Absensi. URL riwayat pribadi memakai penjaga rute siswa.

#### E05-F05 · Rekap dan ekspor

**Peran dan cakupan** — Admin dan kedua Waka lintas sekolah, Guru untuk jadwalnya, Wali untuk kelasnya

```mermaid
flowchart TD
    N0["Buka Rekap Absensi"]
    N1["Pilih minggu atau bulan dan cakupan"]
    N2["Periksa ringkasan"]
    N3["Unduh rekap"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Rekap Absensi (`/attendance/recap`) per minggu/bulan. Hak melihat riwayat pribadi siswa tidak mencakup ekspor rekap kelas.

#### E05-F06 · Ajukan izin/sakit

**Peran dan cakupan** — Siswa dan Siswa Inti untuk dirinya

```mermaid
flowchart TD
    N0["Buka Izin atau Sakit"]
    N1["Isi formulir dan lampirkan bukti"]
    N2["Kirim"]
    N3["Pantau Status Pengajuan"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Izin/Sakit → formulir dan bukti → Status Pengajuan.

#### E05-F07 · Setujui/tolak

**Peran dan cakupan** — Wali Kelas untuk siswa kelasnya

```mermaid
flowchart TD
    N0["Pilih pengajuan siswa kelas sendiri"]
    N1["Periksa rincian dan bukti"]
    N2{"Tentukan keputusan"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Setujui"| B0["Catat persetujuan"]
    N2 -->|"Tolak"| B1["Catat penolakan"]
```

Tinjau Izin → periksa pengajuan dan bukti → setujui atau tolak. Keputusan juga menjadi masukan E08-F03.

#### E05-F08 · Surat pulang tatib/dispensasi

**Peran dan cakupan** — Siswa Inti mengunggah untuk kelasnya dan melihat unggahannya. Guru dan Wali melihat sesuai kelas. Admin dan kedua Waka melihat lintas sekolah.

```mermaid
flowchart TD
    N0["Buka menu surat"]
    N1{"Periksa peran"}
    N0 --> N1
    N1 -->|"Siswa Inti"| B0["Unggah surat kelas lalu lihat riwayat unggahan"]
    N1 -->|"Guru, wali atau staf"| B1["Lihat surat sesuai cakupan"]
```

Unggah Surat dan daftar Surat. Rute dan formulir unggah mengenali Siswa Inti di urutan role mana pun.

#### E05-F09 · Ringkasan izin/sakit sekelas

**Peran dan cakupan** — Siswa, Siswa Inti, dan Wali Kelas

```mermaid
flowchart TD
    N0["Buka dashboard kelas"]
    N1["Pilih ringkasan hari ini"]
    N2["Lihat status izin atau sakit"]
    N3["Lindungi alasan dan bukti dari teman sekelas"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Ringkasan kelas hari ini pada dashboard. PRD membatasi isi ringkasan agar alasan dan bukti pribadi tidak terlihat oleh teman sekelas.

#### E05-F10 · Alpha harian dan peringatan

**Peran dan cakupan** — Sistem menghitung. Wali Kelas menerima dan melihat daftar kelasnya. Admin dan kedua Waka melihat lintas sekolah.

```mermaid
flowchart TD
    N0["Hitung hari Alpha pelajaran per siswa dan tahun ajaran"]
    N1["Abaikan kegiatan sekolah"]
    N2{"Ambang baru tercapai"}
    N0 --> N1
    N1 --> N2
    N2 -->|"3, 5 atau 9 hari"| B0["Kirim satu peringatan ke wali"]
    B0 --> B2["Siswa tampil di halaman Peringatan Alpha"]
    N2 -->|"Belum atau sudah diperingatkan"| B1["Lanjutkan penghitungan"]
```

Peringatan Alpha (`/peringatan-alpha`) dan Notifikasi. Halaman menampilkan jumlah siswa pada ambang 3, 5, dan 9 hari untuk tahun ajaran aktif. Pilih ambang untuk menyaring daftar siswa. PRD menetapkan satu peringatan pada masing-masing ambang 3, 5, dan 9 hari per siswa per tahun ajaran. Kegiatan sekolah dikecualikan.

### E06 · Kehadiran guru

#### E06-F01 · Buat QR dan kode cadangan

**Peran dan cakupan** — Siswa Inti kelas terkait sebagai pelaku utama, Wali Kelas sebagai alternatif

```mermaid
flowchart TD
    N0["Pilih pelajaran kelas dari ponsel"]
    N1["Buka Generate QR"]
    N2["Tampilkan QR dan kode cadangan untuk guru"]
    N0 --> N1
    N1 --> N2
```

Generate QR/Konfirmasi Kehadiran. PRD menetapkan pembuatan dari ponsel di kelas untuk jadwal pelajaran.

#### E06-F02 · Konfirmasi kehadiran

**Peran dan cakupan** — Guru Mapel pada jadwal yang menjadi tanggung jawabnya

```mermaid
flowchart TD
    N0["Buka konfirmasi jadwal di ponsel"]
    N1{"Periksa kamera"}
    N0 --> N1
    N1 -->|"Tersedia"| B0["Pindai QR dan konfirmasi hadir"]
    N1 -->|"Tidak tersedia"| B1["Masukkan kode cadangan dan konfirmasi hadir"]
```

Scan QR pada ponsel. Jika kamera tidak dapat digunakan, buka Kode Cadangan. Konfirmasi mendahului ceklis siswa.

#### E06-F03 · Catat tidak hadir otomatis

**Peran dan cakupan** — Sistem mencatat. Admin dan Waka Kurikulum melihat hasil, Guru melihat hasil pribadi.

```mermaid
flowchart TD
    N0["Slot pelajaran berakhir tanpa konfirmasi"]
    N1["Sistem mencatat tidak hadir"]
    N2["Pengelola memeriksa Kehadiran Guru atau guru melihat Riwayat pribadi"]
    N0 --> N1
    N1 --> N2
```

Hasil muncul pada Kehadiran Guru atau Riwayat. Proses otomatis tidak memiliki formulir input.

#### E06-F04 · Filter, anotasi, input manual dan koreksi

**Peran dan cakupan** — Admin dan Waka Kurikulum mengelola lintas sekolah. Guru hanya melihat miliknya.

```mermaid
flowchart TD
    N0["Pilih guru dan tanggal sesuai cakupan"]
    N1{"Periksa role"}
    N0 --> N1
    N1 -->|"Pengelola"| B0["Beri anotasi, isi catatan kosong atau koreksi status"]
    N1 -->|"Guru"| B1["Baca riwayat pribadi"]
```

Kehadiran Guru untuk pengelola, Riwayat untuk guru. PRD membedakan anotasi keterangan, pengisian catatan kosong, dan koreksi status.

#### E06-F05 · Rekap dan ekspor

**Peran dan cakupan** — Admin dan Waka Kurikulum lintas sekolah, Guru untuk dirinya

```mermaid
flowchart TD
    N0["Pilih Kehadiran Guru atau Riwayat pribadi"]
    N1["Tekan Unduh Rekap"]
    N2{"Periksa respons"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Berhasil"| B0["Buka berkas"]
    N2 -->|"Gagal"| B1["Baca pesan unduhan"]
```

Kehadiran Guru atau Riwayat → Unduh Rekap. FE menampilkan pesan jika unduhan gagal.

### E07 · Jurnal mengajar

#### E07-F01 · Isi/ubah jurnal

**Peran dan cakupan** — Guru terjadwal atau guru pengganti aktif

```mermaid
flowchart TD
    N0["Pilih pelajaran hari ini"]
    N1["Periksa guru terjadwal atau pengganti aktif"]
    N2["Isi atau ubah jurnal"]
    N3["Simpan"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Jurnal Mengajar → pilih jadwal pelajaran → isi/ubah pada hari yang sama. Jadwal kegiatan tidak mewajibkan jurnal.

#### E07-F02 · Riwayat dan unduh

**Peran dan cakupan** — Guru melihat jurnal sendiri dan jadwalnya yang digantikan

```mermaid
flowchart TD
    N0["Buka riwayat jurnal"]
    N1["Pilih entri atau periode"]
    N2["Baca jurnal termasuk isian guru pengganti"]
    N3["Unduh PDF entri atau Excel periode"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Jurnal Mengajar → Detail → Unduh PDF per entri atau Export Rekap Excel per periode. Jurnal yang diisi pengganti hanya dapat dibaca oleh guru asal.

#### E07-F03 · Rekap seluruh guru

**Peran dan cakupan** — Admin dan Waka Kurikulum

```mermaid
flowchart TD
    N0["Buka Rekap Jurnal"]
    N1["Filter data guru"]
    N2["Periksa hasil"]
    N3["Ekspor rekap"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Rekap Jurnal → filter dan ekspor lintas sekolah.

#### E07-F04 · Isi manual dan koreksi

**Peran dan cakupan** — Khusus Admin

```mermaid
flowchart TD
    N0["Pilih jadwal di Kelola Jurnal"]
    N1{"Periksa entri"}
    N0 --> N1
    N1 -->|"Kosong"| B0["Isi jurnal manual"]
    N1 -->|"Sudah terisi"| B1["Koreksi jurnal"]
```

Kelola Jurnal → isi manual jurnal kosong atau koreksi jurnal terisi. Rute kelola memeriksa role Admin.

#### E07-F05 · Pengingat jurnal kosong

**Peran dan cakupan** — Sistem memicu, guru penanggung jawab aktif menerima

```mermaid
flowchart TD
    N0["Periksa jurnal pelajaran"]
    N1["Jurnal masih kosong"]
    N2["Kirim pengingat ke guru penanggung jawab aktif"]
    N0 --> N1
    N1 --> N2
```

Notifikasi jurnal mengarahkan perhatian guru pada pelajaran yang jurnalnya belum terisi. Pemicu otomatis tidak memiliki layar tersendiri.

### E08 · Absensi kegiatan

#### E08-F01 · Kegiatan kelas dan peserta

**Peran dan cakupan** — Admin dan kedua Waka melihat lintas sekolah. Wali melihat kelasnya.

```mermaid
flowchart TD
    N0["Pilih tanggal kegiatan"]
    N1["Pilih agenda dan kelas yang berhak dilihat"]
    N2["Muat peserta"]
    N0 --> N1
    N1 --> N2
```

Pilih tanggal, kegiatan dan kelas untuk memuat daftar peserta.

#### E08-F02 · Isi/ubah ceklis kegiatan

**Peran dan cakupan** — Wali Kelas untuk kelasnya

```mermaid
flowchart TD
    N0["Buka peserta kelas perwalian"]
    N1["Pilih status dan simpan"]
    N2{"Periksa versi"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Cocok"| B0["Tampilkan hasil simpan"]
    N2 -->|"Konflik"| B1["Muat ulang daftar peserta"]
```

Wali menyimpan status peserta kelasnya. Konflik versi memuat ulang daftar peserta.

#### E08-F03 · Sinkron izin/sakit

**Peran dan cakupan** — Sistem mengikuti keputusan E05-F07

```mermaid
flowchart TD
    N0["Wali memutuskan pengajuan izin atau sakit"]
    N1["Sistem mengambil status peserta dari API"]
    N2["Tampilkan status awal pada tabel kegiatan"]
    N0 --> N1
    N1 --> N2
```

Tabel peserta menampilkan hasil izin/sakit dan status awal dari API.

#### E08-F04 · Filter, koreksi, dan isi baris kosong

**Peran dan cakupan** — Admin dan Waka Kurikulum mengoreksi/mengisi. Waka Kesiswaan hanya melihat dan memfilter. Wali melihat riwayat kelasnya.

```mermaid
flowchart TD
    N0["Filter peserta menurut nama atau status"]
    N1{"Periksa hak koreksi"}
    N0 --> N1
    N1 -->|"Admin atau Waka Kurikulum"| B0["Isi baris kosong atau koreksi status dengan alasan"]
    N1 -->|"Waka Kesiswaan atau wali"| B1["Lihat hasil sesuai cakupan"]
```

Filter peserta menurut nama dan status. Admin dan Waka Kurikulum dapat mengisi baris kosong atau mengoreksi status dengan alasan.

#### E08-F05 · Rekap dan ekspor

**Peran dan cakupan** — Admin dan kedua Waka untuk sekolah, Wali untuk kelasnya

```mermaid
flowchart TD
    N0["Buka tab Rekap Absensi di Kegiatan Sekolah"]
    N1["Filter tanggal, kelas, kegiatan, status atau sumber"]
    N2["Periksa hasil sesuai cakupan"]
    N3["Unduh Excel per peserta"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Kegiatan Sekolah → Rekap Absensi → filter tanggal, kelas, kegiatan, status, dan sumber → Unduh Excel. Berkas berisi satu baris per peserta. Tanpa pilihan tanggal, rekap memakai bulan berjalan. Rekap Terpadu dan Rekap Kelas tetap menyediakan kategori kegiatan.

### E09 · Wali dan anggota kelas

#### E09-F01 · Penugasan wali

**Peran dan cakupan** — Admin

```mermaid
flowchart TD
    N0["Pilih kelas aktif"]
    N1["Tetapkan, ganti atau lepas wali"]
    N2["Periksa penugasan kelas"]
    N0 --> N1
    N1 --> N2
```

Manajemen Wali Kelas → pilih kelas → tetapkan, ganti, atau lepas wali. Penugasan menghubungkan akun staf dengan kelas aktif.

#### E09-F02 · Pantau kelas

**Peran dan cakupan** — Admin dan kedua Waka

```mermaid
flowchart TD
    N0["Buka Manajemen Wali Kelas"]
    N1["Pilih kelas"]
    N2["Baca wali dan keanggotaan"]
    N0 --> N1
    N1 --> N2
```

Manajemen Wali Kelas → lihat daftar wali dan keanggotaan kelas. Kedua Waka hanya memantau. Tabel memuat jumlah anggota dan Siswa Inti terisi per tahun ajaran.

#### E09-F03 · Undang siswa

**Peran dan cakupan** — Wali Kelas untuk kelasnya

```mermaid
flowchart TD
    N0["Buka Kelas Saya"]
    N1["Cari siswa aktif tanpa kelas"]
    N2["Undang"]
    N3["Siswa bergabung ke kelas tujuan"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Kelas Saya → cari siswa aktif yang belum memiliki kelas → undang. Siswa langsung bergabung ke kelas tujuan.

#### E09-F04 · Kelola Siswa Inti

**Peran dan cakupan** — Wali Kelas untuk anggota kelasnya

```mermaid
flowchart TD
    N0["Pilih anggota kelas"]
    N1["Tetapkan, ganti atau cabut jabatan"]
    N2["Periksa satu pemegang per jabatan"]
    N3["Periksa susunan pengurus"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Kelas Saya → Siswa Inti → tetapkan, ganti, atau cabut jabatan. Ketua, Wakil Ketua, Sekretaris 1, dan Sekretaris 2 masing-masing maksimal satu pemegang.

#### E09-F05 · Lihat anggota

**Peran dan cakupan** — Wali Kelas, Siswa Inti, dan Siswa di kelas terkait

```mermaid
flowchart TD
    N0["Buka Kelas Saya"]
    N1{"Pilih cara pencarian"}
    N0 --> N1
    N1 -->|"Wali"| B0["Cari anggota melalui NISN"]
    N1 -->|"Siswa atau pengurus"| B1["Cari teman sekelas melalui nama"]
```

Kelas Saya → daftar anggota dan pengurus. Wali dapat mencari melalui NISN. Siswa mencari teman sekelas melalui nama.

### E10 · Migrasi tahun ajaran

#### E10-F01 · Next Semester / Naik Kelas

**Peran dan cakupan** — Waka Kurikulum

```mermaid
flowchart TD
    N0["Buka pratinjau dampak"]
    N1["Konfirmasi migrasi dan konfirmasi ekstra jika diperlukan"]
    N2{"Periksa semester"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Semester satu"| B0["Pindah ke semester dua"]
    N2 -->|"Semester dua"| B1["Buka tahun baru, naikkan kelas, lepas penugasan lama dan nonaktifkan lulusan"]
```

Migrasi Tahun Ajaran → pratinjau dampak → konfirmasi. Dari semester 1, pindah ke semester 2. Dari semester 2, buka tahun baru, naikkan kelas, lepas penugasan lama, dan nonaktifkan lulusan. PRD meminta konfirmasi ekstra jika eksekusi terakhir kurang dari 30 hari.

#### E10-F02 · Nonaktifkan akun tanpa kelas

**Peran dan cakupan** — Sistem

```mermaid
flowchart TD
    N0["Pantau siswa tanpa kelas"]
    N1["Genap 30 hari berturut-turut"]
    N2["Nonaktifkan akun"]
    N3["Admin memeriksa status akun"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Proses otomatis setelah siswa tanpa kelas selama 30 hari berturut-turut. Admin memeriksa status melalui Manajemen Akun (E02-F04).

#### E10-F03 · Arsipkan akun lulusan

**Peran dan cakupan** — Sistem

```mermaid
flowchart TD
    N0["Pantau lulusan nonaktif"]
    N1["Genap 30 hari"]
    N2["Arsipkan otomatis sesuai PRD"]
    N0 --> N1
    N1 --> N2
```

Setelah lulusan nonaktif 30 hari, PRD menetapkan pengarsipan otomatis. Tidak ada langkah pengarsipan manual pada layar migrasi.

#### E10-F04 · Riwayat migrasi

**Peran dan cakupan** — Admin dan Waka Kurikulum

```mermaid
flowchart TD
    N0["Buka riwayat dari menu sesuai peran"]
    N1["Pilih migrasi"]
    N2["Periksa hasil transisi periode"]
    N0 --> N1
    N1 --> N2
```

Admin membuka Riwayat Migrasi dalam mode baca. Waka juga melihat riwayat dari Migrasi Tahun Ajaran.

#### E10-F05 · Koreksi pascamigrasi

**Peran dan cakupan** — Admin

```mermaid
flowchart TD
    N0["Identifikasi kasus tidak naik, tidak lulus atau pindah"]
    N1["Koreksi data siswa atau kelas"]
    N2["Sesuaikan status akun bila perlu"]
    N3["Periksa data periode baru"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Gunakan Data Master Siswa/Kelas (E03-F01/E03-F03) dan status akun (E02-F04) untuk kasus seperti tidak naik kelas, tidak lulus, atau pindah.

### E11 · Rekap dan ekspor

#### E11-F01 · Rekap lintas sekolah

**Peran dan cakupan** — Admin dan Waka Kurikulum melihat empat domain. Waka Kesiswaan melihat dua.

```mermaid
flowchart TD
    N0["Buka Rekap Terpadu"]
    N1["Pilih periode"]
    N2{"Periksa role"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Admin atau Waka Kurikulum"| B0["Lihat empat domain"]
    N2 -->|"Waka Kesiswaan"| B1["Lihat absensi siswa dan kegiatan"]
```

Rekap Terpadu → pilih periode dan domain. Waka Kesiswaan melihat absensi siswa dan kegiatan sekolah. Kehadiran guru dan jurnal tersedia untuk dua role lainnya.

#### E11-F02 · Ekspor dan riwayat

**Peran dan cakupan** — Admin dan kedua Waka sesuai domain. Guru dan Wali melihat serta mengunduh pekerjaan ekspor miliknya.

```mermaid
flowchart TD
    N0["Ajukan ekspor sesuai cakupan dan perangkat"]
    N1["Buka riwayat pekerjaan sendiri"]
    N2{"Periksa status"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Masih diproses"| B2["Tunggu status diperbarui otomatis"]
    B2 --> N2
    N2 -->|"Selesai"| B0["Unduh berkas"]
    N2 -->|"Gagal"| B1["Periksa pemberitahuan hasil"]
```

Layar rekap → ekspor → riwayat/unduh. Status ekspor yang masih diproses diperbarui otomatis selama riwayat terbuka. Ekspor sekolah khusus desktop. Hasil ekspor pribadi Guru atau kelas Wali dapat diakses di ponsel dan desktop.

#### E11-F03 · Rekap milik saya

**Peran dan cakupan** — Guru Mapel

```mermaid
flowchart TD
    N0["Buka Rekap"]
    N1["Pilih periode mengajar"]
    N2["Periksa data guru sendiri"]
    N3["Ekspor hasil"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Rekap (`/rekap`) → lihat dan ekspor data sesuai lingkup mengajarnya.

#### E11-F04 · Rekap kelas saya

**Peran dan cakupan** — Wali Kelas

```mermaid
flowchart TD
    N0["Buka Rekap Kelas"]
    N1["Pilih periode"]
    N2["Lihat absensi pelajaran dan kegiatan kelas"]
    N3["Ekspor hasil"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Rekap Kelas (`/rekap-kelas`) → lihat dan ekspor absensi pelajaran dan kegiatan untuk kelasnya.

### E12 · Notifikasi

#### E12-F01 · Pusat Notifikasi

**Peran dan cakupan** — Semua role

```mermaid
flowchart TD
    N0["Buka lonceng"]
    N1["Pilih notifikasi milik akun"]
    N2["Tandai dibaca"]
    N3["Periksa status baca"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Lonceng → daftar notifikasi → tandai dibaca. Status baca milik pengguna yang sedang masuk.

#### E12-F02 · Pengingat jurnal

**Peran dan cakupan** — Guru penanggung jawab, termasuk pengganti aktif

```mermaid
flowchart TD
    N0["Jurnal pelajaran masih kosong"]
    N1["Guru penanggung jawab menerima pengingat"]
    N2["Periksa jadwal dan jurnal terkait"]
    N0 --> N1
    N1 --> N2
```

Pusat Notifikasi → pengingat jurnal pelajaran yang belum diisi (E07-F05).

#### E12-F03 · Peringatan Alpha

**Peran dan cakupan** — Wali Kelas

```mermaid
flowchart TD
    N0["Ambang Alpha tercapai"]
    N1["Wali menerima peringatan"]
    N2["Periksa siswa dan tahun ajaran"]
    N0 --> N1
    N1 --> N2
```

Pusat Notifikasi → peringatan siswa kelasnya pada ambang 3, 5, atau 9 hari (E05-F10).

#### E12-F04 · Kegiatan dan pembatalan

**Peran dan cakupan** — Wali, Siswa Inti, dan Siswa kelas terdampak

```mermaid
flowchart TD
    N0["Agenda kelas dikonversi atau dibatalkan"]
    N1["Buka pemberitahuan kelas terdampak"]
    N2["Periksa perubahan jadwal"]
    N0 --> N1
    N1 --> N2
```

Pusat Notifikasi → pemberitahuan jadwal dikonversi menjadi kegiatan atau kegiatan dibatalkan.

#### E12-F05 · Keanggotaan dan jabatan

**Peran dan cakupan** — Siswa atau Siswa Inti yang terdampak

```mermaid
flowchart TD
    N0["Siswa diundang atau jabatan berubah"]
    N1["Buka notifikasi akun terdampak"]
    N2["Periksa kelas atau jabatan"]
    N0 --> N1
    N1 --> N2
```

Pusat Notifikasi → undangan kelas, penetapan, atau pencabutan Siswa Inti (E09-F03/E09-F04).

#### E12-F06 · Hasil ekspor

**Peran dan cakupan** — Admin, kedua Waka, Guru, atau Wali yang meminta ekspor

```mermaid
flowchart TD
    N0["Pekerjaan ekspor selesai diproses"]
    N1{"Peminta membuka notifikasi"}
    N0 --> N1
    N1 -->|"Berhasil"| B0["Buka hasil sesuai perangkat"]
    N1 -->|"Gagal"| B1["Periksa status pekerjaan"]
```

Pusat Notifikasi → ekspor selesai atau gagal. Lingkup perangkat mengikuti jenis pekerjaan ekspor (E11-F02).

#### E12-F07 · Hasil izin/sakit

**Peran dan cakupan** — Siswa atau Siswa Inti pemilik pengajuan

```mermaid
flowchart TD
    N0["Wali memutuskan pengajuan"]
    N1["Siswa membuka notifikasi pribadi"]
    N2["Periksa keputusan untuk pengajuannya"]
    N0 --> N1
    N1 --> N2
```

Pusat Notifikasi → keputusan disetujui atau ditolak oleh Wali Kelas (E05-F07).

### E13 · Log aktivitas

#### E13-F01 · Catat aktivitas

**Peran dan cakupan** — Sistem

```mermaid
flowchart TD
    N0["Pengguna melakukan tindakan pada fitur sumber"]
    N1["Sistem mencatat aktivitas"]
    N2["Entri menjadi acuan penelusuran Admin"]
    N0 --> N1
    N1 --> N2
```

PRD menetapkan pencatatan otomatis dari tindakan pada fitur sumber. Tidak ada formulir untuk membuat entri log.

#### E13-F02 · Lihat dan filter

**Peran dan cakupan** — Admin, web/desktop

```mermaid
flowchart TD
    N0["Buka Log Aktivitas di desktop"]
    N1["Filter pelaku, jenis atau tanggal"]
    N2["Pilih entri"]
    N3["Periksa detail dari API atau data contoh sesi demo"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Log Aktivitas → filter pelaku, jenis, atau tanggal → detail. Sesi biasa mengambil riwayat API, sesi demo memakai data contoh.

### E14 · Dashboard

#### E14-F01 · Dashboard siswa

**Peran dan cakupan** — Siswa, diwarisi Siswa Inti

```mermaid
flowchart TD
    N0["Masuk sebagai siswa"]
    N1["Buka dashboard"]
    N2["Periksa jadwal, kegiatan dan kehadiran pribadi"]
    N0 --> N1
    N1 --> N2
```

Dashboard → jadwal, kegiatan, ringkasan kehadiran pribadi, dan pintasan siswa.

#### E14-F02 · Dashboard pengurus

**Peran dan cakupan** — Siswa Inti

```mermaid
flowchart TD
    N0["Masuk dengan role Siswa Inti"]
    N1["Buka dashboard siswa"]
    N2["Pilih pintasan pengurus"]
    N3["Buka Unggah Surat kelas"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Dashboard → informasi siswa dan pintasan pengurus, termasuk unggah surat untuk kelasnya.

#### E14-F03 · Dashboard wali

**Peran dan cakupan** — Wali Kelas

```mermaid
flowchart TD
    N0["Masuk sebagai wali"]
    N1["Buka kelas perwalian"]
    N2["Periksa jadwal dan kegiatan"]
    N3["Buka pintasan kelas"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Dashboard → kelas perwalian, jadwal/kegiatan dan pintasan kelas. ⚠ Kartu progres kegiatan yang dirinci di E08 ditemukan pada tampilan demo.

#### E14-F04 · Dashboard guru

**Peran dan cakupan** — Guru Mapel

```mermaid
flowchart TD
    N0["Masuk sebagai guru"]
    N1["Buka dashboard"]
    N2["Pilih jadwal mengajar"]
    N3["Buka pelajaran yang menjadi tanggung jawabnya"]
    N0 --> N1
    N1 --> N2
    N2 --> N3
```

Dashboard → jadwal mengajar dan pintasan guru. Cakupan mengikuti tanggung jawab mengajar.

#### E14-F05 · Dashboard staf

**Peran dan cakupan** — Admin dan Waka Kurikulum mendapat tiga kartu. Waka Kesiswaan mendapat dua.

```mermaid
flowchart TD
    N0["Buka dashboard staf di desktop"]
    N1{"Periksa role"}
    N0 --> N1
    N1 -->|"Admin atau Waka Kurikulum"| B0["Tampilkan tiga kartu"]
    N1 -->|"Waka Kesiswaan"| B1["Tampilkan kartu Alpha dan kegiatan"]
```

Dashboard desktop. Waka Kesiswaan hanya mendapat kartu Alpha dan kegiatan menurut PRD.

#### E14-F06 · Dashboard gabungan

**Peran dan cakupan** — Akun dengan beberapa role

```mermaid
flowchart TD
    N0["Masuk dengan role rangkap"]
    N1["Gabungkan kewenangan aktif"]
    N2{"Periksa perangkat"}
    N0 --> N1
    N1 --> N2
    N2 -->|"Desktop"| B0["Tampilkan bagian staf dan personal"]
    N2 -->|"Ponsel"| B1["Tampilkan bagian yang mendukung ponsel sesuai rancangan"]
```

Dashboard menggabungkan akses berdasarkan role aktif. PRD menampilkan bagian staf dan personal di desktop, serta hanya bagian role yang mendukung ponsel pada perangkat seluler.

## Pertanyaan Terbuka

Tidak ada. Pertanyaan E08-F05 terjawab: tab Rekap Absensi pada Kegiatan Sekolah mengunduh laporan Excel per peserta.
