# Apa saja yang berubah?

Dibuat 27 Desember 2026. Kode sudah di-push ke GitHub, branch `enjellina`.

## Cara membaca

| Tanda | Artinya |
|---|---|
| 🟢 | **Sudah bisa dipakai.** Buka aplikasi, langsung terlihat |
| 🟡 | **Belum terlihat.** Layarnya sudah jadi, tetapi menunggu backend |
| 🆕 | Gambar baru di Figma |
| ✏️ | Gambar lama di Figma yang diubah |

Tanda → artinya "lalu klik".

**Isi file ini:**

- **Bagian 1:** yang berubah di aplikasi, dibagi per role
- **Bagian 2:** cara melihat yang bertanda 🟡
- **Bagian 3:** yang berubah di Figma, dibagi per epic dan role

---

# Bagian 1. Yang berubah di aplikasi

## Ringkasan

| Role | Menu | Yang berubah | Tanda |
|---|---|---|---|
| Semua role | Keluar | Ada peringatan kalau server mati | 🟢 |
| Semua role | Semua menu | Halaman yang gagal terbuka dimuat ulang sendiri satu kali | 🟢 |
| Semua role | Beranda | Tulisan tahun ajaran diambil dari data yang sedang aktif | 🟢 |
| Admin | Data Master → Tahun Ajaran | Semester 1 tidak bisa diganti ke Semester 2 di sini | 🟢 |
| Admin, Waka Kurikulum, Waka Kesiswaan | Kegiatan Sekolah | Kolom Sumber dan Absensi sesuai data asli | 🟢 |
| Admin, Waka Kurikulum, Waka Kesiswaan | Kegiatan Sekolah | Siswa yang terlewat dikumpulkan di "Belum tercatat" | 🟢 |
| Guru Mapel, Wali Kelas | Form ceklis absensi | "Pilih Semua Hadir" lebih hati-hati | 🟢 |
| Wali Kelas | Kelas | Tulisan di kotak "Cabut posisi" diperbaiki | 🟢 |
| Siswa Inti | Ajukan Dispensasi | Menu baru | 🟢 |
| Siswa Inti | Unggah Surat | Sekarang khusus surat pulang | 🟢 |
| Siswa Inti | Beranda | Dua tombol pintasan terpisah | 🟢 |
| Siswa | Surat Diunggah | Menu baru | 🟢 |
| Waka Kurikulum | Migrasi Tahun Ajaran | Migrasi mengirim data yang diminta server baru; layarnya sama | 🟢 |
| Siswa Inti, Wali Kelas, Siswa, Guru Mapel, Admin, Waka | Dispensasi | Ajukan, setujui atau tolak, lihat riwayat | 🟡 |
| Siswa, Siswa Inti | Izin & Sakit | Izin per jam, sakit sampai 3 hari | 🟡 |
| Siswa Inti | Unggah Surat | Kotak isian Jam pulang | 🟡 |
| Admin | Data Master → Tahun Ajaran | Awal Semester 2, dan alasan kembali ke Semester 1 | 🟡 |
| Waka Kurikulum | Migrasi Tahun Ajaran | Tiga tanggal untuk tahun ajaran baru | 🟡 |
| Admin, Waka Kurikulum | Jadwal → Daftar Jadwal | Mencatat absensi yang lewat 7 hari | 🟡 |

---

## 👥 Semua role

### 🟢 Keluar saat server mati

1. Klik foto atau nama di kanan atas.
2. Klik **Keluar**, lalu setujui.
3. Kalau server sedang mati, halaman Login menampilkan peringatan kuning.

**Dulu:** tidak ada peringatan. **Sekarang:** kamu diberi tahu bahwa sesi di server mungkin masih aktif.

### 🟢 Halaman yang gagal terbuka

1. Klik menu apa saja.
2. Kalau halamannya gagal diambil, aplikasi memuat ulang sendiri satu kali.

**Dulu:** beberapa halaman langsung menampilkan galat. **Sekarang:** dicoba lagi otomatis.

### 🟢 Tahun ajaran di Beranda

1. Buka **Beranda** di laptop.
2. Lihat tulisan "TA ... · Semester ..." di bagian atas.

**Sekarang:** tulisannya mengikuti tahun ajaran yang sedang aktif, untuk semua role.

---

## 👤 Admin

### 🟢 Semester 1 tidak bisa diganti ke Semester 2

1. Klik **Data Master** → **Tahun Ajaran**.
2. Klik **Ubah** pada tahun ajaran yang masih Semester 1.
3. Buka pilihan **Semester**. Semester 2 tidak ada.

**Kenapa?** Pindah ke Semester 2 hanya boleh lewat menu Migrasi Tahun Ajaran, oleh Waka Kurikulum.

### 🟢 Kolom Sumber dan Absensi

1. Klik **Kegiatan Sekolah**.
2. Lihat tab **Daftar Kegiatan**.
3. **Sumber** berisi "Kegiatan khusus" atau "Konversi jadwal".
4. **Absensi** berisi "Belum ada", "Terisi sebagian", atau "Sudah terisi".

*Waka Kurikulum dan Waka Kesiswaan juga melihat ini.*

### 🟢 Siswa yang belum tercatat

