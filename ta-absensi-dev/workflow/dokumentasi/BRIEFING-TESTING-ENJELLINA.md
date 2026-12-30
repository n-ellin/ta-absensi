# Panduan testing manual E-Absensi: 26 kasus (Enjellina)

Data di panduan ini dicek pada **Minggu, 27 Desember 2026, 13.35 WIB** dari database utama `absensi`. Kalau kamu mengetes di tanggal lain, cocokkan lagi tanggal dan nomor jadwalnya.

Panduan ini tidak menentukan Passed atau Failed. Itu keputusanmu setelah mencoba.

**Isi:** [1. Ringkasan](#1-ringkasan-26-kasus) · [2. Persiapan](#2-persiapan-sekali-untuk-semua) · [3. Supaya bisa dites hari ini](#3-supaya-bisa-dites-hari-ini) · [4. Urutan](#4-urutan-testing-paling-hemat) · [5. Kelompok A](#5-kelompok-a) · [6. Kelompok B](#6-kelompok-b) · [7. Kelompok C](#7-kelompok-c) · [8. Kelompok D](#8-kelompok-d) · [9. Kelompok E](#9-kelompok-e) · [10. Kemungkinan Blocked](#10-kemungkinan-blocked) · [11. Perlu ditanyakan](#11-perlu-ditanyakan)

**Istilah:**

| Istilah | Arti |
|---|---|
| FE | Frontend, tampilan yang kamu buka di browser |
| BE | Backend, program yang mengolah dan menyimpan data |
| Slot | Satu jam pelajaran di jadwal |
| Fallback | Wali kelas mengisi ceklis karena guru tidak hadir |
| H-7 | Tujuh hari sebelum hari ini |
| Ambang | Batas jumlah hari Alpha yang memicu peringatan: 3, 5, dan 9 |
| Trik M1–M7 | Cara menyiapkan keadaan yang sulit, dijelaskan di bagian 3 |

**Singkatan path di bagian Sumber:**

- `FE/` = `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\`
- `BE/` = `D:\TA ABSENSI\TA\e-absensi-backend\`
- `PRD/` = `D:\TA ABSENSI\TA\prd\PRD\PRD EPIC\` (Epic05 = file yang namanya diawali `PRD_Epic05`)

---

## 1. Ringkasan 26 kasus

Kolom "Hari ini?" berlaku untuk 27 Desember 2026.

| ID | Bisa dites? | Hari ini? | Data atau keadaan yang kurang | Kesulitan |
|---|---|---|---|---|
| T05-16 | Perlu data dulu | Ya, trik M2 | Jam harus sebelum 09.00 | Sedang |
| T05-15 | Perlu data dulu | Ya, trik M1 | Guru+Wali belum mengajar kelas lain | Mudah |
| T05-13 | Bisa | Ya, aturannya saja. "Jadwal hari ini" mulai 28 Des | Tabel tidak menampilkan hari Minggu | Mudah |
| T05-02 | Bisa | Ya | Tidak ada | Mudah |
| T11-02 | Bisa | Ya | Tidak ada | Mudah |
| T11-04 | Bisa | Ya | Tidak ada | Mudah |
| C05 | Perlu data dulu | Ya, trik M4 | Notifikasi ekspor hanya untuk data besar | Sedang |
| C03 | Perlu data dulu | Ya, trik M1 | Slot yang digantikan | Sulit |
| T07-01 | Perlu data dulu | Ya, bersama C03 | Slot yang digantikan | Mudah |
| T07-05 | Bisa | Ya | Tidak ada, jadwal 22 Des sudah siap | Mudah |
| T12-01 | Perlu data dulu | Ya, trik M1 | Slot pengganti yang selesai tanpa jurnal | Sedang |
| C04 | Perlu data dulu | Ya, trik M2 | Jam sebelum 09.00 dan kegiatan hari ini | Sulit |
| T08-01 | Bisa | Ya | Tidak ada, pengajuan 25 Des masih menunggu | Mudah |
| T08-02 | Bisa, tab yang diminta tidak ada | Ya | Wali tidak punya tab "Rekap Absensi" kegiatan | Sedang |
| T08-03 | Perlu data dulu | Ya | Kegiatan hari ini | Mudah |
| T08-04 | Perlu data dulu | Ya | Kegiatan hari ini | Sedang |
| R05 | Perlu data dulu | Ya | Kegiatan hari ini | Mudah |
| T05-17 | Perlu data dulu | Ya, trik M2 | Hari tanpa jadwal dan jam sebelum 09.00 | Sedang |
| T05-06 | Perlu data dulu | Ya, trik M3 | Jadwal tepat H-7 | Sedang |
| T05-08 | Bisa | Ya, pakai 16 Des. "Kemarin" persis bisa 28 Des | Tidak ada | Mudah |
| T05-07 | Perlu data dulu | Ya, trik M3 | Hari Alpha tambahan | Sulit |
| T12-05 | Perlu data dulu | Ya, setelah C07 | Hasil C07 | Mudah |
| C07 | Bisa | Ya | Tidak ada. Paling lambat 28 Des | Sedang |
| T12-08 | Perlu data dulu | Ya, trik M7 | Notifikasi yang datanya sudah dihapus | Sedang |
| T12-06 | Perlu data dulu | Ya, trik M4 dan M5 | Ekspor yang gagal | Sulit |
| T11-06 | Perlu data dulu | Ya, trik M4 dan M6 | Ekspor yang kedaluwarsa | Sedang |

Tidak ada kasus yang fiturnya sama sekali belum ada. T08-02 dan T05-06 punya tampilan yang berbeda dari PRD.

---

## 2. Persiapan sekali untuk semua

### 2.1 Backup database dulu

Panduan ini memakai **database utama**. Backup wajib, karena beberapa trik mengubah data.

1. Buka PowerShell.
2. Jalankan perintah ini. Kata sandinya ada di file `.env` milik backend, baris `DB_PASSWORD`. Jangan disalin ke catatan atau screenshot.

```powershell
pg_dump -U postgres -h 127.0.0.1 -Fc -f "D:\TA ABSENSI\cadangan-sebelum-testing.dump" absensi
```

3. Pastikan filenya ada dan ukurannya lebih dari 0:

```powershell
Get-Item "D:\TA ABSENSI\cadangan-sebelum-testing.dump"
```

**Mengembalikan semuanya.** Hentikan backend dulu dengan `Ctrl + C`, lalu:

```powershell
pg_restore -U postgres -h 127.0.0.1 -d absensi --clean --if-exists "D:\TA ABSENSI\cadangan-sebelum-testing.dump"
```

Semua perubahan setelah backup akan hilang, termasuk hasil tes. Ambil screenshot bukti sebelum mengembalikan.

### 2.2 Nyalakan aplikasi

1. Jendela PowerShell pertama:

```powershell
cd "D:\TA ABSENSI\TA\e-absensi-backend"
go run main.go
```

2. Buka `http://localhost:8080/api/status`. Harus ada tulisan `"database":"ok"`.
3. Jendela PowerShell kedua:

```powershell
cd "D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev"
npm run dev
```

4. Buka `http://localhost:5173`.
5. Pastikan file `.env.development.local` tidak ada di folder FE, dan jangan menjalankan `uji.ps1`. Keduanya mengarahkan aplikasi ke lingkungan uji.

FE memakai **API sungguhan**, bukan data dummy (`FE/core/dummyFlags.ts:4-5`).

### 2.3 Akun

| Sebutan | Email | Catatan |
|---|---|---|
| Admin | admin@example.com | |
| Waka Kurikulum | waka.kurikulum@example.com | |
| Waka Kesiswaan | waka.kesiswaan@example.com | |
| Guru | guru@example.com | "Guru Mapel Demo", guru di semua jadwal X Demo |
| Wali | wali@example.com | "Wali Kelas Demo", wali X Demo |
| Guru+Wali | guru.wali@example.com | "Guru & Wali Kelas Demo", wali XI Demo. Dipakai sebagai guru pengganti |
| Siswa Inti | siswa.inti@example.com | "Siswa Inti Demo" |
| Siswa | siswa@example.com | "Siswa 1", kelas X Demo |

- Jangan memakai wati@gmail.com untuk tes yang mengirim email. Panduan ini tidak memakainya.
- Satu jendela untuk satu akun. Akun kedua dibuka di Incognito (`Ctrl + Shift + N`), akun ketiga di browser lain seperti Edge.
- Salah kata sandi berkali-kali akan mengunci akun sementara.

### 2.4 Membuka aplikasi di HP

1. HP dan laptop harus di Wi-Fi yang sama.
2. Di laptop jalankan `ipconfig`, catat **IPv4 Address**.
3. Di HP buka `http://<IPv4 laptop>:5173`.
4. Kalau tidak terbuka, izinkan Node.js di Windows Firewall untuk jaringan Private.

Tanpa HP: tekan `F12`, lalu `Ctrl + Shift + M`, pilih ukuran HP. Cara ini cukup untuk melihat tampilan, tetapi tidak membuktikan kamera sungguhan.

### 2.5 Melihat Network dan database

**Tab Network** menunjukkan percakapan FE dan BE: tekan `F12`, buka **Network**, klik **Fetch/XHR**, ulangi aksinya, klik barisnya, lalu lihat **Status** dan **Response**. Jangan screenshot tab **Headers**, karena ada token login di sana.

**Melihat database:**

```powershell
psql -U postgres -h 127.0.0.1 -d absensi
```

Ketik ini dulu supaya aman, artinya sesi ini hanya bisa membaca:

```sql
SET default_transaction_read_only = on;
```

Untuk trik yang mengubah data, buka jendela `psql` baru tanpa baris itu.

### 2.6 Berkas dan catatan

- Berkas contoh: `dokumentasi-absensi\data-uji\berkas\` berisi `bukti-izin.png`, `bukti-sakit.pdf`, dan `surat-dispensasi.pdf`.
- Buat sendiri `salah.txt` dengan Notepad, isinya bebas.
- Nama screenshot: `<ID>-<nomor>.png`, contoh `T05-16-1.png`.
- Catat hasil di `dokumentasi-absensi\CHECKLIST-TESTING.md`, satu hasil untuk satu ID.

### 2.7 Data yang sudah tersedia

| Tanggal | Nomor jadwal X Demo | Keadaan |
|---|---|---|
| 16 Des | 53 | Guru hadir, ceklis terisi |
| 19, 21, 23, 24 Des | 57, 58, 30, 29 | Guru tidak hadir, ceklis kosong, satu pelajaran per hari |
| 22 Des | 59 | Digantikan Guru+Wali, jurnal sudah diisi |
| 25 Des | 1, 2, 3 (tidak hadir), 4 (hadir) | Ceklis kosong |
| 27 Des | 78 dan 80 | Guru hadir, ceklis terisi |
| 27 Des | 81 (20.00–22.00) dan 82 (22.00–23.00) | Belum berlangsung |
| 27 Des, XI Demo | 84 (17.00–18.30) dan 85 (20.00–21.30) | Belum berlangsung, gurunya Guru+Wali |
| 28 Des | 13 (17.00), 14 (18.30), 15 (20.00), 16 (22.00) | Belum berlangsung |

Jumlah hari Alpha X Demo saat ini: Siswa 1 = 1, Siswa 6 = 2, Siswa 3 = 3, Siswa 4 = 5, Siswa 5 = 9.

---

## 3. Supaya bisa dites hari ini

Bagian ini berisi cara menyiapkan keadaan yang belum ada **tanpa mengubah kode**. Semua SQL di sini belum pernah dijalankan. Backup dulu (2.1).

| Trik | Untuk kasus | Caranya | Risiko |
|---|---|---|---|
| M1 | T05-15, C03, T07-01, T12-01 | Ubah jam, kelas, atau guru jadwal lewat aplikasi | Rendah |
| M2 | T05-16, C04, T05-17 | Mundurkan jam laptop | Sedang |
| M3 | T05-06, T05-07 | Tambah satu jadwal lampau lewat SQL | Sedang |
| M4 | C05, T12-06, T11-06 | Turunkan batas ekspor saat menyalakan BE | Rendah |
| M5 | T12-06 | Halangi folder penyimpanan ekspor | Rendah |
| M6 | T11-06 | Hapus berkas ekspor, atau majukan masa berlakunya | Rendah |
| M7 | T12-08 | Arahkan notifikasi ke data yang tidak ada | Sedang |

### M1. Mengubah jadwal lewat aplikasi

Gunanya supaya kamu tidak perlu menunggu malam.

1. Login **Admin**, buka **Jadwal > Daftar Jadwal** (`/jadwal/daftar`).
2. Cari jadwal 27 Desember 2026 sesuai jam di tabel berikut.
3. Klik ikon pensil. Muncul **Ubah jadwal**.
4. Ubah isinya, lalu klik **Simpan**.

| Jadwal awal | Ubah menjadi | Untuk |
|---|---|---|
| X Demo 20.00–22.00 (81) | Mulai sekarang + 10 menit, lama 60 menit | C03 dan T07-01 |
| X Demo 22.00–23.00 (82) | Mulai setelah jadwal 81 selesai, lama 10 menit | T12-01 |
| XI Demo 20.00–21.30 (85) | Kelas **X Demo**, jam 23.10–23.40, guru tetap | T05-15 |

Syaratnya: jadwal belum punya kehadiran guru, absensi, atau jurnal. Kelas dan guru yang sama juga tidak boleh bentrok jam. **Jangan** menaruh jadwal di jam yang sudah lewat, karena dalam 1 menit sistem otomatis menandai gurunya Tidak Hadir.

Sumber: `BE/services/schedule_service.go:238-434`, `FE/features/schedule/components/list/EditScheduleModal.tsx:60-93`, `BE/repositories/teacher_attendance_repository.go:143-167`.

### M2. Memundurkan jam laptop

BE menolak pengajuan izin mulai pukul 09.00 berdasarkan jam laptop (`BE/services/student_attendance_service.go:954-957`). Di laptop lokal, FE, BE, dan database memakai jam yang sama.

> **Selalu mundur, jangan maju.** Kalau jam dimajukan melewati jadwal yang belum berlangsung, sistem otomatis menandai semua gurunya Tidak Hadir.

**Risiko yang harus kamu tahu:**

- Token login lama menjadi tidak sah karena dianggap dibuat di masa depan. Kamu harus login ulang (`BE/utils/jwt.go:161-162`).
- Waktu yang tersimpan mengikuti jam palsu, jadi notifikasinya bisa muncul di urutan bawah.
- Situs lain di browser bisa menampilkan peringatan sertifikat.

**Langkah:**

1. Buat backup dan hentikan BE.
2. Buka **Settings > Time & language > Date & time**, matikan **Set time automatically**.
3. Buka PowerShell dengan **Run as administrator**, lalu jalankan salah satu:

```powershell
# Untuk T05-17: Minggu, 13 Desember, tidak ada jadwal dan kegiatan
Set-Date "2026-12-13 08:00:00"

# Untuk T05-16 dan C04: hari ini, tetapi pagi
Set-Date "2026-12-27 08:00:00"
```

4. Nyalakan BE lagi, lalu login ulang di semua jendela.
5. Selesaikan tes sebelum jam laptop menunjukkan 09.00.

**Mengembalikan:** hentikan BE, nyalakan lagi **Set time automatically**, klik **Sync now**, pastikan jamnya benar, nyalakan BE, lalu login ulang.

### M3. Menambah satu jadwal tepat H-7

Hari ini H-8 (19 Des, jadwal 57) sudah ada, tetapi H-7 (20 Des) belum punya jadwal.

1. Pastikan backup sudah ada dan BE menyala.
2. Di `psql`, jalankan sampai baris SELECT:

```sql
BEGIN;
INSERT INTO schedules (date, start_time, end_time, class_id, subject_id, teacher_id)
VALUES (CURRENT_DATE - 7, '07:00', '08:30', 1, 1, 1)
RETURNING id, date;

SELECT id, date, start_time, end_time, class_id, teacher_id
FROM schedules WHERE class_id = 1 AND date IN (CURRENT_DATE - 7, CURRENT_DATE - 8);
```

3. Harus ada dua baris: 20 Des (baru) dan 19 Des (57). **Catat nomor jadwal baru.**
4. Kalau benar ketik `COMMIT;`. Kalau salah ketik `ROLLBACK;`.
5. Tunggu 1 menit. Sistem menandai gurunya Tidak Hadir. Periksa:

```sql
SELECT schedule_id, status FROM teacher_attendances WHERE schedule_id = <nomor jadwal baru>;
```

**Mengembalikan:** pakai backup di 2.1. Menghapus jadwalnya saja tidak memperbaiki hitungan Alpha.

Kalau dites 28 Desember, trik ini tidak perlu untuk H-7, karena 21 Des (58) menjadi H-7. H-8-nya adalah 20 Des, jadi hanya ada kalau trik ini pernah dijalankan.

### M4. Membuat ekspor kecil tetap mengirim notifikasi

Normalnya ekspor sampai 5.000 baris langsung terunduh tanpa notifikasi (`BE/services/reporting_service.go:277-289`). Batas itu bisa diturunkan lewat pengaturan resmi (`BE/services/reporting_service.go:53-57`).

1. Hentikan BE dengan `Ctrl + C`.
2. Di jendela yang sama:

```powershell
$env:EXPORT_SYNC_THRESHOLD="1"
go run main.go
```

**Mengembalikan:** tutup jendela PowerShell itu, lalu nyalakan BE dari jendela baru.

### M5. Membuat ekspor gagal

BE menyimpan hasil ekspor di folder `storage\exports`. Kalau `storage` berupa **file biasa**, folder itu tidak bisa dibuat sehingga ekspor gagal (`BE/services/reporting_service.go:343`).

1. Pastikan M4 aktif.
2. Buka PowerShell baru:

```powershell
cd "D:\TA ABSENSI\TA\e-absensi-backend"
if (Test-Path storage) { Rename-Item storage storage-simpan }
New-Item storage -ItemType File
```

3. Lakukan ekspor dari aplikasi. Hasilnya akan gagal.

**Mengembalikan, wajib setelah tes:**

```powershell
cd "D:\TA ABSENSI\TA\e-absensi-backend"
Remove-Item storage
if (Test-Path storage-simpan) { Rename-Item storage-simpan storage }
```

### M6. Membuat tautan ekspor kedaluwarsa

Cara alami: tunggu 24 jam setelah ekspor selesai. Cara cepat, pilih salah satu.

**Cara 1, tanpa SQL.** BE memberi jawaban "kedaluwarsa" yang sama kalau berkasnya tidak ada (`BE/services/reporting_service.go:460-461`). Lihat dulu berkas terbaru, lalu hapus yang itu:

```powershell
cd "D:\TA ABSENSI\TA\e-absensi-backend\storage\exports"
Get-ChildItem | Sort-Object LastWriteTime -Descending
Remove-Item export_<nomor>.xlsx
```

**Cara 2, SQL.** Lebih mirip keadaan asli karena yang berubah masa berlakunya:

```sql
BEGIN;
SELECT id, status, expires_at FROM export_jobs ORDER BY id DESC LIMIT 5;
UPDATE export_jobs SET expires_at = now() - interval '1 hour'
WHERE id = <id ekspor> AND status = 'completed';
SELECT id, status, expires_at FROM export_jobs WHERE id = <id ekspor>;
-- benar: COMMIT;   salah: ROLLBACK;
```

**Mengembalikan:** tidak perlu, lakukan ekspor baru.

### M7. Membuat notifikasi yang datanya sudah dihapus

- **Kegiatan:** sudah tersedia. Siswa punya notifikasi kegiatan 27 Des yang kegiatannya sudah tidak ada.
- **Jurnal dan izin:** aplikasi tidak punya tombol untuk menghapus datanya, jadi arahkan notifikasinya ke nomor yang tidak ada.

```sql
BEGIN;
-- Lihat dulu notifikasinya, catat id dan metadata lama
SELECT n.id, u.email, n.type, n.message, n.metadata
FROM notifications n JOIN users u ON u.id = n.user_id
WHERE (u.email = 'guru@example.com' AND n.type = 'JOURNAL_REMINDER')
   OR (u.email = 'siswa.inti@example.com' AND n.type = 'LEAVE_REQUEST_APPROVED')
ORDER BY n.created_at DESC;

UPDATE notifications SET metadata = jsonb_set(metadata, '{schedule_id}', '999999')
WHERE id = '<id notifikasi jurnal>';
UPDATE notifications SET metadata = jsonb_set(metadata, '{leave_request_id}', '999999')
WHERE id = '<id notifikasi izin>';

SELECT id, metadata FROM notifications
WHERE id IN ('<id notifikasi jurnal>', '<id notifikasi izin>');
-- benar: COMMIT;   salah: ROLLBACK;
```

**Mengembalikan:** jalankan UPDATE yang sama dengan angka lama yang tadi dicatat.

### Yang tetap tidak persis hari ini

- **T05-13:** tabel Jadwal Mengajar hanya menampilkan Senin sampai Sabtu. Hari ini aturan tombolnya bisa dilihat di kolom Jumat, 25 Des. Bagian "dua jadwal hari ini" baru bisa 28 Des.
- **T05-08:** ceklis terakhir yang diisi guru sebelum hari ini adalah 16 Des. Aturannya sama. "Kemarin" yang persis bisa dites 28 Des memakai ceklis 27 Des.

---

## 4. Urutan testing paling hemat

Kasus yang satu alur dikerjakan bersama, tetapi **hasil tiap ID dicatat sendiri**.

| Tahap | Kasus | Alasan |
|---|---|---|
| 0 | Backup (2.1) | Wajib |
| 1 | T05-17 | M2 dengan jam 13 Des 08.00 |
| 2 | T05-16, lalu C04 | M2 dengan jam 27 Des 08.00. Buat kegiatan "Tes Kegiatan" di sini |
| 3 | Kembalikan jam laptop | Wajib sebelum lanjut |
| 4 | T07-05, T05-13, T05-08, T08-01 | Datanya sudah siap |
| 5 | T05-02, T11-02, T08-02, T11-04 | Data 14–20 Des masih seperti angka acuan panduan |
| 6 | T08-03, R05, T08-04 | Memakai "Tes Kegiatan" dari tahap 2 |
| 7 | C03, T07-01, T12-01, T05-15 | Atur tiga jadwal sekaligus dengan M1 |
| 8 | C07, T12-05, lalu T05-06 dan T05-07 | Urutan ini menjaga hitungan Alpha |
| 9 | C05, T11-06, T12-06 | M4 menyala sekali untuk ketiganya |
| 10 | T12-08 | Memakai notifikasi yang sudah terkumpul |

Kerjakan tahap 5 sebelum tahap 8. T05-06 dan T05-07 mengisi absensi baru di 19–24 Des, sehingga angka acuannya berubah.

---

## 5. Kelompok A

### [T05-16] Kotak unggah bukti izin

**Yang dites:** Kotak bukti menerima gambar, bisa dikosongkan, dan menolak file `.txt`.

**Bisa dites sekarang?** Perlu data dulu. Form hanya terbuka sebelum 09.00 pada hari yang punya jadwal. Hari ini pakai **M2** (`2026-12-27 08:00:00`).

**Akun dan perangkat:** Siswa (siswa@example.com), laptop dan HP.

**Siapkan data:**
1. Jalankan M2.
2. Siapkan `bukti-izin.png` dan `salah.txt`.
3. Pastikan Siswa belum punya pengajuan hari ini. Jangan klik **Ajukan** di kasus ini, supaya C04 masih bisa dilakukan.

**Langkah testing:**
1. Login Siswa di laptop.
2. Buka `http://localhost:5173/leave-requests/new`.
3. Seret `bukti-izin.png` ke kotak "Seret file ke sini atau pilih dari komputer".
4. Ambil screenshot.
5. Klik **Hapus**.
6. Seret `salah.txt` ke kotak yang sama.
7. Ambil screenshot.
8. Buka alamat yang sama di HP (lihat 2.4), login Siswa.
9. Ketuk **Kamera**, ambil satu foto.
10. Ketuk **Hapus**, lalu ketuk **Galeri** dan pilih satu gambar.

**Yang harus terlihat:**
- Langkah 3: nama `bukti-izin.png` tampil, tombol berubah menjadi **Ganti File** dan ada **Hapus**.
- Langkah 5: nama file hilang. Pesan "Bukti wajib dilampirkan" boleh muncul, itu normal.
- Langkah 6: "Format atau ukuran file tidak valid (maks 5 MB, JPG, PNG, WEBP, atau PDF)".
- Langkah 9: kamera terbuka. Langkah 10: galeri terbuka. Nama file tampil.

**Cara memastikan datanya benar:** Di tab Network tidak boleh ada permintaan POST ke `/leave-requests`, karena belum diajukan.

**Passed kalau:** Gambar diterima dan namanya tampil, `.txt` ditolak dengan pesan, Kamera dan Galeri bekerja di HP.

**Failed kalau:** Nama tidak tampil, `.txt` diterima, atau tidak ada pesan penolakan.

**Blocked kalau:** Form tertutup karena sudah lewat 09.00. Tanpa HP, catat bagian HP sebagai belum dites.

**Bukti yang diambil:** Screenshot langkah 3, 6, 9, dan 10.

**Sumber:** `FE/features/student-attendance/components/EvidenceField.tsx:38-69`, `FE/features/student-attendance/schemas/evidenceSchema.ts:6-9`, `FE/features/student-attendance/schemas/leaveRequestSchema.ts:7`, `BE/controllers/student_attendance_controller.go:570-608`.

---

### [T05-15] Tab Kelas yang Diajar dan Kelas Perwalian

**Yang dites:** Kelas perwalian yang juga diajar hanya muncul di tab **Kelas Perwalian**.

**Bisa dites sekarang?** Perlu data dulu. Guru+Wali saat ini hanya mengajar XI Demo, kelas perwaliannya sendiri. Pakai **M1**.

**Akun dan perangkat:** Guru+Wali (guru.wali@example.com), laptop.

**Siapkan data:**
1. Dengan M1, ubah jadwal XI Demo 20.00–21.30 (85) menjadi kelas **X Demo**, jam 23.10–23.40, guru tetap **Guru & Wali Kelas Demo**.
2. Jadwal 84 (XI Demo 17.00) jangan diubah, supaya XI Demo tetap kelas yang diajar.

**Langkah testing:**
1. Login Guru+Wali.
2. Klik menu **Absensi Siswa**.
3. Klik tab **Kelas yang Diajar**.
4. Buka pilihan **Kelas**, catat isinya.
5. Klik tab **Kelas Perwalian**, catat kelasnya.
6. Pilih tanggal 22 Desember 2026 di kedua tab.

**Yang harus terlihat:**
- **Kelas yang Diajar**: ada X Demo, tidak ada XI Demo.
- **Kelas Perwalian**: XI Demo. Pada 22 Des ada 4 siswa.

**Cara memastikan datanya benar:**

```sql
SELECT DISTINCT c.name, c.wali_kelas_user_id = t.user_id AS kelas_perwalian
FROM schedules s JOIN classes c ON c.id = s.class_id JOIN teachers t ON t.id = s.teacher_id
WHERE t.id = 3 AND s.date BETWEEN '2026-12-21' AND '2026-12-27';
```

Hasilnya dua kelas. Yang `t` (XI Demo) hanya boleh ada di tab Kelas Perwalian.

**Passed kalau:** XI Demo hanya ada di Kelas Perwalian dan X Demo ada di Kelas yang Diajar.

**Failed kalau:** XI Demo muncul di kedua tab, atau X Demo tidak muncul.

**Blocked kalau:** Muncul "Satu-satunya kelas yang Anda ajar adalah kelas perwalian Anda. Buka tab Kelas Perwalian." Artinya jadwal X Demo belum terbuat.

**Bukti yang diambil:** Screenshot pilihan Kelas di kedua tab.

**Sumber:** `FE/features/student-attendance/pages/AttendanceListPage.tsx:18,33-41`, `FE/features/student-attendance/hooks/useAttendanceListPage.ts:27-38,58-62`, `FE/features/master-data/services/masterDataService.ts:118-120`, `BE/services/schedule_service.go:659-672`.

---

### [T05-13] Tombol Absen Sekarang hanya di jadwal terkonfirmasi

**Yang dites:** **Absen Sekarang** hanya muncul pada jadwal yang kehadiran gurunya sudah dikonfirmasi.

**Bisa dites sekarang?** Bisa untuk aturannya, memakai kolom Jumat, 25 Des. Bagian "dua jadwal hari ini" mulai Senin, 28 Des, karena tabel tidak menampilkan hari Minggu (`FE/features/schedule/services/teachingService.ts:79`).

**Akun dan perangkat:** Guru (guru@example.com), laptop dan HP.

**Siapkan data:**
- **Hari ini:** tidak perlu. Pada 25 Des, jadwal 22.00–23.00 terkonfirmasi, sedangkan 17.00, 18.30, dan 20.00 tidak.
- **28 Des:** login Waka Kurikulum, buka **Kehadiran Guru**, pada jadwal X Demo 17.00–18.30 klik **Catat Manual**, pilih **Hadir**, isi alasan "Tes T05-13", klik **Simpan Pencatatan**. Biarkan jadwal 18.30 kosong.

**Langkah testing:**
1. Login Guru di laptop.
2. Klik menu **Jadwal Mengajar**, pastikan **Minggu Ini**.
3. Lihat kolom Jumat, 25 Des (atau Senin saat 28 Des).
4. Klik **Absen Sekarang** yang muncul.
5. Kembali, lalu ulangi langkah 2 dan 3 di HP. Pakai panah tanggal untuk pindah hari.

**Yang harus terlihat:**
- Hari ini: tombol hanya di 22.00–23.00.
- 28 Des: tombol hanya di 17.00–18.30.
- Klik tombol membuka halaman berjudul "Absensi — …".

**Cara memastikan datanya benar:**

```sql
SELECT s.id, s.date, s.start_time, ta.status
FROM schedules s LEFT JOIN teacher_attendances ta ON ta.schedule_id = s.id
WHERE s.class_id = 1 AND s.date IN ('2026-12-25', '2026-12-28') ORDER BY s.date, s.start_time;
```

Tombol hanya untuk status `hadir`.

**Passed kalau:** Laptop dan HP sama-sama hanya menampilkan tombol di jadwal terkonfirmasi, dan bagian "hari ini" sudah dicek pada 28 Des.

**Failed kalau:** Tombol muncul di jadwal tidak hadir atau belum dikonfirmasi, atau hilang di jadwal terkonfirmasi.

**Blocked kalau:** Kamu hanya sempat mengetes hari Minggu. Catat aturannya sudah dicek dan sisanya menunggu 28 Des.

**Bukti yang diambil:** Screenshot laptop dan HP dengan tanggal terlihat.

**Sumber:** `FE/features/schedule/components/grid/TeachingGrid.tsx:68-76`, `FE/features/schedule/components/grid/TeachingDayList.tsx:117-126`, `FE/features/schedule/services/teachingService.ts:49-57,151`. Perbedaan dengan PRD: PRD juga meminta tombol "Absen Sekarang (Guru Tidak Hadir)" untuk Wali (`PRD/Epic05:220`), di FE tombol itu tidak ditemukan. Lihat T05-06.

---

### [T05-02] Unduh rekap absensi per minggu

**Yang dites:** Berkas Excel sesuai minggu dan kelas yang dipilih.

**Bisa dites sekarang?** Bisa.

**Akun dan perangkat:** Wali (wali@example.com), laptop dengan Excel atau LibreOffice.

**Siapkan data:** Tidak perlu. Minggu 14–20 Des punya 21 baris absensi X Demo.

**Langkah testing:**
1. Login Wali.
2. Klik menu **Absensi Kelas**, lalu tab **Rekap Absensi**.
3. Klik **Minggu Ini**, lihat rentangnya: harus 21–27 Des 2026.
4. Ubah **Rentang tanggal** menjadi 14–20 Desember 2026.
5. Catat angka tiap siswa.
6. Klik **Export Excel**, lalu buka berkasnya.

**Yang harus terlihat:**
- Pesan "Rekap berhasil diunduh."
- Nama berkas `rekap_absensi_siswa_2026-12-14_sd_2026-12-20.xlsx`.
- Hanya siswa X Demo. Pilihan Kelas tidak tampil untuk Wali, itu normal.

| Siswa | Hadir | Izin | Sakit | Alpha |
|---|---|---|---|---|
| Siswa 1 | 2 | 1 | 0 | 0 |
| Siswa Inti Demo | 3 | 0 | 0 | 0 |
| Siswa 2 | 2 | 1 | 0 | 0 |
| Siswa 3, 4, dan 5 | 0 | 0 | 0 | 3 |
| Siswa 6 | 1 | 0 | 0 | 2 |

**Cara memastikan datanya benar:**

```sql
SELECT u.name, sa.status, count(*)
FROM student_attendances sa JOIN schedules s ON s.id = sa.schedule_id
JOIN students st ON st.id = sa.student_id JOIN users u ON u.id = st.user_id
WHERE s.class_id = 1 AND s.date BETWEEN '2026-12-14' AND '2026-12-20'
GROUP BY u.name, sa.status ORDER BY u.name;
```

**Passed kalau:** Halaman, Excel, dan query menunjukkan angka, periode, dan kelas yang sama.

**Failed kalau:** Ada siswa kelas lain, tanggal di luar periode, atau angkanya berbeda.

**Blocked kalau:** Muncul "Tidak ada data untuk diekspor pada rentang ini. …" padahal query punya data. Catat juga jawaban di Network.

**Bukti yang diambil:** Screenshot halaman dengan rentang tanggal, berkas Excel, dan isinya.

**Sumber:** `FE/features/student-attendance/pages/AttendanceRecapPage.tsx:14-41,89-99`, `FE/features/student-attendance/hooks/useAttendanceRecap.ts:37`, `BE/services/student_attendance_service.go:800-899,1874-1881`, `PRD/Epic05:464-478`.

---

### [T11-02] Ekspor Rekap Kelas sesuai periode

**Yang dites:** Ekspor Wali memuat pelajaran dan kegiatan sesuai periode dan kelas perwalian.

**Bisa dites sekarang?** Bisa.

**Akun dan perangkat:** Wali, laptop.

**Siapkan data:** Tidak perlu. Periode 14–20 Des berisi 21 absensi pelajaran dan 7 absensi kegiatan "Lomba Kebersihan" untuk X Demo.

**Langkah testing:**
1. Login Wali, klik menu **Rekap Kelas** (`/rekap-kelas`).
2. Isi **Tanggal mulai** 14 Desember 2026 dan **Tanggal selesai** 20 Desember 2026.
3. Lihat kartu **Absensi Pelajaran** dan **Absensi Kegiatan**.
4. Klik **Lihat detail** pada masing-masing kartu.
5. Klik **Unduh Rekap Gabungan**, lalu buka berkasnya.

**Yang harus terlihat:**
- Berkas `Rekap_2026-12-14_sd_2026-12-20.xlsx`, atau notifikasi kalau M4 aktif.
- Sheet **Absensi Pelajaran**: 21 baris, semuanya X Demo.
- Sheet **Absensi Kegiatan**: 7 baris (5 hadir, 1 izin, 1 alpha), semuanya X Demo.

**Cara memastikan datanya benar:** Untuk pelajaran pakai query T05-02. Untuk kegiatan:

```sql
SELECT a.name, a.date, aa.status, count(*)
FROM activity_attendances aa JOIN school_activities a ON a.id = aa.school_activity_id
WHERE aa.class_id = 1 AND a.date BETWEEN '2026-12-14' AND '2026-12-20'
GROUP BY a.name, a.date, aa.status;
```

**Passed kalau:** Kedua sheet hanya berisi X Demo dan 14–20 Des, dengan jumlah yang sama.

**Failed kalau:** Ada kelas atau tanggal lain, salah satu sheet hilang, atau jumlahnya beda.

**Blocked kalau:** Ekspor tidak pernah selesai. Cek Riwayat Export dan jendela BE.

**Bukti yang diambil:** Screenshot kartu, kedua sheet, dan berkas Excel.

**Sumber:** `FE/features/reporting/Reports.tsx:15-43`, `FE/features/reporting/components/ReportFilters.tsx`, `FE/features/reporting/services/reportService.ts:188`, `BE/services/reporting_service.go:221,824,952`.

---

### [T11-04] Pilihan domain Waka Kesiswaan

**Yang dites:** Waka Kesiswaan hanya melihat absensi siswa dan kegiatan sekolah. Domain berarti jenis data rekap.

**Bisa dites sekarang?** Bisa.

**Akun dan perangkat:** Waka Kesiswaan (waka.kesiswaan@example.com), laptop.

**Siapkan data:** Tidak perlu.

**Langkah testing:**
1. Login Waka Kesiswaan, klik menu **Rekap Terpadu** (`/rekap-terpadu`).
2. Catat semua tab.
3. Isi periode 14–20 Desember 2026, klik **Export Excel**.
4. Buka berkasnya, catat semua nama sheet.
5. Sebagai pembanding, buka halaman yang sama dengan akun Admin.

**Yang harus terlihat:**
- Waka Kesiswaan: tab **Absensi Siswa** dan **Kegiatan Sekolah** saja.
- Admin: ada juga **Kehadiran Guru** dan **Jurnal**.
- Excel Waka Kesiswaan tidak punya sheet Kehadiran Guru dan Jurnal Mengajar.

**Cara memastikan datanya benar:** Di Network, permintaan rekap tidak meminta `teacher_attendance` atau `teaching_journal`. BE menolak permintaan itu dengan status 403.

**Passed kalau:** Tab dan sheet hanya dua jenis itu.

**Failed kalau:** Kehadiran guru atau jurnal terlihat di tab, tabel, atau Excel.

**Blocked kalau:** Akun tidak bisa login atau menunya tidak ada.

**Bukti yang diambil:** Screenshot tab Waka Kesiswaan, tab Admin, dan daftar sheet.

**Sumber:** `FE/features/reporting/hooks/useReport.ts:45`, `FE/features/reporting/reportData.ts:58-62`, `BE/services/reporting_service.go:512-515`, `PRD/Epic11:79,108,119,129`.

---

### [C05] Notifikasi ekspor hanya untuk yang meminta

**Yang dites:** Admin menerima notifikasi ekspor dan mengunduh berkas yang benar. Waka Kesiswaan tidak melihat notifikasi itu.

**Bisa dites sekarang?** Perlu data dulu. Pakai **M4**, karena ekspor kecil tidak mengirim notifikasi.

**Akun dan perangkat:** Admin dan Waka Kesiswaan, dua jendela di laptop.

**Siapkan data:**
1. Nyalakan BE dengan M4.
2. Login Admin di jendela biasa dan Waka Kesiswaan di Incognito.
3. Di jendela Waka, buka lonceng > **Lihat Semua**, catat notifikasi paling atas.

**Langkah testing:**
1. Admin: buka **Rekap Terpadu**, isi periode 14–20 Desember 2026, pilih kelas **X Demo**.
2. Klik **Export Excel**.
3. Tunggu beberapa detik, klik lonceng.
4. Klik "File Export Siap Diunduh", lalu buka berkasnya.
5. Waka Kesiswaan: muat ulang `/notifikasi`, buka tab **Semua**.

**Yang harus terlihat:**
- Pesan "Sedang memproses export, Anda akan menerima notifikasi begitu selesai".
- Setelah notifikasi diklik, berkas `Rekap_<nomor>.xlsx` terunduh.
- Sheet absensi hanya berisi 14–20 Des dan X Demo.
- Tidak ada notifikasi ekspor baru di Waka.

**Cara memastikan datanya benar:**

```sql
SELECT j.id, u.email, j.status, j.filters, j.expires_at
FROM export_jobs j JOIN users u ON u.id = j.requested_by_user_id ORDER BY j.id DESC LIMIT 1;

SELECT u.email, n.type, n.created_at FROM notifications n JOIN users u ON u.id = n.user_id
WHERE n.type IN ('EXPORT_COMPLETED', 'EXPORT_FAILED') ORDER BY n.created_at DESC LIMIT 5;
```

Baris terbaru hanya boleh milik Admin.

**Passed kalau:** Isi berkas sesuai pilihan dan notifikasinya hanya ada di Admin.

**Failed kalau:** Isi tidak sesuai, berkas gagal diunduh, atau Waka melihat notifikasi Admin.

**Blocked kalau:** Berkas langsung terunduh dan tidak ada notifikasi. Artinya M4 belum aktif.

**Bukti yang diambil:** Screenshot notifikasi Admin, Pusat Notifikasi Waka, dan isi Excel.

**Sumber:** `FE/features/reporting/hooks/useReportExport.ts:13-18`, `FE/features/notifications/services/notificationService.ts:99`, `BE/services/reporting_service.go:277-371,427-466`, `BE/services/notification_service.go:445-483`.

---

## 6. Kelompok B

C03, T07-01, dan T07-05 satu alur. Hasilnya tetap dicatat sendiri-sendiri.

### [C03] Penggantian guru dan jurnal pengganti

**Yang dites:** Jurnal guru pengganti masuk rekap dan bisa dibaca guru asal.

**Bisa dites sekarang?** Perlu data dulu. Pakai **M1**: atur jadwal 81 mulai sekitar 10 menit lagi, lama 60 menit.

**Akun dan perangkat:** Waka Kurikulum, Guru+Wali (pengganti), Guru (guru asal), dan Admin. Laptop.

**Siapkan data:**
1. Pastikan jadwal X Demo (81) belum punya kehadiran guru.
2. Guru asalnya Guru Mapel Demo dan penggantinya Guru & Wali Kelas Demo.

> **Ada dua cara mengganti guru dan hasilnya berbeda.**
> - **Lewat Kehadiran Guru:** guru asal tetap tercatat di jadwal, jadi masih bisa membaca jurnal. Ini sesuai PRD Epic 7 dan dipakai di panduan ini.
> - **Lewat Daftar Jadwal > Ubah jadwal > Guru:** guru di jadwal benar-benar berpindah, jadi guru asal kehilangan akses ke jurnal. Jangan dipakai untuk kasus ini. Lihat bagian 11.

**Langkah testing:**
1. Login Waka Kurikulum, klik menu **Kehadiran Guru**.
2. Cari jadwal X Demo tadi. Statusnya **Belum Tercatat**.
3. Klik **Catat Manual**.
4. Pada **Status baru** pilih **Guru Pengganti**.
5. Pada **Guru terkonfirmasi** pilih **Guru & Wali Kelas Demo**.
6. Isi alasan "Guru asal berhalangan, tes C03", klik **Simpan Pencatatan**.
7. Jendela lain: login Guru+Wali, lakukan langkah T07-01.
8. Jendela lain: login Guru, buka **Jurnal Mengajar**, cari jadwal itu, klik **Detail**.
9. Login Admin, buka **Kelola Jurnal**, klik tab **Rekap Jurnal Mengajar**.
10. Cari Guru Mapel Demo, buka detailnya, cari jadwal itu.

**Yang harus terlihat:**
- Langkah 6: "Kehadiran guru tersimpan", status menjadi Guru Pengganti.
- Langkah 8: materi pengganti tampil dengan "Diisi oleh Guru Pengganti: Guru & Wali Kelas Demo".
- Langkah 10: jurnal ada di bawah guru asal dengan "Dikerjakan oleh Guru & Wali Kelas Demo".

**Cara memastikan datanya benar:**

```sql
SELECT s.id, t1.user_id AS guru_asal, ta.status, ta.confirmed_teacher_id AS pengganti,
       j.materi, j.filled_by_teacher_id AS pengisi
FROM schedules s JOIN teachers t1 ON t1.id = s.teacher_id
LEFT JOIN teacher_attendances ta ON ta.schedule_id = s.id
LEFT JOIN teaching_journals j ON j.schedule_id = s.id WHERE s.id = 81;
```

`status` = `guru_pengganti`, `pengganti` dan `pengisi` = 3.

**Passed kalau:** Isian pengganti tampil di Rekap Jurnal dan bisa dibaca guru asal.

**Failed kalau:** Jurnal tidak ada di rekap, isinya beda, atau guru asal tidak bisa membukanya.

**Blocked kalau:** Jurnal tidak bisa diisi atau tidak ada slot kosong hari ini.

**Bukti yang diambil:** Screenshot langkah 6, 8, dan 10.

**Sumber:** `FE/features/teacher-attendance/components/CorrectionModal.tsx:54-104`, `FE/features/reporting/Journals.tsx:60-65`, `FE/features/reporting/components/JournalTeacherDrawer.tsx:142`, `BE/services/teacher_attendance_service.go:426`, `BE/services/teaching_journal_service.go:1010-1022`, `PRD/Epic07:76-79,107-109,144-147`.

---

### [T07-01] Guru pengganti mengisi jurnal

**Yang dites:** Jurnal pengganti tercatat pada pelajaran yang digantikan.

**Bisa dites sekarang?** Perlu data dulu, yaitu langkah 1–6 di C03.

**Akun dan perangkat:** Guru+Wali, laptop.

**Siapkan data:** C03 langkah 1–6 sudah selesai, dan jurnalnya belum diisi.

**Langkah testing:**
1. Login Guru+Wali, klik menu **Jurnal Mengajar**.
2. Pilih tanggal hari ini.
3. Cari Matematika (Demo), kelas X Demo, sesuai jam jadwal.
4. Klik **Isi Jurnal**.
5. **Materi**: "Persamaan linear (tes T07-01)".
6. **Deskripsi Kegiatan**: "Siswa mengerjakan latihan bersama guru pengganti."
7. Klik **Simpan**.
8. Muat ulang halaman, klik **Detail**.

**Yang harus terlihat:** "Jurnal berhasil disimpan.", lalu isinya tetap sama setelah dimuat ulang.

**Cara memastikan datanya benar:** Query C03. Jurnal harus menempel di `schedule_id` 81 dengan pengisi 3.

**Passed kalau:** Jurnal tersimpan pada jadwal yang digantikan, atas nama pengganti.

**Failed kalau:** Jurnal masuk ke jadwal lain, isinya hilang, atau pengganti ditolak.

**Blocked kalau:** Jadwalnya tidak muncul karena penggantian C03 belum tersimpan.

**Bukti yang diambil:** Screenshot form sebelum disimpan, pesan berhasil, dan Detail.

**Sumber:** `FE/features/reporting/components/JournalFormModal.tsx`, `FE/features/reporting/hooks/useJournalForm.ts:88`, `BE/services/teaching_journal_service.go:142-200`.

---

### [T07-05] Guru asal hanya bisa membaca

**Yang dites:** Guru asal bisa membaca dan mengunduh jurnal pengganti, tetapi tidak bisa mengubahnya.

**Bisa dites sekarang?** Bisa. Jadwal 22 Des (59) sudah digantikan dan jurnalnya terisi.

**Akun dan perangkat:** Guru (guru@example.com), laptop.

**Siapkan data:** Tidak perlu. Lebih kuat lagi kalau diulang pada jurnal C03. Jurnal 22 Des terkunci karena dua alasan sekaligus (sudah lewat hari dan milik pengganti), sedangkan jurnal C03 hanya karena milik pengganti.

**Langkah testing:**
1. Login Guru, klik menu **Jurnal Mengajar**.
2. Pilih tanggal 22 Desember 2026.
3. Pada X Demo 07.00–08.30, klik **Detail**.
4. Cari tombol **Ubah jurnal**.
5. Klik **Unduh PDF**, lalu buka PDF-nya.
6. Setelah C03, ulangi pada jurnal hari ini.

**Yang harus terlihat:**
- "Jurnal jadwal ini menjadi tanggung jawab dan diisi oleh Guru Pengganti: Guru & Wali Kelas Demo".
- Tidak ada tombol **Ubah jurnal**.
- PDF bernama `jurnal_<tanggal>_<nomor>.pdf`, isinya sama dan menyebut Guru Pengganti.

**Cara memastikan datanya benar:**

```sql
SELECT schedule_id, materi, deskripsi_kegiatan, filled_by_teacher_id
FROM teaching_journals WHERE schedule_id IN (59, 81);
```

**Passed kalau:** Hanya bisa dibaca, dan PDF sama dengan layar.

**Failed kalau:** Guru asal bisa mengubah, jurnalnya tidak terlihat, atau isi PDF berbeda.

**Blocked kalau:** Jadwal 22 Des tidak muncul di daftar.

**Bukti yang diambil:** Screenshot Detail dan PDF.

**Sumber:** `FE/features/reporting/components/JournalDetailModal.tsx:31-44`, `FE/features/reporting/components/JournalActions.tsx:14-36`, `BE/services/teaching_journal_service.go:298,635-737,1105-1111`, `PRD/Epic07:127-128,144-147`.

---

### [T12-01] Pengingat jurnal untuk guru pengganti

**Yang dites:** Pengingat jurnal dikirim ke guru pengganti dan sesuai jadwal yang digantikan.

**Bisa dites sekarang?** Perlu data dulu. Pakai **M1** untuk jadwal 82, lama 10 menit. Kalau mau lebih cepat, atur mulai 3 menit lagi dan selesai 8 menit lagi.

**Akun dan perangkat:** Waka Kurikulum, Guru+Wali, dan Guru. Laptop.

**Siapkan data:**
1. Setelah M1, login Waka Kurikulum, buka **Kehadiran Guru**.
2. Pada jadwal itu klik **Catat Manual**, pilih **Guru Pengganti**, lalu **Guru & Wali Kelas Demo**, isi alasan "Tes T12-01", simpan.
3. Lakukan **sebelum** jadwal selesai. Kalau terlambat, pengingat terkirim ke guru asal dan tidak dikirim ulang.
4. **Jangan** isi jurnalnya.

**Langkah testing:**
1. Tunggu jadwal selesai, lalu tunggu 2 menit lagi. BE memeriksa setiap 1 menit.
2. Login Guru+Wali, klik lonceng.
3. Baca pengingat terbaru, lalu klik.
4. Login Guru, buka `/notifikasi`, pastikan pengingat jadwal ini tidak ada.

**Yang harus terlihat:**
- Judul "Pengingat Pengisian Jurnal Mengajar".
- Pesan "Jurnal mengajar Matematika (Demo) (X Demo) belum diisi."
- Klik membuka **Jurnal Mengajar** pada jadwal tersebut.

**Cara memastikan datanya benar:**

```sql
SELECT r.schedule_id, r.target_teacher_id, u.email
FROM journal_reminder_logs r JOIN teachers t ON t.id = r.target_teacher_id
JOIN users u ON u.id = t.user_id WHERE r.schedule_id = 82;
```

Hasilnya satu baris dengan email Guru+Wali.

**Passed kalau:** Satu pengingat diterima pengganti untuk jadwal yang benar.

**Failed kalau:** Pengingat masuk ke guru asal, jadwalnya salah, atau lebih dari satu.

**Blocked kalau:** BE mati saat jadwal selesai sampai ganti hari, atau penggantian dicatat setelah jadwal selesai.

**Bukti yang diambil:** Screenshot notifikasi, halaman tujuannya, dan hasil query.

**Sumber:** `BE/routes/routes.go:85`, `BE/repositories/teaching_journal_repository.go:287-317`, `BE/services/notification_service.go:235-254`.

---

## 7. Kelompok C

C04, T08-03, T08-04, dan R05 memakai satu kegiatan yang sama, **"Tes Kegiatan"**.

**Membuat Tes Kegiatan:**
1. Login Admin, klik menu **Kegiatan Sekolah**.
2. Klik **+ Tambah Kegiatan Khusus**.
3. **Tanggal**: hari ini. **Nama kegiatan**: "Tes Kegiatan".
4. **Jam mulai** 14.00, **Jam selesai** 15.00.
5. **Kelas peserta**: X Demo saja.
6. Klik **Simpan Kegiatan**.

Jangan pilih jam yang bertumpuk dengan pelajaran. Pelajaran yang bertumpuk akan diubah menjadi kegiatan, atau ditolak kalau sudah punya absensi (`BE/services/school_activity_service.go:110-135`).

### [C04] Izin siswa sampai ke status peserta kegiatan

**Yang dites:** Keputusan Wali atas izin muncul di notifikasi siswa dan di status peserta kegiatan.

**Bisa dites sekarang?** Perlu data dulu. Pakai **M2** (`2026-12-27 08:00:00`).

**Akun dan perangkat:** Siswa, Wali, dan Admin. Laptop.

**Siapkan data:**
1. Jalankan M2, login ulang semua akun.
2. Buat **Tes Kegiatan**.
3. Pastikan Siswa belum punya pengajuan hari ini, dan Tes Kegiatan belum diisi.

**Langkah testing:**
1. Login Siswa, buka `/leave-requests/new`.
2. Pilih **Izin Tidak Masuk**.
3. **Keterangan**: "Acara keluarga, tes C04".
4. Unggah `bukti-izin.png`, klik **Ajukan**.
5. Login Wali, klik menu **Tinjau Izin**, pastikan **Tanggal** hari ini.
6. Pilih Siswa 1, klik **Setujui**, lalu **Ya, setujui**.
7. Kembali ke Siswa, klik lonceng, klik notifikasi persetujuan.
8. Kembali ke Wali, buka **Kegiatan Sekolah**, buka Tes Kegiatan.
9. Lihat status Siswa 1.

**Yang harus terlihat:**
- Langkah 4: "Pengajuan izin/sakit berhasil dikirim."
- Langkah 6: "Pengajuan disetujui."
- Langkah 7: "Pengajuan Izin/Sakit Disetujui", lalu halaman **Status Pengajuan** terbuka.
- Langkah 9: Siswa 1 **Izin** dengan sumber "Dari Izin/Sakit Disetujui".

**Cara memastikan datanya benar:**

```sql
SELECT lr.date, lr.type, lr.status, a.name, aa.status AS status_kegiatan, aa.source
FROM leave_requests lr
LEFT JOIN school_activities a ON a.date = lr.date AND a.name = 'Tes Kegiatan'
LEFT JOIN activity_attendances aa ON aa.school_activity_id = a.id AND aa.student_id = lr.student_id
WHERE lr.student_id = 1 ORDER BY lr.id DESC LIMIT 1;
```

Kalau `status_kegiatan` kosong padahal layar menampilkan Izin, catat. Artinya status itu baru diisikan di layar dan belum tersimpan.

**Passed kalau:** Notifikasi dan status peserta sesuai keputusan Wali.

**Failed kalau:** Notifikasi tidak ada atau salah, atau status peserta bukan Izin.

**Blocked kalau:** Muncul "Pengajuan ditutup" karena sudah lewat 09.00.

**Bukti yang diambil:** Screenshot langkah 4, 6, 7, dan 9, serta hasil query.

**Sumber:** `BE/services/student_attendance_service.go:907-1178`, `BE/services/notification_service.go:278-309`, `BE/services/activity_attendance_service.go:438-503`, `FE/features/schedule/components/activity/ActivityBadges.tsx:50-55`, `PRD/Epic08:73`.

---

### [T08-01] Status peserta setelah izin disetujui

**Yang dites:** Siswa yang izinnya disetujui otomatis berstatus Izin di daftar peserta kegiatan.

**Bisa dites sekarang?** Bisa. Pengajuan Siswa Inti Demo tanggal 25 Des masih menunggu, dan pada hari itu ada kegiatan Class Meeting.

**Akun dan perangkat:** Wali, laptop.

**Siapkan data:** Tidak perlu. Jangan mengisi ceklis Class Meeting sebelum tes ini.

**Langkah testing:**
1. Login Wali, klik menu **Kegiatan Sekolah**.
2. Klik **Riwayat Kegiatan Kelas**, buka **Class Meeting** (25 Des).
3. Catat status Siswa Inti Demo, lalu keluar tanpa menyimpan.
4. Klik menu **Tinjau Izin**, ubah **Tanggal** ke 25 Desember 2026.
5. Pilih Siswa Inti Demo, klik **Setujui**, lalu **Ya, setujui**.
6. Buka lagi Class Meeting.

**Yang harus terlihat:** Siswa Inti Demo berstatus **Izin** dengan sumber "Dari Izin/Sakit Disetujui".

**Cara memastikan datanya benar:**

```sql
SELECT status FROM leave_requests WHERE id = 1;
SELECT student_id, status, source FROM activity_attendances WHERE school_activity_id = 3;
```

Hasil pertama harus `disetujui`. Pada query kedua, siswa 2 seharusnya `izin` dengan sumber `auto_from_leave_request`.

> **Perhatikan:** kegiatan lampau yang sudah punya data hanya menampilkan siswa yang datanya tersimpan (`BE/services/activity_attendance_service.go:188-197`). Kalau setelah disetujui hanya Siswa Inti Demo yang tampil dan enam siswa lain hilang, catat sebagai temuan.

**Passed kalau:** Status di kegiatan sama dengan izin yang disetujui.

**Failed kalau:** Statusnya kosong, Alpha, atau tidak berubah.

**Blocked kalau:** Pengajuan 25 Des sudah diputuskan orang lain. Pakai hasil C04.

**Bukti yang diambil:** Screenshot sebelum dan sesudah, serta hasil query.

**Sumber:** `BE/services/activity_attendance_service.go:156-279,438-503`, `FE/features/student-attendance/pages/LeaveRequestReviewPage.tsx:25-68`, `PRD/Epic08:73`.

---

### [T08-02] Rekap kegiatan hanya kelas perwalian

**Yang dites:** Wali hanya melihat dan mengunduh kelasnya, meski kegiatannya diikuti dua kelas.

**Bisa dites sekarang?** Bisa, tetapi jalurnya berbeda dari permintaan:
- Tab **Rekap Absensi** untuk Wali: **TIDAK DITEMUKAN DI KODE**. Sudah dicari di `FE/features/schedule/pages/SchoolActivityPage.tsx:57-91`. Wali memakai **Riwayat Kegiatan Kelas**.
- Pilihan **kategori kegiatan** di Rekap Kelas: **TIDAK DITEMUKAN DI KODE**. Sudah dicari di `FE/features/reporting/components/ReportFilters.tsx`. Penggantinya kartu **Absensi Kegiatan**.

**Akun dan perangkat:** Wali, laptop.

**Siapkan data:** Tidak perlu. "Lomba Kebersihan" 16 Des diikuti X Demo (7 siswa) dan XI Demo (4 siswa).

**Langkah testing:**
1. Login Wali, buka **Kegiatan Sekolah**, klik **Riwayat Kegiatan Kelas**.
2. Klik **Per siswa**.
3. Atur rentang 14–20 Desember 2026, pilih kegiatan **Lomba Kebersihan**.
4. Catat jumlah baris dan statusnya.
5. Klik **Export Excel**, buka berkasnya.
6. Buka **Rekap Kelas**, isi periode yang sama.
7. Pada **Absensi Kegiatan**, klik **Lihat detail**.
8. Bandingkan ketiganya.

**Yang harus terlihat:** Ketiganya berisi 7 siswa X Demo: 5 hadir, 1 izin, 1 alpha. Tidak ada siswa XI Demo.

**Cara memastikan datanya benar:**

```sql
SELECT class_id, status, count(*) FROM activity_attendances
WHERE school_activity_id = 1 GROUP BY class_id, status ORDER BY class_id, status;
```

Kelas 1 (X Demo) harus sama dengan layar. Kelas 2 (XI Demo) tidak boleh terlihat.

**Passed kalau:** Hanya X Demo yang tampil dan ketiga data sama. Catat bahwa tab yang diminta tidak ada.

**Failed kalau:** Ada siswa XI Demo atau datanya berbeda.

**Blocked kalau:** Penguji diwajibkan memakai tab "Rekap Absensi" dan kategori kegiatan persis.

**Bukti yang diambil:** Screenshot ketiga data dan berkas Excel.

**Sumber:** `FE/features/schedule/components/activity/ActivityHistory.tsx:21-57`, `FE/features/schedule/components/ActivityRecap.tsx`, `FE/features/reporting/utils/report.ts:49-50`, `BE/services/activity_attendance_service.go:737-839`.

---

### [T08-03] Penyebut progres kegiatan di Dashboard

**Yang dites:** Angka kedua pada progres mengikuti jumlah peserta sebenarnya, bukan selalu 30. Penyebut berarti angka setelah garis miring.

**Bisa dites sekarang?** Perlu data dulu, yaitu Tes Kegiatan hari ini. X Demo berisi 7 siswa, jadi memenuhi syarat "selain 30".

**Akun dan perangkat:** Wali, laptop.

**Siapkan data:** Buat **Tes Kegiatan**.

**Langkah testing:**
1. Login Wali, buka **Beranda**.
2. Lihat panel **Kegiatan Sekolah**, catat angkanya.
3. Buka Tes Kegiatan, isi 2 siswa yang masih kosong, klik **Simpan Absensi**.
4. Kembali ke **Beranda**, muat ulang.

**Yang harus terlihat:** Bentuknya `x/7 terisi`. Setelah langkah 3, angka depan naik 2 dan angka belakang tetap 7.

**Cara memastikan datanya benar:**

```sql
SELECT (SELECT count(*) FROM students st JOIN users u ON u.id = st.user_id
        WHERE st.class_id = 1 AND u.is_active AND u.archived_at IS NULL) AS peserta,
       (SELECT count(*) FROM activity_attendances aa JOIN school_activities a ON a.id = aa.school_activity_id
        WHERE a.name = 'Tes Kegiatan' AND aa.class_id = 1) AS terisi;
```

**Passed kalau:** Angka di Dashboard sama dengan `terisi` dan `peserta`.

**Failed kalau:** Angka belakang 30 atau tidak sama dengan jumlah peserta.

**Blocked kalau:** Panel tidak muncul karena tidak ada kegiatan hari ini.

**Bukti yang diambil:** Screenshot Dashboard sebelum dan sesudah.

**Sumber:** `FE/features/dashboard/components/ClassDashboard.tsx:143-166` (file ini sedang kamu ubah, jadi nomor barisnya bisa bergeser), `PRD/Epic08:130,176`.

---

### [T08-04] Dua sesi menyimpan ceklis yang sama

**Yang dites:** Simpanan sesi pertama tidak tertimpa diam-diam oleh sesi kedua.

**Bisa dites sekarang?** Perlu data dulu, yaitu Tes Kegiatan hari ini.

**Akun dan perangkat:** Wali di dua jendela: jendela biasa (sesi 1) dan Incognito (sesi 2).

**Siapkan data:** Tes Kegiatan sudah ada, dan **Siswa 2 belum diisi**.

**Langkah testing:**
1. Sesi 1: buka ceklis Tes Kegiatan.
2. Sesi 2: buka ceklis yang sama. Jangan dimuat ulang setelah ini.
3. Sesi 1: pilih **Hadir** untuk Siswa 2, klik **Simpan Absensi**.
4. Sesi 2: pilih **Sakit** untuk Siswa 2, klik **Simpan Absensi**.
5. Baca peringatannya, ambil screenshot.
6. Sesi 2: klik **Muat Ulang Data Terbaru**.

**Yang harus terlihat:**
- Langkah 3: "Absensi kegiatan tersimpan".
- Langkah 4: "Sebagian data telah diperbarui oleh Admin/Waka atau sinkronisasi izin sejak halaman dibuka. Muat ulang data terbaru sebelum menyimpan agar perubahan tersebut tidak tertimpa."
- Langkah 6: Siswa 2 tampil **Hadir**.

**Cara memastikan datanya benar:** Di Network, simpanan sesi 2 berstatus **409** dengan kode `STALE_DATA`. Lalu:

```sql
SELECT aa.status, aa.updated_at FROM activity_attendances aa
JOIN school_activities a ON a.id = aa.school_activity_id
WHERE a.name = 'Tes Kegiatan' AND aa.student_id = 3;
```

Hasilnya harus tetap `hadir`.

**Passed kalau:** Sesi 2 diperingatkan dan data sesi 1 tetap ada.

**Failed kalau:** Sesi 2 berhasil menyimpan Sakit tanpa peringatan.

**Blocked kalau:** Kamu tidak bisa membuka dua sesi Wali sekaligus.

**Bukti yang diambil:** Screenshot peringatan, status 409, dan hasil akhir.

**Sumber:** `FE/features/schedule/components/activity/ActivityChecklist.tsx:65-73`, `FE/features/schedule/hooks/useActivityChecklist.ts:82-118`, `BE/services/activity_attendance_service.go:286-430`, `PRD/Epic08:91,200-204`.

---

### [R05] Staf mengisi dan mengoreksi absensi kegiatan

**Yang dites:** Staf mengisi baris kosong dan mengoreksi baris terisi dengan alasan, lalu datanya tetap ada.

**Bisa dites sekarang?** Perlu data dulu, yaitu Tes Kegiatan hari ini.

**Akun dan perangkat:** Admin atau Waka Kurikulum, laptop. Waka Kesiswaan tidak punya hak koreksi (`BE/services/activity_attendance_service.go:902-907`).

**Siapkan data:** Tes Kegiatan punya minimal satu siswa terisi dan satu kosong. T08-03 sudah menghasilkan keadaan ini. Sisakan Siswa 2 untuk T08-04.

**Langkah testing:**
1. Login Admin, buka **Kegiatan Sekolah**, klik tab **Absensi Kegiatan**.
2. Pilih **Kegiatan**: Tes Kegiatan.
3. Buka **Lihat peserta** untuk X Demo.
4. Pada siswa yang belum diabsen, klik **Input**.
5. Pilih status **Dispensasi**, isi alasan kalau diminta, klik **Simpan Absensi**.
6. Pada baris yang sudah terisi, klik **Koreksi**.
7. Pilih status berbeda, kosongkan **Alasan koreksi**, klik **Simpan Koreksi**.
8. Isi alasan "Salah pilih status, tes R05", simpan lagi.
9. Muat ulang halaman, buka lagi data yang sama.

**Yang harus terlihat:**
- Langkah 5: "Absensi kegiatan tersimpan".
- Langkah 7: "Alasan koreksi wajib diisi".
- Langkah 8: "Koreksi absensi kegiatan tersimpan".
- Langkah 9: kedua status tetap ada, dan alasannya tampil.

**Cara memastikan datanya benar:**

```sql
SELECT u.name, aa.status, aa.source, aa.correction_reason, aa.updated_at
FROM activity_attendances aa JOIN school_activities a ON a.id = aa.school_activity_id
JOIN students st ON st.id = aa.student_id JOIN users u ON u.id = st.user_id
WHERE a.name = 'Tes Kegiatan' ORDER BY aa.updated_at DESC;
```

**Passed kalau:** Isian baru dan koreksi beserta alasannya tetap ada setelah dibuka lagi.

**Failed kalau:** Koreksi tanpa alasan tersimpan, atau data kembali ke nilai lama.

**Blocked kalau:** Tidak ada baris kosong atau baris terisi.

**Bukti yang diambil:** Screenshot langkah 5, 7, 8, dan 9.

**Sumber:** `FE/features/schedule/components/activity/ActivityRosterDrawer.tsx:73-94`, `FE/features/schedule/components/activity/ActivityCorrectionModal.tsx:45-51`, `FE/features/schedule/schemas/activityAttendanceSchema.ts:5-9`, `BE/services/activity_attendance_service.go:554,649`.

---

## 8. Kelompok D

Kerjakan dengan urutan **C07 → T12-05 → T05-06 → T05-07**. Urutan ini menjaga hitungan Alpha.

**Aturan Alpha:** satu hari dihitung Alpha kalau lebih dari 75% pelajaran hari itu berstatus Alpha (`BE/services/student_attendance_service.go:1637`). Jadwal 57, 58, 30, dan 29 cocok, karena harinya hanya punya satu pelajaran.

**Membuka ceklis fallback:** tombolnya untuk Wali **TIDAK DITEMUKAN DI KODE** (dicari di seluruh `FE/`). Ketik alamat ini sendiri:

`http://localhost:5173/attendance/checklist/<nomor jadwal>?mode=fallback`

PRD meminta ada penanda "Absen Sekarang (Guru Tidak Hadir)" (`PRD/Epic05:220`). Catat sebagai temuan.

### [T05-17] Izin pada hari tanpa jadwal

**Yang dites:** Halaman izin langsung memberi tahu tidak ada jadwal, tanpa menampilkan form.

**Bisa dites sekarang?** Perlu data dulu. Hari ini ada jadwal, jadi pakai **M2** dengan `2026-12-13 08:00:00` (Minggu, tanpa jadwal dan kegiatan). Tanpa mengubah jam: 1 Januari 2027 sebelum 09.00.

**Akun dan perangkat:** Siswa, laptop.

**Siapkan data:**
1. Jalankan M2 ke 13 Desember, 08.00.
2. Pastikan tanggal itu kosong:

```sql
SELECT 'jadwal' AS jenis, count(*) FROM schedules WHERE date = '2026-12-13'
UNION ALL SELECT 'kegiatan', count(*) FROM school_activities WHERE date = '2026-12-13';
```

Keduanya harus 0.

> **Jangan** menambah hari libur pada tanggal yang punya jadwal. Mengaktifkan hari libur bisa menghapus jadwal di tanggal itu (`FE/features/schedule/components/holiday/ToggleHolidayDialog.tsx:67-68`).

**Langkah testing:**
1. Login Siswa.
2. Klik menu **Izin & Sakit**, lalu **Ajukan Izin/Sakit**. Bisa juga langsung ke `/leave-requests/new`.
3. Perhatikan apakah form sempat muncul.

**Yang harus terlihat:**
- "Tidak ada jadwal aktif hari ini".
- "Tidak ada jadwal pelajaran atau kegiatan sekolah aktif pada tanggal hari ini (hari libur)."
- Tombol **Kembali ke Riwayat Absensi**. Tidak ada kotak keterangan, bukti, atau tombol Ajukan.

**Cara memastikan datanya benar:** Query di atas 0, dan di Network tidak ada POST ke `/leave-requests`.

**Passed kalau:** Pesan langsung tampil tanpa form.

**Failed kalau:** Form tampil, atau siswa baru diberi tahu setelah klik Ajukan.

**Blocked kalau:** Muncul "Pengajuan ditutup", karena sudah lewat 09.00.

**Bukti yang diambil:** Screenshot halaman beserta jam laptop.

**Sumber:** `FE/features/student-attendance/pages/LeaveRequestSubmitPage.tsx:18-24`, `FE/features/student-attendance/hooks/useLeaveRequestSubmit.ts:30,42-57`, `BE/services/student_attendance_service.go:954-977`, `PRD/Epic05:624`.

---

### [T05-06] Batas H-7 ceklis pengganti

**Yang dites:** Wali bisa mengisi ceklis sampai 7 hari ke belakang, tetapi tidak 8 hari.

**Bisa dites sekarang?** Perlu data dulu. Pakai **M3** untuk jadwal 20 Des (H-7). Jadwal 19 Des (57) sudah menjadi H-8.

**Akun dan perangkat:** Wali, laptop.

**Siapkan data:**
1. Jalankan M3, catat nomor jadwal barunya.
2. Tunggu sampai gurunya berstatus tidak hadir.

**Langkah testing:**
1. Login Wali.
2. Buka alamat fallback dengan nomor jadwal **20 Des**.
3. Klik **Pilih Semua Hadir**, ubah **Siswa 4** menjadi **Alpha**. Ini sekaligus data T05-07.
4. Klik **Simpan Absensi**.
5. Buka alamat fallback dengan nomor **57**.

**Yang harus terlihat:**
- Langkah 2: "Mode Fallback — Diisi oleh Wali Kelas karena guru mapel tidak hadir dan tidak ada guru pengganti."
- Langkah 4: "Absensi berhasil disimpan."
- Langkah 5: "Batas waktu fallback berakhir" dan "Batas waktu pengisian fallback (7 hari) telah berakhir, gunakan fitur Ubah Absensi."

**Cara memastikan datanya benar:** Di Network, langkah 5 dijawab status 422. Lalu:

```sql
SELECT s.id, s.date, count(sa.id) AS terisi, min(sa.source) AS sumber
FROM schedules s LEFT JOIN student_attendances sa ON sa.schedule_id = s.id
WHERE s.class_id = 1 AND s.date IN ('2026-12-19', '2026-12-20') GROUP BY s.id, s.date;
```

20 Des = 7 dengan sumber `fallback_wali_kelas`, 19 Des = 0.

**Passed kalau:** H-7 tersimpan dan H-8 ditolak dengan pesan.

**Failed kalau:** H-7 ditolak, atau H-8 masih bisa disimpan.

**Blocked kalau:** Tidak ada pasangan jadwal H-7 dan H-8 dengan guru tidak hadir.

**Bukti yang diambil:** Screenshot kedua halaman dan hasil query.

**Sumber:** `BE/services/student_attendance_service.go:420-478`, `BE/utils/apperror.go:135`, `FE/features/student-attendance/components/ChecklistBlocked.tsx:13-19`, `PRD/Epic05:209-231,249`.

---

### [T05-08] Guru mengubah ceklis hari sebelumnya

**Yang dites:** Guru hanya boleh mengubah ceklis pada hari yang sama.

**Bisa dites sekarang?** Bisa. Hari ini pakai ceklis 16 Des (53). Untuk "kemarin" persis, tes pada 28 Des memakai ceklis 27 Des (78 atau 80).

**Akun dan perangkat:** Guru, laptop.

**Siapkan data:** Tidak perlu.

**Langkah testing:**
1. Login Guru, klik menu **Absensi Siswa**.
2. Pilih 27 Desember 2026, perhatikan tombol **Ubah** sebagai pembanding.
3. Pilih 16 Desember 2026 (atau 27 Des kalau dites 28 Des).
4. Cari tombol **Ubah** pada baris siswa.
5. Buka `/attendance/checklist/53`.

**Yang harus terlihat:**
- Hari yang sama: tombol **Ubah** ada.
- Hari lampau: tombol **Ubah** tidak ada.
- Langkah 5: "Absensi untuk jadwal ini sudah tercatat. Guru hanya dapat mengubahnya pada hari yang sama." dan tidak bisa disimpan.

**Cara memastikan datanya benar:** Jalankan sebelum dan sesudah tes. `updated_at` tidak boleh berubah.

```sql
SELECT schedule_id, max(updated_at) FROM student_attendances
WHERE schedule_id IN (53, 78, 80) GROUP BY schedule_id;
```

**Passed kalau:** Ceklis hari lampau tidak bisa diubah guru.

**Failed kalau:** Perubahan tersimpan.

**Blocked kalau:** Kasus menuntut "kemarin" persis dan kamu mengetes 27 Des. Selesaikan 28 Des.

**Bukti yang diambil:** Screenshot hari ini, hari lampau, dan halaman ceklis.

**Sumber:** `BE/services/student_attendance_service.go:616-647`, `FE/features/student-attendance/utils/roles.ts:17-25`, `FE/features/student-attendance/pages/AttendanceChecklistPage.tsx:53-58`, `PRD/Epic05:295,311,329`.

---

### [T05-07] Peringatan Alpha pada ambang 3, 5, dan 9

**Yang dites:** Satu peringatan per ambang untuk setiap siswa per tahun ajaran, dan kegiatan tidak dihitung.

**Bisa dites sekarang?** Perlu data dulu. Lakukan setelah C07, T12-05, dan T05-06.

**Akun dan perangkat:** Wali, laptop.

**Siapkan data:** Ambang 3 diuji di C07 lewat Siswa 6. Untuk ambang 5 dan 9, isi ceklis fallback sesuai tabel. Yang tidak disebut diisi **Hadir**.

| Urutan | Jadwal | Alpha untuk | Dikerjakan di |
|---|---|---|---|
| 1 | 58 (21 Des) | Siswa 4 dan 6 | C07 |
| 2 | Jadwal baru (20 Des) | Siswa 4 | T05-06 |
| 3 | 30 (23 Des) | Siswa 3 dan 4 | Kasus ini |
| 4 | 29 (24 Des) | Siswa 3, 4, dan 5 | Kasus ini |

**Langkah testing:**
1. Login Wali, buka menu **Peringatan Alpha**, catat jumlah siswa tiap ambang.
2. Isi jadwal 30, klik **Simpan Absensi**.
3. Isi jadwal 29, klik **Simpan Absensi**.
4. Muat ulang **Peringatan Alpha**, lalu buka lonceng.
5. Uji kegiatan: buka Tes Kegiatan, isi **Siswa 2** sebagai **Alpha**, simpan.
6. Jalankan query di bawah.

**Yang harus terlihat:**

| Siswa | Hari Alpha awal | Akhir | Peringatan baru |
|---|---|---|---|
| Siswa 6 | 2 | 3 | Ambang 3 (dari C07) |
| Siswa 3 | 3 | 5 | Ambang 5 |
| Siswa 4 | 5 | 9 | Ambang 9 |
| Siswa 5 | 9 | 10 | Tidak ada |
| Siswa 2 | 0 | 0 | Tidak ada, Alpha kegiatan tidak dihitung |

Judul notifikasinya "Peringatan Dini Alpha (N Hari)".

**Cara memastikan datanya benar:**

```sql
SELECT u.name, count(*) FILTER (WHERE d.is_alpha) AS hari_alpha,
       (SELECT string_agg(w.threshold::text, ', ' ORDER BY w.threshold)
        FROM alpha_warning_logs w WHERE w.student_id = st.id) AS peringatan
FROM students st JOIN users u ON u.id = st.user_id
LEFT JOIN alpha_daily_summaries d ON d.student_id = st.id
WHERE st.class_id = 1 GROUP BY st.id, u.name ORDER BY u.name;
```

Tidak boleh ada ambang yang tertulis dua kali pada satu siswa.

**Passed kalau:** Hasilnya sama dengan tabel, tanpa peringatan ganda, dan kegiatan tidak menambah hitungan.

**Failed kalau:** Peringatan ganda atau hilang, atau Alpha kegiatan ikut dihitung.

**Blocked kalau:** Jadwal 29, 30, atau 58 sudah diisi orang lain atau sudah lewat 7 hari.

**Bukti yang diambil:** Screenshot Peringatan Alpha sebelum dan sesudah, notifikasi, dan hasil query.

**Sumber:** `BE/services/student_attendance_service.go:19-23,1607-1714`, `BE/repositories/student_attendance_repository.go:697-721,782-791`, `BE/services/notification_service.go:257-275`, `FE/features/student-attendance/pages/AlphaWarningsPage.tsx:58-116`, `PRD/Epic05:891,905`, `PRD/Epic12:226`.

---

### [T12-05] Ambang yang sama tercapai lagi

**Yang dites:** Mencapai ambang yang sama untuk kedua kalinya tidak membuat notifikasi baru.

**Bisa dites sekarang?** Perlu data dulu, yaitu C07 selesai (Siswa 6 = 3 hari Alpha).

**Akun dan perangkat:** Wali, laptop.

**Siapkan data:** Buka `/notifikasi`, pastikan ada satu "Peringatan Dini Alpha (3 Hari)" untuk Siswa 6.

**Langkah testing:**
1. Login Wali, klik menu **Absensi Kelas**, pilih 21 Desember 2026.
2. Pada Siswa 6, klik **Ubah**, pilih **Hadir**, klik **Simpan**. Alpha turun menjadi 2.
3. Klik **Ubah** lagi, pilih **Alpha**, klik **Simpan**. Alpha kembali 3.
4. Buka `/notifikasi`, hitung peringatan Siswa 6.

**Yang harus terlihat:** "Status absensi berhasil diperbarui." dua kali, dan peringatan 3 hari Siswa 6 tetap satu.

**Cara memastikan datanya benar:**

```sql
SELECT count(*) FROM alpha_warning_logs WHERE student_id = 7 AND threshold = 3;
SELECT count(*) FROM notifications WHERE type = 'ALPHA_WARNING' AND message LIKE '%Siswa 6%';
```

Keduanya harus 1.

**Passed kalau:** Jumlahnya tetap satu.

**Failed kalau:** Muncul notifikasi kedua untuk ambang 3.

**Blocked kalau:** C07 belum menghasilkan peringatan.

**Bukti yang diambil:** Screenshot kedua perubahan, Pusat Notifikasi, dan hasil query.

**Sumber:** `BE/repositories/student_attendance_repository.go:782-791`, `FE/features/student-attendance/components/EditAttendanceModal.tsx`, `PRD/Epic12:226`.

---

### [C07] Guru absen sampai peringatan Alpha

**Yang dites:** Ceklis fallback Wali membuat siswa mencapai 3 hari Alpha dan hanya memunculkan satu peringatan.

**Bisa dites sekarang?** Bisa. Siswa 6 sudah 2 hari Alpha, dan pada 21 Des (58) gurunya tidak hadir tanpa pengganti. **Batas terakhir 28 Des**, setelah itu jadwalnya lewat dari 7 hari.

**Akun dan perangkat:** Admin dan Wali, laptop.

**Siapkan data:** Tidak perlu.

**Langkah testing:**
1. Login Admin, buka **Kehadiran Guru**, cari X Demo 21 Des. Pastikan statusnya **Tidak Hadir**.
2. Login Wali, buka **Peringatan Alpha**, pastikan Siswa 6 belum ada di ambang 3.
3. Buka `/attendance/checklist/58?mode=fallback`.
4. Klik **Pilih Semua Hadir**.
5. Ubah **Siswa 4** dan **Siswa 6** menjadi **Alpha**. Siswa 4 untuk T05-07.
6. Klik **Simpan Absensi**.
7. Klik lonceng, lalu buka **Peringatan Alpha**.

**Yang harus terlihat:**
- "Absensi berhasil disimpan."
- Satu notifikasi "Peringatan Dini Alpha (3 Hari)": "Siswa 6 … telah mencapai 3 hari Alpha pada tahun ajaran aktif."
- Tidak ada notifikasi baru untuk Siswa 4, karena 6 hari bukan ambang.

**Cara memastikan datanya benar:**

```sql
SELECT date, is_alpha FROM alpha_daily_summaries WHERE student_id = 7 AND is_alpha ORDER BY date;
SELECT threshold, triggered_at FROM alpha_warning_logs WHERE student_id = 7;
```

Hasilnya tiga tanggal Alpha dan satu baris ambang 3.

**Passed kalau:** Tepat satu peringatan muncul untuk Siswa 6.

**Failed kalau:** Tidak ada peringatan, atau lebih dari satu.

**Blocked kalau:** Dites setelah 28 Des, atau jadwal 58 sudah terisi.

**Bukti yang diambil:** Screenshot status guru, ceklis, notifikasi, dan hasil query.

**Sumber:** `BE/repositories/teacher_attendance_repository.go:143-167`, `BE/services/student_attendance_service.go:208,1607-1714`, `BE/services/notification_service.go:257-275`.

---

## 9. Kelompok E

### [T12-08] Klik notifikasi, termasuk yang datanya dihapus

**Yang dites:** Klik notifikasi membuka datanya. Kalau datanya sudah tidak ada, daftarnya terbuka dengan pesan.

**Bisa dites sekarang?** Perlu data dulu untuk jurnal dan izin yang dihapus, pakai **M7**. Yang lain sudah tersedia.

**Akun dan perangkat:** Guru dan Siswa Inti, laptop. Notifikasi kegiatan hanya dikirim ke siswa dan wali, jadi Guru biasa tidak punya (`BE/services/notification_service.go:312-397`).

**Siapkan data:**
1. Kerjakan bagian normal dulu (langkah 1–4).
2. Jalankan M7, lalu lanjutkan langkah 5–7.

**Langkah testing:**
1. Login Guru, buka `/notifikasi`, klik "Pengingat Pengisian Jurnal Mengajar".
2. Login Siswa Inti, klik notifikasi izin yang disetujui.
3. Login Siswa, klik notifikasi "Tes Kegiatan".
4. Catat halaman yang terbuka.
5. Masih Siswa, klik notifikasi kegiatan 27 Des yang sudah dihapus ("hihu", "anjay", atau "upacara").
6. Login Guru, klik notifikasi jurnal yang diubah M7.
7. Login Siswa Inti, klik notifikasi izin yang diubah M7.

**Yang harus terlihat:**

| Notifikasi | Data masih ada | Data sudah dihapus |
|---|---|---|
| Jurnal | **Jurnal Mengajar**, jadwalnya terbuka | Daftar jurnal dengan "Jadwal ini sudah tidak ada di daftar jurnal Anda" |
| Kegiatan | **Jadwal Kelas** dengan keterangan kegiatan | Jadwal Kelas dengan "Kegiatan ini sudah dibatalkan. Jadwal yang tampil adalah jadwal …" |
| Izin | **Status Pengajuan** dengan rinciannya | Daftar pengajuan dengan "Pengajuan pada notifikasi ini sudah tidak ada" |

**Cara memastikan datanya benar:** `SELECT id, name, date FROM school_activities ORDER BY id;` harus tidak memuat kegiatan di langkah 5. Cek metadata notifikasi dengan SELECT di M7.

**Passed kalau:** Keenam kemungkinan sesuai tabel.

**Failed kalau:** Halaman kosong, error, atau daftar terbuka tanpa pesan.

**Blocked kalau:** Kamu tidak boleh menjalankan SQL. Bagian jurnal dan izin yang dihapus tidak bisa dites.

**Bukti yang diambil:** Satu screenshot untuk setiap kotak tabel.

**Sumber:** `FE/features/notifications/services/notificationService.ts:27-34`, `FE/features/notifications/utils/notification.ts`, `FE/features/reporting/hooks/useJournals.ts:77-97`, `FE/features/schedule/hooks/useTeachingSchedule.ts:116-129`, `FE/features/student-attendance/hooks/useOpenedLeaveRequest.ts:23`, `PRD/Epic12:108`.

---

### [T12-06] Notifikasi ekspor gagal

**Yang dites:** Pengguna menerima notifikasi yang jelas menyatakan ekspornya gagal.

**Bisa dites sekarang?** Perlu data dulu. Pakai **M4** dan **M5**.

**Akun dan perangkat:** Guru, laptop.

**Siapkan data:** Jalankan M4, lalu M5.

**Langkah testing:**
1. Login Guru, klik menu **Rekap** (`/rekap`).
2. Isi periode 14–27 Desember 2026.
3. Klik **Unduh Rekap Gabungan**.
4. Tunggu beberapa detik, klik lonceng, baca notifikasi terbaru.
5. Kembali ke **Rekap**, lihat **Riwayat Export**.
6. **Kembalikan M5.**

**Yang harus terlihat:**
- Judul "Proses Export Gagal".
- Pesan "Export laporan (…) gagal diproses (…)."
- Riwayat Export berstatus **Gagal**.

Perbedaan kata: PRD menulis "Export gagal diproses, silakan coba lagi." (`PRD/Epic12:416`). Di BE ajakan "silakan coba lagi" tidak ada di notifikasi. Catat perbedaannya.

**Cara memastikan datanya benar:**

```sql
SELECT id, status, error_message FROM export_jobs ORDER BY id DESC LIMIT 1;
SELECT type, title, message FROM notifications WHERE type = 'EXPORT_FAILED' ORDER BY created_at DESC LIMIT 1;
```

**Passed kalau:** Notifikasi menyatakan gagal dan tidak ada berkas terunduh.

**Failed kalau:** Tidak ada notifikasi, atau isinya menyatakan berhasil.

**Blocked kalau:** Berkas langsung terunduh (M4 belum aktif), atau ekspor tetap berhasil (M5 belum benar).

**Bukti yang diambil:** Screenshot notifikasi, Riwayat Export, dan hasil query.

**Sumber:** `BE/services/reporting_service.go:293-371`, `BE/services/notification_service.go:445-483`, `FE/features/reporting/components/ExportHistory.tsx:38`, `PRD/Epic12:394-452`.

---

### [T11-06] Notifikasi ekspor kedaluwarsa

**Yang dites:** Tautan lebih dari 24 jam menampilkan banner, tidak mengunduh berkas, dan bannernya bisa ditutup.

**Bisa dites sekarang?** Perlu data dulu. Pakai **M4** dan **M6**, atau pakai ekspor C05 setelah 24 jam.

**Akun dan perangkat:** Admin, laptop.

**Siapkan data:**
1. Dengan M4 aktif, lakukan ekspor sebagai Admin sampai muncul "File Export Siap Diunduh". Hasil C05 boleh dipakai.
2. Jalankan M6, cara 2 lebih disarankan.

**Langkah testing:**
1. Login Admin, buka folder Unduhan, catat berkas terakhir.
2. Klik lonceng, klik notifikasi ekspor tadi.
3. Baca banner di Rekap Terpadu.
4. Periksa folder Unduhan.
5. Klik **Tutup** pada banner.
6. Muat ulang halaman.

**Yang harus terlihat:**
- "Link unduh sudah kedaluwarsa, silakan export ulang".
- Tidak ada berkas baru.
- Banner hilang setelah ditutup.

**Cara memastikan datanya benar:** Di Network, permintaan `…/download` berstatus **410**.

```sql
SELECT id, status, expires_at, expires_at < now() AS kedaluwarsa FROM export_jobs ORDER BY id DESC LIMIT 1;
```

Dengan M6 cara 1, `kedaluwarsa` tetap `f`, tetapi jawabannya tetap 410.

**Passed kalau:** Banner tampil dengan teks itu, tidak ada unduhan, dan banner bisa ditutup.

**Failed kalau:** Berkas terunduh, pesannya beda, atau banner tidak hilang.

**Blocked kalau:** Tidak ada notifikasi ekspor (M4 belum aktif).

**Bukti yang diambil:** Screenshot banner, status 410, dan halaman setelah banner ditutup.

**Sumber:** `FE/features/reporting/utils/report.ts:55-56`, `FE/features/reporting/Reports.tsx:60-62`, `FE/features/notifications/hooks/useNotifications.ts:83-96`, `BE/services/reporting_service.go:26,427-466`, `BE/utils/apperror.go:213`, `PRD/Epic11:83`.

---

## 10. Kemungkinan Blocked

Ini perkiraan sebelum dicoba, bukan hasil tes.

| ID | Alasan | Cara menghindari |
|---|---|---|
| T05-13 | Bagian "dua jadwal hari ini" tidak tampil pada hari Minggu | Selesaikan 28–31 Des |
| T05-08 | "Kemarin" persis belum punya ceklis guru | Selesaikan 28 Des |
| T05-16, C04, T05-17 | Hanya sebelum 09.00 | M2 |
| T05-06, T05-07 | Jadwal H-7 belum ada | M3 |
| C07, T12-05 | Jadwal 58 lewat batas setelah 28 Des | Kerjakan paling lambat 28 Des |
| T08-02 | Tab "Rekap Absensi" dan kategori kegiatan tidak ada untuk Wali | Pakai jalur pengganti dan catat perbedaannya |
| C05, T11-06, T12-06 | Ekspor kecil tidak mengirim notifikasi | M4 |
| T12-06 | Ekspor gagal tidak bisa dibuat lewat tombol | M5 |
| T12-08 | Jurnal dan izin tidak bisa dihapus lewat aplikasi | M7 |

---

## 11. Perlu ditanyakan

1. **C03:** apakah "ganti guru satu jadwal" berarti lewat Kehadiran Guru atau Daftar Jadwal? Lewat Daftar Jadwal, guru asal kehilangan akses jurnal (`BE/services/schedule_service.go:238-434`), padahal PRD Epic 7 meminta tetap bisa membaca.
2. **T05-06 dan C07:** apakah Wali memang harus punya tombol fallback? PRD memintanya, di FE tidak ditemukan.
3. **T08-02:** apakah Riwayat Kegiatan Kelas diterima sebagai pengganti tab Rekap Absensi?
4. **T08-01:** setelah izin disetujui pada kegiatan lampau, apakah siswa lain yang belum diabsen memang boleh hilang dari daftar?
5. **T12-06:** apakah kalimat notifikasi harus persis seperti PRD?
6. **Kegiatan dibatalkan:** kode notifikasi pembatalan mencari kegiatannya setelah dihapus (`BE/services/school_activity_service.go:224-230`), jadi kemungkinan tidak pernah terkirim. PRD memintanya (`PRD/Epic12:280`). Perlu dites terpisah.
7. **Siswa Inti:** ada notifikasi penetapan Siswa Inti untuk siswa@example.com pada 27 Des. Pastikan siapa Siswa Inti X Demo sekarang, terutama kalau butuh Generate QR.
