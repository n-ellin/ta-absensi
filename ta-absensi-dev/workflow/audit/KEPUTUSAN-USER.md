# Keputusan user, epic 01 sampai 05

Jawaban user (24 Des 2026) untuk pertanyaan di laporan section. Mengalahkan bagian "Pertanyaan untuk user" di laporan, dan prompt lain.

**Status (24 Des 2026, malam):**

- **Selesai:** 1, 2 (OTP 6 karakter, batas salah 5 kali), 3, 4, 5, 7, 9, 10, 13, 15 sampai 21, dan 23. Item "Profil" di menu profil (10) tidak dipasang karena halamannya belum ada.
- **Sebagian:** 6 (guru selesai, wali menunggu `KEKURANGAN-BE.md` 58). Nomor 8 selesai 27 Des 2026.
- **Tetap seperti kode:** 11, 12, 14, dan 22.
- **Menunggu backend:** sesi tetap aman saat halaman ditutup di tengah pembaruan token (`KEKURANGAN-BE.md` 59), dan absensi kelas perwalian yang juga diajar di tab "Kelas yang Diajar" (60).

| No | Temuan | Keputusan |
|---|---|---|
| 1 | 01 bagian G | Satu Chrome = satu akun, sesi dibagi lewat localStorage (`e-absensi-auth`, sudah ada). Tab lain memakai token terbaru dari localStorage; refresh bergiliran antar tab; keluar hanya kalau token ditolak, bukan karena jaringan |
| 2 | 01-21 | Ikut Figma (kotak merah, sisa percobaan, kirim ulang). Panjang 6 (sudah dikerjakan, 6747b12). Batas salah 5 kali sesuai backend dan PRD, sisa percobaan dari `attempts_remaining` server, bukan angka 3 di kode |
| 3 | 02-06 | Tombol terkunci, "Menyimpan..." |
| 4 | 02-07, 02-34, 02-39, 03-04 | Tampilkan sebab penolakan server |
| 5 | 04 no. 1 | BERUBAH, ikut PRD Epic 4 baris 538 dan 615: "Ubah" di baris kegiatan tetap ada dan membuka form ubah kegiatan (`PATCH /school-activities/{id}`) |
| 6 | 04-15, 05-03, 05-35 | Guru: "Absen Sekarang" tampil hanya setelah guru konfirmasi hadir (PRD Epic 5 baris 112). Wali: "Absen Sekarang (Guru Tidak Hadir)" |
| 7 | 05-32 | BERUBAH, ikut PRD Epic 5 baris 112-118: tanpa izin = kosong dan guru wajib mengisi; izin disetujui = izin/sakit; ditolak = Alpha; semua bisa diganti; "Pilih Semua Hadir" hanya mengisi yang kosong. Server mengirim "hadir" untuk siswa tanpa catatan, jadi FE menganggap kosong kalau `attendance_id` dan `source` tidak ada |
| 8 | 04-37, 04-44 | Tahun ajaran, sumber, status absensi dari server |
| 9 | 04-17 | Konfirmasi sebelum mengubah status hari libur |
| 10 | 01-29, 01-30, 01-31 | Disetujui: ikut Figma. Commit terpisah, cek 7 peran di 1440 dan 390 |
| 11 | 01-33 | Banner di login |
| 12 | 01-32 | Tetap keluar dari perangkat walau server gagal |
| 13 | 01-09, 01-22, 01-28 | Ikut Figma: tombol nonaktif |
| 14 | 01-04, 01-06 | Ikut kode |
| 15 | 02-01, 03-05 | Satu kartu "Akses ditolak", "Kembali ke Beranda" |
| 16 | 02-11, 02-20, 02-28, 03-37 | Satu tampilan memuat/kosong/gagal; memuat memakai skeleton |
| 17 | 05-36 | Kartu di HP |
| 18 | 04-14, 04-16, 05-34 | Tab guru + wali, kartu belum punya kelas/jadwal |
| 19 | 05-30, 05-37 | Buat kalender bulan dan kotak unggah (seret file, Kamera/Galeri di HP) sesuai Figma |
| 20 | 02-24, 02-45, 03-31 | Ikut Figma: tooltip, panel samping, dialog dan toggle memakai komponen bersama |
| 21 | 03-22, 03-28, 03-29 | Ikut Figma |
| 22 | 03-13, 03-38, 04-36 | Ikut kode; tanpa "Menu gabungan"; "Hapus" di pola dipertahankan |
| 23 | Figma 3223:147431 | Boleh dirapikan di Figma (hanya kotak ini, buat titik pemulihan dulu) |