1. Klik **Kegiatan Sekolah** → tab **Absensi Kegiatan**.
2. Pilih kegiatan yang sudah lewat, lalu klik **Lihat peserta**.
3. Geser ke bawah. Siswa yang terlewat ada di bagian **Belum tercatat**.

*Waka Kurikulum dan Waka Kesiswaan juga melihat ini. Waka Kesiswaan hanya bisa melihat. Backend belum mengirim siswa yang terlewat untuk kegiatan lama, jadi bagian ini baru muncul kalau datanya ada.*

### 🟡 Awal Semester 2

1. Klik **Data Master** → **Tahun Ajaran** → **Ubah**.
2. Isi kotak baru **Awal Semester 2**.
3. Klik **Simpan**.

### 🟡 Alasan kembali ke Semester 1

1. Klik **Data Master** → **Tahun Ajaran** → **Ubah** pada tahun ajaran Semester 2.
2. Ganti ke **Semester 1**.
3. Kotak **Alasan** muncul dan wajib diisi.

### 🟡 Catat absensi yang lewat 7 hari

1. Klik **Jadwal** → **Daftar Jadwal**.
2. Pilih tanggal yang sudah lewat lebih dari 7 hari.
3. Klik tombol bergambar papan ceklis di baris pelajaran.
4. Tulis **Alasan**.
5. Pilih status semua siswa, lalu klik **Simpan Absensi**.

*Waka Kurikulum juga bisa.*

### 🟡 Riwayat Dispensasi

1. Klik **Absensi Siswa** → tab **Dispensasi**.
2. Saring dengan kelas, tanggal, atau status.

*Waka Kurikulum dan Waka Kesiswaan juga bisa. Guru Mapel dan Wali Kelas membukanya dari menu **Absensi Kelas**.*

---

## 👤 Waka Kurikulum

### 🟢 Migrasi Tahun Ajaran

Layarnya sama seperti dulu. Yang berubah hanya data yang dikirim, supaya tidak ditolak server baru.

### 🟡 Tiga tanggal saat naik kelas

1. Klik **Migrasi Tahun Ajaran**.
2. Klik tombol **Jalankan Kenaikan Kelas**.
3. Isi **Tanggal mulai**, **Awal Semester 2**, dan **Tanggal selesai**.
4. Tombol **Jalankan** baru bisa diklik setelah semua isian wajib benar.

**Yang sama dengan Admin:** Kegiatan Sekolah 🟢, catat absensi lewat 7 hari 🟡, Riwayat Dispensasi 🟡.

---

## 👤 Waka Kesiswaan

Tidak ada menu yang hanya berubah untuk role ini.

**Yang sama dengan Admin:** Kegiatan Sekolah (lihat saja) 🟢, Riwayat Dispensasi 🟡.

---

## 👤 Guru Mapel

### 🟢 Tombol "Pilih Semua Hadir"

1. Klik **Jadwal Mengajar**.
2. Klik **Absen Sekarang** pada jadwal yang kehadiranmu sudah dikonfirmasi.
3. Klik **Pilih Semua Hadir**.
4. Siswa yang izinnya belum ditinjau tetap kosong. Pilih statusnya sendiri.
5. Klik **Simpan Absensi**.

**Dulu:** semua siswa yang kosong langsung menjadi Hadir. **Sekarang:** siswa yang izinnya belum diputuskan dilewati.

🟡 Nanti siswa yang dispensasinya belum diputuskan atau punya surat pulang juga dilewati.

---

## 👤 Wali Kelas

### 🟢 Tombol "Pilih Semua Hadir"

Sama seperti Guru Mapel, saat kamu mengisi ceklis pengganti.

### 🟢 Tulisan di kotak "Cabut posisi"

1. Klik **Kelas** → tab **Siswa Inti**.
2. Klik **Cabut Posisi** pada satu pengurus.
3. Baca kotak yang muncul, lalu klik **Batal**.

**Dulu:** "generate QR & unggah surat". **Sekarang:** "generate QR, unggah surat pulang, dan ajukan dispensasi".

### 🟡 Setujui atau tolak dispensasi

1. Klik **Tinjau Izin** → tab **Dispensasi**.
2. Klik **Tinjau** pada satu siswa.
3. Klik **Setujui** atau **Tolak**.
4. Klik **Ya** untuk memastikan.

---

## 👤 Siswa Inti

### 🟢 Menu baru: Ajukan Dispensasi

1. Klik **Ajukan Dispensasi** di menu samping.
2. Pilih siswa.
3. Lampirkan surat, lalu kirim.

**Dulu:** jadi satu dengan Unggah Surat. **Sekarang:** punya menu sendiri.

### 🟢 Unggah Surat khusus surat pulang

1. Klik **Unggah Surat**.
2. Judulnya sekarang **Unggah Surat Pulang**.
3. Pilih siswa, lampirkan surat, lalu klik **Unggah**.

### 🟢 Dua pintasan di Beranda

1. Klik **Beranda**.
2. Ada dua tombol: **Unggah Surat Pulang** dan **Ajukan Dispensasi**.

### 🟡 Dispensasi lengkap

