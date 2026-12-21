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
   1. Jika lupa sebelum masuk, pilih Lupa Password. Jika sudah masuk, pilih Ganti Password. ⚠ Penjaga rute ganti password berbeda pada build development dan produksi.
4. **Pemilik akun · Verifikasi OTP → Password Baru** (E01-F06).
   1. Masukkan OTP delapan karakter dalam lima menit. Jika kedaluwarsa, gunakan kirim ulang setelah jeda 60 detik. Batasnya lima percobaan dan lima pengiriman ulang per jam.
5. **Pengguna · Dashboard** (E01-F08, E02-F07).
   1. Sesi dan role menentukan layar yang dapat dibuka. Untuk persiapan sekolah, lanjutkan dengan akun Admin aktif.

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
   1. Unduh templat, unggah pola mingguan, periksa validasi, lalu impor. Perbaiki isian jika validasi gagal. ⚠ Rute juga menerima Waka Kurikulum meski PRD menetapkan aksi ini khusus Admin.
3. **Admin / Waka Kurikulum · Pola Mingguan / Daftar Jadwal** (E04-F08, E04-F04, E04-F05).
   1. Untuk perubahan berulang, ubah pola mulai hari ini ke depan. Untuk satu tanggal, ubah jadwal harian. Penghapusan satuan atau massal khusus Admin dan harus memperhatikan catatan operasional.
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
   1. Gunakan bagian sesuai role tanpa berganti akun. Bagian staf khusus desktop. ⚠ TIDAK JELAS apakah pintasan staf tersembunyi pada sesi biasa di ponsel.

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
    N5["Wali Kelas · Absensi Kelas / Notifikasi"]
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
6. **Wali Kelas · Absensi Kelas / Notifikasi** (E05-F10, E12-F03).
   1. Pantau peringatan pada 3, 5, dan 9 hari Alpha. Setiap ambang hanya memicu satu kali per siswa per tahun ajaran.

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
    N1["Wali Kelas · Absensi Kegiatan ❌"]
    N2["Sistem · tanpa layar → status peserta ⚠"]
    N3["Staf / Wali · Riwayat Absensi Kegiatan ❌"]
    N4["Staf / Wali · Rekap Terpadu / Rekap Kelas ⚠"]
    N0 --> N1
    N1 -->|Alur yang dirancang| N3
    N2 -->|Status izin atau sakit| N3
    N3 --> N4
```

1. **Wali / staf · Dashboard kelas / Kegiatan Sekolah** (E08-F01).
   1. Buka agenda kelas peserta. Kegiatan tidak memakai konfirmasi guru, jurnal pelajaran, atau hitungan Alpha harian. ⚠ Progres pada dashboard demo memakai penyebut tetap 30.
2. **Wali Kelas · Absensi Kegiatan ❌** (E08-F02).
   1. Untuk setiap kegiatan dan kelas, Wali seharusnya membuka ceklis peserta dan menyimpan perubahan. Tab FE masih berisi pesan integrasi.
3. **Sistem · tanpa layar → status peserta ⚠** (E08-F03).
   1. Keputusan izin/sakit dari langkah sebelumnya menjadi dasar sinkronisasi. Hasil per siswa belum dapat diperiksa pada tab kegiatan.
4. **Staf / Wali · Riwayat Absensi Kegiatan ❌** (E08-F04).
   1. Admin dan Waka Kurikulum seharusnya dapat mengoreksi atau mengisi baris kosong. Waka Kesiswaan membaca dan memfilter, Wali membaca kelasnya. Tabel riwayat belum tersedia pada tab.
5. **Staf / Wali · Rekap Terpadu / Rekap Kelas ⚠** (E08-F05).
   1. Kategori kegiatan tersedia di laporan. ⚠ TIDAK JELAS apakah laporan ini memenuhi seluruh kebutuhan ekspor kegiatan.

## 10. Merekap, mengunduh, dan menelusuri hasil

```mermaid
flowchart TD
    N0["Admin / kedua Waka · Rekap Terpadu"]
    N1["Guru / Wali · Rekap / Rekap Kelas"]
    N2["Peminta ekspor · Riwayat Ekspor → Pusat Notifikasi"]
    N3["Sistem · tanpa layar → Admin · Log Aktivitas ❌"]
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
   1. Ajukan ekspor dan periksa hasil selesai atau gagal. Jika selesai, unduh sesuai cakupan perangkat. Semua role dapat menandai pesan pribadinya sebagai dibaca.
4. **Sistem · tanpa layar → Admin · Log Aktivitas ❌** (E13-F01, E13-F02).
   1. Sistem dirancang mencatat tindakan secara otomatis. Menu Admin menuju rute yang belum terdaftar dan komponen log masih memakai data contoh. Penelusuran transaksi nyata terhenti di sini.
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

## Pertanyaan Terbuka

1. **⚠ TIDAK JELAS · E01-F08, E02-F07, E14-F06.** Pada sesi biasa dengan role Guru dan Waka, apakah pintasan staf tersembunyi dan aksesnya dibatasi di ponsel?
2. **⚠ TIDAK JELAS · E04-F01, E04-F02.** Setelah membuka URL impor secara langsung, apakah Waka Kurikulum juga dapat mengunduh templat atau menjalankan impor?
3. **⚠ TIDAK JELAS · E08-F05.** Apakah Rekap Terpadu dan Rekap Kelas menyediakan seluruh ekspor Epic 8 selama tab absensi kegiatan belum terintegrasi?