## Tambahan dari section 12

Disetujui user. **Selesai dikerjakan 24 Des 2026** (`sections/section-12.md` bagian H).

| No | Temuan | Keputusan |
|---|---|---|
| 24 | 12, pertanyaan 1 | **Selesai.** Klik notifikasi jurnal, kegiatan, dan izin langsung membuka data yang dimaksud, bukan hanya daftarnya. Kalau datanya sudah tidak ada atau tidak boleh dilihat, daftarnya tetap terbuka dengan pesan |
| 25 | 12-02 (E12-19) | **Selesai.** Tautan unduhan kedaluwarsa tampil sebagai banner di halaman rekap seperti Figma, bukan toast |

## Tambahan dari section 13

| No | Temuan | Keputusan |
|---|---|---|
| 29 | 13-04 | Log Aktivitas mengikuti backend: semua catatan tampil, tidak dibatasi 30 hari. Kode sudah begitu. Tulisan "Menampilkan 30 hari terakhir" sudah dihapus di Figma (14 frame) |

## Tambahan dari section 14

Selesai dikerjakan 24 Des 2026.

| No | Temuan | Keputusan |
|---|---|---|
| 26 | 14-20 | Kartu "Absensi Bulan Ini" siswa dipertahankan, dan ditambahkan ke Figma (20 frame siswa dan siswa inti) |
| 27 | 14-22 | Jam yang belum mulai tidak dihitung "Belum Konfirmasi". Di dashboard guru tertulis "Belum Mulai", dan badge itu sudah ada di Figma (3223:412335, 416383). Angka di dashboard admin dan waka sudah diperbaiki backend (KEKURANGAN-BE 36) |
| 28 | 14-21 | Catatan QR menjadi "Gunakan kamera ponsel untuk memindai QR di kelas.", Figma sudah disamakan (10 teks). Scan lewat browser HP tetap jalan |

## Tambahan 27 Des 2026

| No | Temuan | Keputusan |
|---|---|---|
| 30 | `KEKURANGAN-BE.md` 15 | Siswa inti melihat semua surat teman sekelas. Siswa biasa hanya melihat suratnya sendiri, lewat menu "Surat Diunggah" (akses halaman dibuka atas izin user). Mengalahkan PRD Epic 5 baris 737 dan 745. Ditegaskan lagi user setelah PRD revisi; PRD F5.8 yang perlu disesuaikan |
| 31 | PRD revisi, QR | Generate QR di web dipertahankan (keputusan lama), walau PRD revisi menulis hanya di Mobile |

## Tambahan setelah dicek ke PRD

- Batas salah OTP 5 kali: backend, PRD, dan frontend sudah 5.
- PRD yang perlu diubah user: OTP 8 menjadi 6 karakter (Epic 1 F1.6, PRD Utama), dan tombol "Absen Sekarang" untuk guru (Epic 4 baris 435).
- Surat yang terlihat guru mapel sudah dibatasi backend (`KEKURANGAN-BE.md` 16). Untuk siswa inti lihat keputusan 30.
- Daftar lengkap beda Figma dan FE: `BEDA-FIGMA-FE.md`.

## Urutan pengerjaan yang disarankan

1. Login, OTP, sesi antar tab: nomor 1, 2, 13. Muat halaman yang terputus sebelum token baru tersimpan tetap butuh masa tenggang backend.
2. Akun dan data master: nomor 3, 4, 20, 21.
3. Jadwal dan absensi: nomor 5, 6, 7, 8, 9, 18, 19.
4. `MainLayout`: nomor 10, commit terpisah.
5. Tampilan bersama: nomor 15, 16, 17.
6. Figma: nomor 23.

Nomor 11, 12, 14, dan 22 berarti tetap seperti kode sekarang.