1. Klik **Ajukan Dispensasi**.
2. Pilih satu siswa atau lebih.
3. Pilih tanggal mulai dan selesai.
4. Pilih **Sehari penuh** atau **Jam tertentu**.
5. Tulis keperluan, lampirkan surat tugas, lalu klik **Ajukan**.
6. Tunggu Wali Kelas menyetujui.

### 🟡 Jam pulang

1. Klik **Unggah Surat**.
2. Isi kotak baru **Jam pulang**. Wajib diisi.

**Izin per jam dan sakit 3 hari** 🟡 juga ada. Langkahnya sama dengan Siswa, di bawah.

---

## 👤 Siswa

### 🟢 Menu baru: Surat Diunggah

1. Klik **Surat Diunggah** di menu samping.
2. Lihat surat atas namamu sendiri. Surat teman tidak terlihat.

### 🟡 Izin pada jam tertentu

1. Klik **Izin & Sakit** → **Izin Tidak Masuk**.
2. Pilih tanggal. Boleh diajukan dari hari sebelumnya.
3. Pilih **Jam tertentu**, lalu pilih jam mulai dan selesai.
4. Isi keterangan, lampirkan bukti, lalu klik **Ajukan**.

### 🟡 Sakit sampai 3 hari

1. Klik **Izin & Sakit** → **Izin Sakit**.
2. Tanggal mulai selalu hari ini.
3. Pilih tanggal selesai, paling lama 3 hari.
4. Isi keterangan, lampirkan bukti, lalu klik **Ajukan**.

### 🟡 Dispensasi Saya

1. Klik **Izin & Sakit** → **Status Pengajuan** → **Dispensasi Saya**.
2. Lihat dispensasimu: menunggu, disetujui, atau ditolak.

---

# Bagian 2. Cara melihat yang bertanda 🟡

1. Buka file `.env` di folder proyek.
2. Tambahkan baris ini: `VITE_PRD_REVISI=true`
3. Matikan `npm run dev`, lalu nyalakan lagi.
4. Layarnya sekarang muncul.
5. Setelah selesai melihat, ganti menjadi `false`.

⚠️ **Hanya untuk dilihat. Jangan klik Simpan atau Ajukan.** Backend belum mengerti isian baru ini. Dispensasi akan gagal, dan izin per jam bisa tersimpan tanpa jamnya.

**Belum dibuat:** tombol "Absen Sekarang (Guru Tidak Hadir)" untuk Wali Kelas. Masih menunggu backend.

---

# Bagian 3. Yang berubah di Figma

Buka Figma **TA XII** → page **website**.

**Cara mencari gambarnya:**

1. Tekan **Ctrl + F** di Figma.
2. Ketik kodenya saja, misalnya `E5-241`.
3. Klik hasilnya.

Jumlahnya **228 frame**: 39 🆕 baru dan 189 ✏️ diubah. Epic 2, 6, 7, dan 11 tidak berubah.

## Ringkasan

| Epic | Role | 🆕 Baru | ✏️ Diubah |
|---|---|---|---|
| 01 Masuk dan Akun | Semua role | 2 | 23 |
| 03 Data Master | Admin | 1 | 7 |
| 04 Jadwal | Admin | 1 | 3 |
| 04 Jadwal | Waka Kurikulum | 1 | - |
| 05 Absensi Siswa | Admin | 4 | 3 |
| 05 Absensi Siswa | Waka Kesiswaan | 1 | 3 |
| 05 Absensi Siswa | Guru Mata Pelajaran | 2 | 10 |
| 05 Absensi Siswa | Siswa Inti | 8 | 23 |
| 05 Absensi Siswa | Siswa | 4 | 14 |
| 05 Absensi Siswa | Waka Kurikulum | 3 | 3 |
| 05 Absensi Siswa | Wali Kelas | 8 | 18 |
| 08 Kegiatan Sekolah | Admin | 1 | 15 |
| 08 Kegiatan Sekolah | Waka Kesiswaan | 1 | 6 |
| 08 Kegiatan Sekolah | Waka Kurikulum | 1 | 15 |
| 08 Kegiatan Sekolah | Wali Kelas | - | 11 |
| 09 Wali Kelas dan Anggota Kelas | Wali Kelas | - | 2 |
| 10 Migrasi Tahun Ajaran | Waka Kurikulum | 1 | 11 |
| 12 Notifikasi | Admin | - | 1 |
| 12 Notifikasi | Siswa Inti | - | 3 |
| 12 Notifikasi | Siswa | - | 3 |
| 13 Log Aktivitas | Admin | - | 1 |
| 14 Beranda (Dashboard) | Siswa Inti | - | 8 |
| 14 Beranda (Dashboard) | Wali Kelas | - | 4 |
| 14 Beranda (Dashboard) | Wali Kelas + Guru Mapel | - | 2 |
| **Total** | | **39** | **189** |

## Epic 01: Masuk dan Akun

### Epic 01 → Semua role

**✏️ DIUBAH (Lupa Kata Sandi): "6 digit" menjadi "6 karakter"**

- E1-70 · Verifikasi kode otp - default · Desktop
- E1-71 · Verifikasi kode otp - aktif · Desktop
- E1-72 · Verifikasi kode otp - setengah diisi · Desktop
- E1-73 · Verifikasi kode otp - full ke isi · Desktop
- E1-74 · Verifikasi kode otp · Desktop
- E1-75 · Verifikasi kode otp · Desktop
- E1-76 · Verifikasi kode - kode verifikasi tidak valid · Desktop
- E1-77 · Verifikasi kode otp · Desktop
- E1-78 · Verifikasi kode otp · Desktop
- E1-79 · Verifikasi kode otp · Desktop
- E1-80 · Verifikasi kode otp · Desktop
- E1-83 · otp - default (Mobile) · Mobile
- E1-84 · verifikasi kode - kode verifikasi tidak valid (Mobile) · Mobile
- E1-85 · otp - kedaluwarsa (Mobile) · Mobile
- E1-86 · otp - batas percobaan habis (Mobile) · Mobile

**✏️ DIUBAH (Ganti Kata Sandi): "6 digit" menjadi "6 karakter"**

- E1-107 · ganti sandi - tahap 1 · Desktop
- E1-110 · ganti sandi - tahap 2 otp · Desktop
- E1-110b · ganti sandi - tahap 2 kode verifikasi tidak valid · Desktop
- E1-113 · ganti sandi - tahap 1 (Mobile) · Mobile
- E1-115 · ganti sandi - tahap 2 otp (Mobile) · Mobile
- E1-115b · ganti sandi - tahap 2 kode verifikasi tidak valid (Mobile) · Mobile

**✏️ DIUBAH (Logout & Sesi Berakhir): Hanya nama frame: ditandai TIDAK DIPAKAI**

- E1-123 · logout - gagal menghubungi server (TIDAK DIPAKAI, diganti E1-130) · Desktop
- E1-127 · logout - gagal menghubungi server (TIDAK DIPAKAI, diganti E1-131) (Mobile) · Mobile

**🆕 BARU (Logout & Sesi Berakhir): Halaman login dengan peringatan bahwa sesi di server mungkin masih aktif**

- E1-130 · login - peringatan logout, server tidak dapat dihubungi · Desktop
- E1-131 · login - peringatan logout, server tidak dapat dihubungi (Mobile) · Mobile

## Epic 03: Data Master

### Epic 03 → Admin

**✏️ DIUBAH: Ada kotak isian "Awal Semester 2"**

- E3-50 · tambah tahun ajaran - default · Desktop
- E3-51 · tambah tahun ajaran - dropdown terbuka · Desktop
- E3-52 · tambah tahun ajaran - nonaktif · Desktop
- E3-53 · tambah tahun ajaran - error nama & semester wajib · Desktop
- E3-54 · tambah tahun ajaran - error nama sudah terdaftar (409) · Desktop

**✏️ DIUBAH: Ada kotak isian "Awal Semester 2" dan keterangan "Pindah ke Semester 2 hanya lewat Migrasi Tahun Ajaran"**

- E3-55 · ubah tahun ajaran - default · Desktop
- E3-56 · ubah tahun ajaran - error data usang · Desktop

**🆕 BARU: Ada kotak isian "Alasan" wajib saat semester dikembalikan dari 2 ke 1**

- E3-142 · ubah tahun ajaran - kembali ke Semester 1 (alasan wajib) · Desktop

## Epic 04: Jadwal

### Epic 04 → Admin

**✏️ DIUBAH: Semester 1 berakhir 3 Jan 2027 (layer tersembunyi, tampilan tetap)**

- E4-01 · Import Download Template · Desktop
- E4-02 · Import Download Template - gagal mengunduh template · Desktop

**✏️ DIUBAH: Peringatan meminta tanggal awal Semester 2 dan tanggal selesai**

- E4-Err-01 · Import — TA Aktif / End Date Belum Diatur · Desktop

**🆕 BARU: Tombol "Catat absensi" di baris jadwal pelajaran**

- E4-37 · daftar jadwal - catat absensi lewat 7 hari - admin · Desktop

### Epic 04 → Waka Kurikulum

**🆕 BARU: Tombol "Catat absensi" di baris jadwal pelajaran**

- E4-38 · daftar jadwal - catat absensi lewat 7 hari - waka kurikulum · Desktop

## Epic 05: Absensi Siswa

### Epic 05 → Admin

**✏️ DIUBAH: Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus**

- E5-13 · Surat yang Diunggah — Admin — default · Desktop
- E5-14 · Surat yang Diunggah — Admin — preview · Desktop
- E5-15 · Surat yang Diunggah — Admin — empty · Desktop

**🆕 BARU: Halaman baru, hanya untuk dilihat: status, tanggal, lama, pengaju, surat tugas**

- E5-236 · Riwayat Dispensasi — Admin — default · Desktop
- E5-237 · Riwayat Dispensasi — Admin — empty · Desktop

**🆕 BARU: Peringatan, kolom Alasan wajib, dan ceklis**

- E5-262 · Catat Absensi Lewat 7 Hari — Admin — default · Desktop

**🆕 BARU: Contoh tulisan merah "Alasan wajib diisi"**

- E5-263 · Catat Absensi Lewat 7 Hari — Admin — alasan wajib diisi · Desktop

### Epic 05 → Waka Kesiswaan

**✏️ DIUBAH: Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus**

- E5-24 · Surat yang Diunggah — Waka Kesiswaan — default · Desktop
- E5-25 · Surat yang Diunggah — Waka Kesiswaan — preview · Desktop
- E5-26 · Surat yang Diunggah — Waka Kesiswaan — empty · Desktop

**🆕 BARU: Halaman baru, hanya untuk dilihat: status, tanggal, lama, pengaju, surat tugas**

- E5-238 · Riwayat Dispensasi — Waka Kesiswaan — default · Desktop

### Epic 05 → Guru Mata Pelajaran

**✏️ DIUBAH: Penanda "Dispensasi menunggu persetujuan" dan "Ada surat pulang"**

- E5-30 · Form Ceklis Guru (web) — kosong · Desktop
- E5-31 · Form Ceklis Guru (web responsif, mobile) — kosong · Mobile

**✏️ DIUBAH: Contoh status Dispensasi dengan penanda "Otomatis dari dispensasi disetujui"**

- E5-34 · Form Ceklis Guru (web) — terisi · Desktop
- E5-35 · Form Ceklis Guru (web responsif, mobile) — terisi · Mobile

**✏️ DIUBAH: Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus**

- E5-61 · Surat yang Diunggah — Guru — default · Desktop
- E5-62 · Surat yang Diunggah — Guru (web responsif, mobile) — default · Mobile
- E5-63 · Surat yang Diunggah — Guru — preview · Desktop
- E5-64 · Surat yang Diunggah — Guru (web responsif, mobile) — preview · Mobile
- E5-65 · Surat yang Diunggah — Guru — empty · Desktop
- E5-66 · Surat yang Diunggah — Guru (web responsif, mobile) — empty · Mobile

**🆕 BARU: Halaman baru, hanya untuk dilihat: status, tanggal, lama, pengaju, surat tugas**

- E5-239 · Riwayat Dispensasi — Guru — default · Desktop
- E5-240 · Riwayat Dispensasi — Guru (web responsif, mobile) — default · Mobile

### Epic 05 → Siswa Inti

**✏️ DIUBAH: Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus**

- E5-82 · Unggah Surat (Siswa Inti, web) — default · Desktop
- E5-83 · Unggah Surat (Siswa Inti, web responsif, mobile) — default · Mobile
- E5-84 · Unggah Surat (Siswa Inti, web) — galat · Desktop
- E5-85 · Unggah Surat (Siswa Inti, web responsif, mobile) — galat · Mobile
- E5-86 · Unggah Surat (Siswa Inti, web) — kelas · Desktop
- E5-87 · Unggah Surat (Siswa Inti, web responsif, mobile) — kelas · Mobile
- E5-88 · Unggah Surat (Siswa Inti, web) — sukses · Desktop
- E5-89 · Unggah Surat (Siswa Inti, web responsif, mobile) — sukses · Mobile

**✏️ DIUBAH: Tanggal pengajuan dan pilihan sehari penuh/jam tertentu**

- E5-90 · Ajukan Izin/Sakit (Siswa Inti, web) — default · Desktop
- E5-91 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — default · Mobile
- E5-92 · Ajukan Izin/Sakit (Siswa Inti, web) — terisi · Desktop
- E5-93 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — terisi · Mobile
- E5-94 · Ajukan Izin/Sakit (Siswa Inti, web) — galat · Desktop
- E5-95 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — galat · Mobile
- E5-96 · Ajukan Izin/Sakit (Siswa Inti, web) — bukti · Desktop
- E5-97 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — bukti · Mobile
- E5-98 · Ajukan Izin/Sakit (Siswa Inti, web) — telat · Desktop
- E5-99 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — telat · Mobile
- E5-117 · Ajukan Izin/Sakit (Siswa Inti, web) — ajukan ulang · Desktop
- E5-118 · Ajukan Izin/Sakit (Siswa Inti, web) — validasi kosong · Desktop
- E5-121 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — ajukan ulang · Mobile
- E5-122 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — validasi kosong · Mobile

**✏️ DIUBAH: Menu "Ajukan Dispensasi" ditambah**

- E5-114 · Menu laci — Siswa Inti (web responsif, mobile) · Mobile

**🆕 BARU: Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat**

- E5-241 · Ajukan Dispensasi (Siswa Inti, web) — default · Desktop
- E5-242 · Ajukan Dispensasi (Siswa Inti, web) — terisi · Desktop
- E5-243 · Ajukan Dispensasi (Siswa Inti, web) — galat · Desktop
- E5-244 · Ajukan Dispensasi (Siswa Inti, web) — lewat batas · Desktop
- E5-245 · Ajukan Dispensasi (Siswa Inti, web responsif, mobile) — default · Mobile
- E5-246 · Ajukan Dispensasi (Siswa Inti, web responsif, mobile) — terisi · Mobile
- E5-247 · Ajukan Dispensasi (Siswa Inti, web responsif, mobile) — galat · Mobile
- E5-248 · Ajukan Dispensasi (Siswa Inti, web responsif, mobile) — lewat batas · Mobile

### Epic 05 → Siswa

**✏️ DIUBAH: Tanggal pengajuan dan pilihan sehari penuh/jam tertentu**

- E5-129 · Ajukan Izin/Sakit (Siswa, web) — default · Desktop
- E5-130 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — default · Mobile
- E5-131 · Ajukan Izin/Sakit (Siswa, web) — terisi · Desktop
- E5-132 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — terisi · Mobile
- E5-133 · Ajukan Izin/Sakit (Siswa, web) — galat · Desktop
- E5-134 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — galat · Mobile
- E5-135 · Ajukan Izin/Sakit (Siswa, web) — bukti · Desktop
- E5-136 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — bukti · Mobile
- E5-137 · Ajukan Izin/Sakit (Siswa, web) — telat · Desktop
- E5-138 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — telat · Mobile
- E5-156 · Ajukan Izin/Sakit (Siswa, web) — ajukan ulang · Desktop
- E5-157 · Ajukan Izin/Sakit (Siswa, web) — validasi kosong · Desktop
- E5-160 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — ajukan ulang · Mobile
- E5-161 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — validasi kosong · Mobile

**🆕 BARU: Contoh izin 1 hari untuk jam tertentu**

- E5-249 · Ajukan Izin/Sakit (Siswa, web) — jam tertentu · Desktop
- E5-250 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — jam tertentu · Mobile

**🆕 BARU: Halaman status dispensasi milik siswa**

- E5-251 · Dispensasi Saya (Siswa, web) — default · Desktop
- E5-252 · Dispensasi Saya (Siswa, web responsif, mobile) — default · Mobile

### Epic 05 → Waka Kurikulum

**✏️ DIUBAH: Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus**

- E5-171 · Surat yang Diunggah — Waka Kurikulum — default · Desktop
- E5-172 · Surat yang Diunggah — Waka Kurikulum — preview · Desktop
- E5-173 · Surat yang Diunggah — Waka Kurikulum — empty · Desktop

**🆕 BARU: Halaman baru, hanya untuk dilihat: status, tanggal, lama, pengaju, surat tugas**

- E5-253 · Riwayat Dispensasi — Waka Kurikulum — default · Desktop

**🆕 BARU: Peringatan, kolom Alasan wajib, dan ceklis**

- E5-264 · Catat Absensi Lewat 7 Hari — Waka Kurikulum — default · Desktop

**🆕 BARU: Contoh tulisan merah "Alasan wajib diisi"**

- E5-265 · Catat Absensi Lewat 7 Hari — Waka Kurikulum — alasan wajib diisi · Desktop

### Epic 05 → Wali Kelas

**✏️ DIUBAH: Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi**

- E5-198 · Tinjau Pengajuan Izin/Sakit (web) — default · Desktop
- E5-199 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — default · Mobile
- E5-200 · Tinjau Pengajuan Izin/Sakit (web) — setujui · Desktop
- E5-201 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — setujui · Mobile
- E5-202 · Tinjau Pengajuan Izin/Sakit (web) — tolak · Desktop
- E5-203 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — tolak · Mobile
- E5-204 · Tinjau Pengajuan Izin/Sakit (web) — empty · Desktop
- E5-205 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — empty · Mobile
- E5-206 · Tinjau Pengajuan Izin/Sakit (web) — race · Desktop
- E5-207 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — race · Mobile
- E5-208 · Tinjau Pengajuan Izin/Sakit (web) — notfound · Desktop
- E5-209 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — notfound · Mobile

**✏️ DIUBAH: Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus**

- E5-217 · Surat yang Diunggah — Wali Kelas — default · Desktop
- E5-218 · Surat yang Diunggah — Wali Kelas (web responsif, mobile) — default · Mobile
- E5-219 · Surat yang Diunggah — Wali Kelas — preview · Desktop
- E5-220 · Surat yang Diunggah — Wali Kelas (web responsif, mobile) — preview · Mobile
- E5-221 · Surat yang Diunggah — Wali Kelas — empty · Desktop
- E5-222 · Surat yang Diunggah — Wali Kelas (web responsif, mobile) — empty · Mobile

**🆕 BARU: Tab Dispensasi: tinjau, setujui, tolak**

- E5-254 · Tinjau Dispensasi (web) — default · Desktop
- E5-255 · Tinjau Dispensasi (web) — setujui · Desktop
- E5-256 · Tinjau Dispensasi (web) — tolak · Desktop
- E5-257 · Tinjau Dispensasi (web) — empty · Desktop
- E5-258 · Tinjau Dispensasi (web responsif, mobile) — default · Mobile
- E5-259 · Tinjau Dispensasi (web responsif, mobile) — setujui · Mobile
- E5-260 · Tinjau Dispensasi (web responsif, mobile) — tolak · Mobile
- E5-261 · Tinjau Dispensasi (web responsif, mobile) — empty · Mobile

## Epic 08: Kegiatan Sekolah

### Epic 08 → Admin

**✏️ DIUBAH: Contoh baris "Otomatis dari Dispensasi"**

- E8-01 · Absensi Kegiatan Sekolah — Admin — default · Desktop
- E8-02 · Absensi Kegiatan Sekolah — Admin — lihat daftar peserta · Desktop
- E8-03 · Absensi Kegiatan Sekolah — Admin — rentang tanggal tidak valid · Desktop
- E8-07 · Absensi Kegiatan Sekolah — Admin — modal default · Desktop
- E8-09 · Absensi Kegiatan Sekolah — Admin — modal error alasan wajib · Desktop
- E8-12 · Absensi Kegiatan Sekolah — Admin — modal data tidak ditemukan · Desktop
- E8-13 · Absensi Kegiatan Sekolah — Admin — file tersimpan · Desktop
- E8-14 · Absensi Kegiatan Sekolah — Admin — proses asinkron · Desktop
- E8-15 · Absensi Kegiatan Sekolah — Admin — tidak ada data · Desktop
- E8-17 · Absensi Kegiatan Sekolah — Admin — modal input absensi (belum diabsen) · Desktop
- E8-19 · Absensi Kegiatan Sekolah — Admin — input absensi sukses · Desktop

**✏️ DIUBAH: Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas"**

- E8-08 · Absensi Kegiatan Sekolah — Admin — modal terisi · Desktop
- E8-10 · Absensi Kegiatan Sekolah — Admin — modal data diubah pihak lain · Desktop
- E8-11 · Absensi Kegiatan Sekolah — Admin — modal loading · Desktop
- E8-18 · Absensi Kegiatan Sekolah — Admin — koreksi sukses · Desktop

**🆕 BARU: Bagian "Belum tercatat" untuk siswa yang terlewat**

- E8-95 · Absensi Kegiatan Sekolah — Admin — daftar peserta kegiatan lama (Belum tercatat) · Desktop

### Epic 08 → Waka Kesiswaan

**✏️ DIUBAH: Contoh baris "Otomatis dari Dispensasi"**

- E8-20 · Absensi Kegiatan Sekolah — Waka Kesiswaan — default · Desktop
- E8-21 · Absensi Kegiatan Sekolah — Waka Kesiswaan — lihat daftar peserta · Desktop
- E8-22 · Absensi Kegiatan Sekolah — Waka Kesiswaan — rentang tanggal tidak valid · Desktop
- E8-26 · Absensi Kegiatan Sekolah — Waka Kesiswaan — file tersimpan · Desktop
- E8-27 · Absensi Kegiatan Sekolah — Waka Kesiswaan — proses asinkron · Desktop
- E8-28 · Absensi Kegiatan Sekolah — Waka Kesiswaan — tidak ada data · Desktop

**🆕 BARU: Bagian "Belum tercatat" untuk siswa yang terlewat**

- E8-96 · Absensi Kegiatan Sekolah — Waka Kesiswaan — daftar peserta kegiatan lama (Belum tercatat) · Desktop

### Epic 08 → Waka Kurikulum

**✏️ DIUBAH: Contoh baris "Otomatis dari Dispensasi"**

- E8-36 · Absensi Kegiatan Sekolah — Waka Kurikulum — default · Desktop
- E8-37 · Absensi Kegiatan Sekolah — Waka Kurikulum — lihat daftar peserta · Desktop
- E8-38 · Absensi Kegiatan Sekolah — Waka Kurikulum — rentang tanggal tidak valid · Desktop
- E8-42 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal default · Desktop
- E8-44 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal error alasan wajib · Desktop
- E8-47 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal data tidak ditemukan · Desktop
- E8-48 · Absensi Kegiatan Sekolah — Waka Kurikulum — file tersimpan · Desktop
- E8-49 · Absensi Kegiatan Sekolah — Waka Kurikulum — proses asinkron · Desktop
- E8-50 · Absensi Kegiatan Sekolah — Waka Kurikulum — tidak ada data · Desktop
- E8-51 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal input absensi (belum diabsen) · Desktop
- E8-53 · Absensi Kegiatan Sekolah — Waka Kurikulum — input absensi sukses · Desktop

**✏️ DIUBAH: Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas"**

- E8-43 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal terisi · Desktop
- E8-45 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal data diubah pihak lain · Desktop
- E8-46 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal loading · Desktop
- E8-52 · Absensi Kegiatan Sekolah — Waka Kurikulum — koreksi sukses · Desktop

**🆕 BARU: Bagian "Belum tercatat" untuk siswa yang terlewat**

- E8-97 · Absensi Kegiatan Sekolah — Waka Kurikulum — daftar peserta kegiatan lama (Belum tercatat) · Desktop

### Epic 08 → Wali Kelas

**✏️ DIUBAH: Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui"**

- E8-59 · Form Absensi Kegiatan — Wali Kelas (web) — kosong · Desktop
- E8-61 · Form Absensi Kegiatan — Wali Kelas (web) —- terisi · Desktop
- E8-62 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — terisi · Mobile
- E8-63 · Form Absensi Kegiatan — Wali Kelas (web) — sync · Desktop
- E8-64 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — sync · Mobile
- E8-66 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — loading · Mobile
- E8-68 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — sukses · Mobile
- E8-91 · Form Absensi Kegiatan — Wali Kelas (web) — data bentrok (409) · Desktop
- E8-92 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — data bentrok (409) · Mobile
- E8-93 · Form Absensi Kegiatan — Wali Kelas (web) — catatan lebih dari 255 karakter · Desktop
- E8-94 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — catatan lebih dari 255 karakter · Mobile

## Epic 09: Wali Kelas dan Anggota Kelas

### Epic 09 → Wali Kelas

**✏️ DIUBAH: Hak akses menjadi "generate QR, unggah surat pulang, dan ajukan dispensasi"**

- E9-57 · Kelas Saya — Wali Kelas — Siswa Inti — Dialog konfirmasi cabut posisi · Desktop
- E9-80 · Kelas Saya — Wali Kelas (mobile) — Siswa Inti — Konfirmasi cabut posisi · Mobile

## Epic 10: Migrasi Tahun Ajaran

### Epic 10 → Waka Kurikulum

**✏️ DIUBAH: Kolom "Awal Semester 2" di status tahun ajaran**

- E10-13 · Migrasi Tahun Ajaran — Waka Kurikulum — Semester 1 aktif — default · Desktop
- E10-14 · Migrasi Tahun Ajaran — Waka Kurikulum — Semester 2 aktif — default · Desktop
- E10-15 · Migrasi Tahun Ajaran — Waka Kurikulum — Semester 1 aktif — belum pernah migrasi · Desktop

**✏️ DIUBAH: Kotak isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru**

- E10-23 · 10.06 Semester 2 — normal · Desktop
- E10-24 · 10.07 Semester 2 — cooldown · Desktop
- E10-25 · 10.08 Semester 2 — digabung dan nama manual · Desktop
- E10-26 · 10.09 Semester 2 — galat nama kelas · Desktop
- E10-27 · 10.10 Semester 2 — nama tahun ajaran manual dan galat · Desktop
- E10-40 · 10.32 Semester 2 — isian lengkap, tombol aktif · Desktop
- E10-41 · 10.33 Semester 2 — cooldown dicentang, tombol aktif · Desktop
- E10-42 · 10.34 Semester 2 — galat cooldown · Desktop

**🆕 BARU: Koneksi putus: arahkan ke Riwayat Migrasi sebelum mencoba lagi**

- E10-52 · 10.39 Koneksi terputus — periksa riwayat sebelum mencoba lagi · Desktop

## Epic 12: Notifikasi

### Epic 12 → Admin

**✏️ DIUBAH: Kartu Dispensasi Disetujui dan Ditolak ditambah (11 menjadi 13 jenis)**

- E12-13 · 12.25 Komponen — Varian kartu 13 jenis · Desktop

### Epic 12 → Siswa Inti

**✏️ DIUBAH: Contoh notifikasi "Dispensasi Ditolak"**

- E12-58 · 12.17 Siswa Inti Web — Lihat Semua · Desktop
- E12-59 · 12.29 Siswa Inti Mobile — Layar penuh notifikasi · Mobile
- E12-66 · 12.73 Siswa Inti Mobile — Semua dibaca · Mobile

### Epic 12 → Siswa

**✏️ DIUBAH: Contoh notifikasi "Dispensasi Disetujui"**

- E12-69 · 12.19 Siswa Web — Lihat Semua · Desktop
- E12-70 · 12.28 Siswa Mobile — Layar penuh notifikasi · Mobile
- E12-77 · 12.71 Siswa Mobile — Semua dibaca · Mobile

## Epic 13: Log Aktivitas

### Epic 13 → Admin

**✏️ DIUBAH: Contoh log "Menyetujui dispensasi"**

- E13-06 · Log Aktivitas — Admin — filter aktif (pengguna, tipe, tanggal) · Desktop

## Epic 14: Beranda (Dashboard)

### Epic 14 → Siswa Inti

**✏️ DIUBAH: Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi"**

- E14-15 · Dashboard — Siswa Inti — Generate QR aktif · Desktop
- E14-16 · Dashboard — Siswa Inti — Generate QR tidak dirender (tanpa jam berjalan) · Desktop
- E14-17 · Dashboard — Siswa Inti — hari libur · Desktop
- E14-18 · Dashboard — Siswa Inti — loading (skeleton per kartu) · Desktop

**✏️ DIUBAH (tampilan HP): Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi"**

- E14-39 · Dashboard (Mobile) — Siswa Inti — Generate QR aktif · Mobile
- E14-40 · Dashboard (Mobile) — Siswa Inti — Generate QR tidak dirender · Mobile
- E14-41 · Dashboard (Mobile) — Siswa Inti — hari libur · Mobile
- E14-42 · Dashboard (Mobile) — Siswa Inti — loading (skeleton per kartu) · Mobile

### Epic 14 → Wali Kelas

**✏️ DIUBAH: Contoh pengajuan dispensasi di "Perlu Ditinjau"**

- E14-28 · Dashboard — Wali Kelas — default · Desktop
- E14-29 · Dashboard — Wali Kelas — hari libur (kegiatan wajib tetap tampil) · Desktop

**✏️ DIUBAH (tampilan HP): Contoh pengajuan dispensasi di "Perlu Ditinjau"**

- E14-43 · Dashboard (Mobile) — Wali Kelas — default · Mobile
- E14-44 · Dashboard (Mobile) — Wali Kelas — hari libur (kegiatan wajib tetap tampil) · Mobile

### Epic 14 → Wali Kelas + Guru Mapel

**✏️ DIUBAH: Contoh pengajuan dispensasi di "Perlu Ditinjau"**

- E14-55 · Multi-role — Wali Kelas + Guru Mapel (desktop, tanpa switcher) · Desktop
- E14-59 · Multi-role (Mobile) — Wali Kelas + Guru Mapel · Mobile
