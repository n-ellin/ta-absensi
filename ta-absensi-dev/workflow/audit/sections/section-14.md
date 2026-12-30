# Section 14 · Dashboard

- Mode: `full`. Subsection 14.1 s.d. 14.9. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): teks dan susunan 14.1 s.d. 14.9, gambar 10 frame, ukuran lengkap frame default tiap peran.
- Semua permintaan tulis dan unduhan dicegat sejak awal skrip. Tidak ada data yang diubah.
- `section-14-opencode.md` dipakai sebagai bahan; setiap temuannya dicek ulang (bagian F).
- PRD tidak dicocokkan (urutan kerja di `LANJUTAN.md`).

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 14.1 admin | Complete | Minor | Partial | 14-22, 14-14 (backend) |
| 14.2 waka kesiswaan | Complete | Minor | Partial | 14-14 (backend) |
| 14.3 guru mata pelajaran | Complete | Minor | Working | 14-11 sebagian (backend) |
| 14.4 siswa inti | Complete | Minor | Working | 14-20, 14-21 (tanya user) |
| 14.5 siswa | Complete | Minor | Working | 14-20 (tanya user) |
| 14.6 waka kurikulum | Complete | Minor | Partial | 14-22, 14-14 (backend) |
| 14.7 wali kelas | Complete | Minor | Working | - |
| 14.8 mobile | Complete | Minor | Working | - |
| 14.9 multi-role | Complete | Minor | Working | - |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/dashboard/`. Nomor baris adalah posisi sebelum perbaikan.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 14-01 | Kartu guru, wali, siswa 3223:412335, 415016, 413146, 413775 | Kelengkapan | Jurnal Belum Diisi, Scan QR, status konfirmasi per jam, Perlu Ditinjau, Kegiatan Sekolah dengan progres, Status Izin/Sakit Sekelas, Generate QR | Akun asli hanya melihat daftar teks jadwal dan kegiatan. Kartu sesuai Figma sudah ada di kode tetapi hanya untuk akun demo, isinya angka tetap | Critical | `pages/DashboardPage.tsx:27` | Fixed | Semua kartu tampil dari data server. Komponen yang sama dipakai akun demo dengan data contoh terpisah |
| 14-02 | Gagal terisolasi 3223:411766, 412912, 414274, 415632 | Alur | Satu kartu gagal, kartu lain tetap | Server 500 atau koneksi putus di satu permintaan melempar seluruh halaman ke `/error/500` | High | `src/core/api/api.ts:56` | Fixed | 500 dan koneksi putus hanya mengubah kartu yang gagal; halaman tetap di `/dashboard` |
| 14-03 | Menu akses cepat dan Pintasan 3223:411104, 411115, 413146, 415016 | Tautan | Membuka halaman | "Jadwal & Hari Libur", "Absensi Siswa", "Absensi Kelas", "Ajukan Izin/Sakit", "Riwayat Absensi", "Unggah Surat" membuka kotak "Dalam Pengembangan" | High | `data.ts:25` | Fixed | Semua membuka halamannya; 7 peran diklik satu per satu, tidak ada yang ditolak |
| 14-04 | Jadwal dan kegiatan, semua peran | Gagal | "Gagal memuat" + "Coba Lagi" | Galat ditelan (`catch(() => {})`), kartunya hilang tanpa pesan. Kosong juga tidak punya pesan | High | `components/DashboardSummary.tsx:77` | Fixed | "Gagal memuat" + "Coba Lagi" per kartu, dan pesan kosong sesuai Figma |
| 14-05 | Kegiatan hari ini, guru, wali, siswa | Data | Kegiatan milik kelasnya | Kegiatan kelas lain ikut tampil: siswa dan wali X Uji 1 melihat "Latihan Upacara" milik X Uji 2 | High | `components/DashboardSummary.tsx:79` | Fixed | Hanya kegiatan kelas sendiri (guru: kelas yang diajar hari ini) |
| 14-06 | Akun beberapa peran 3223:419048, 419496, 419944, 418765 | Susunan | Satu bagian berjudul per peran | Tidak ada pembagian; jadwal guru dan jadwal kelas wali tercampur | High | `components/DashboardSummary.tsx:96` | Fixed | Bagian per peran, satu "Pintasan" di bawah; jadwal guru disaring ke miliknya. Diuji dengan peran login tiruan |
| 14-07 | Belum punya kelas 3223:414173; wali belum ditugaskan 3223:415418 | Keadaan | "Anda belum tergabung di kelas manapun"; "Anda belum ditugaskan sebagai wali kelas" | Tidak ada pesan pada akun asli | High | `components/DashboardSummary.tsx:96` | Fixed | Pesan sesuai Figma. Diuji dengan daftar kelas tiruan yang kosong |
| 14-08 | Kartu angka 3223:411034, 411049, 411064 | Kelengkapan | Ikon, pill status (0 = "Aman"), tautan | Hanya judul dan angka | High | `components/DashboardSummary.tsx:113` | Fixed | Kartu 361 × 177, radius 18, ikon 42, angka 36, pill, tautan |
| 14-09 | Tautan kartu angka 3223:411045, 411060, 411075 | Angka tujuan | Angka hari ini | Kehadiran Guru dan Kegiatan Sekolah terbuka pada bulan berjalan, jadi isinya tidak sama dengan angka di kartu | Medium | `../teacher-attendance/hooks/useAdminAttendance.ts:31`, `../schedule/hooks/useSchoolActivities.ts:21` | Fixed | Ketiga halaman terbuka pada 24 Des 2026. Kegiatan 2 = 2; Alpha 0 = 0. Kehadiran guru 4 = 3 baris Tidak Hadir + 1 jam yang belum tercatat (tidak tampil di tabel tujuan) |
| 14-10 | Sapaan 3223:411023, 411025 | Teks | "Selamat pagi, Dedi", tanggal hari ini | "Selamat datang, Admin Uji", tanpa tanggal | Medium | `components/DashboardSummary.tsx:104` | Fixed | "Selamat malam, Admin" dan "Kamis, 24 Desember 2026" |
| 14-11 | Pill tahun ajaran 3223:411030 | Kelengkapan | "TA 2026/2027 · Semester 1" (desktop saja) | Tidak ada | Medium | `components/DashboardSummary.tsx:104` | Partial | Tampil 201 × 34, disembunyikan di 390. Guru tanpa kelas tidak melihatnya (KEKURANGAN-BE 37) |
| 14-12 | Banner hari libur 3223:411217 | Susunan, teks | Di atas sapaan, ikon, "Hari Libur: ..." | Di bawah sapaan, tanpa ikon, "Hari libur: ..." | Medium | `components/DashboardSummary.tsx:111` | Fixed | Di atas sapaan, tinggi 46, ikon, "Hari Libur: Libur Semester Ganjil" (respons tiruan) |
| 14-13 | Memuat 3223:411394, 415243 | Keadaan | Skeleton per kartu | Teks "Memuat ringkasan…", kartu lain muncul tiba-tiba | Medium | `components/DashboardSummary.tsx:110` | Fixed | Skeleton per kartu; judul dan ikon tetap |
| 14-14 | Gagal kartu angka 3223:411816 | Keadaan | "–", ikon, "Muat ulang" di kartu yang gagal | Satu baris teks polos untuk seluruh halaman | Medium | `components/DashboardSummary.tsx:107` | Partial | Tampilan sama, tetapi ketiga kartu gagal bersama karena satu permintaan (KEKURANGAN-BE 38) |
| 14-15 | Daftar kegiatan di dashboard staf 3223:411021 | Kelebihan | Tidak ada | Kartu daftar kegiatan, isinya sama dengan halaman Kegiatan Sekolah | Medium | `components/DashboardSummary.tsx:129` | Fixed | Dihapus; isinya ada di Kegiatan Sekolah |
| 14-16 | Teks 3223:411036, 411079 | Teks | "Siswa Alpha Hari Ini", "Menu akses cepat", jam "07.00–08.30", "Guru Mapel" | "Siswa alpa hari ini", "Pintasan", "10:34", "Guru Mata Pelajaran" | Low | `components/DashboardSummary.tsx:11`, `:133` | Fixed | Sama dengan Figma |
| 14-17 | Tanggal "hari ini", siswa dan guru | Data | Hari ini di WIB | Diambil dari zona waktu perangkat | Medium | `components/DashboardSummary.tsx:67` | Fixed | Tanggal WIB; dicoba pada zona waktu UTC+14, permintaan tetap 2026-12-24 |
| 14-18 | "Riwayat Kegiatan Kelas", wali 3223:415016 | Tautan | Riwayat kegiatan kelas | Membuka `/kegiatan-sekolah`, bukan `/kegiatan-sekolah/riwayat` | Low | `data.ts:127` | Fixed | `/kegiatan-sekolah/riwayat` |
| 14-19 | Gaya halaman 3223:411022, 411034, 411081, 412335 | Gaya | Sapaan gelap bergradasi radius 20, judul 28; kartu radius 18, padding 20; menu radius 16; badge bulat; tombol 32/36, M 44 | Sapaan putih radius 12, judul 26; kartu radius 12, padding 18 20; badge radius 6 | Medium | `dashboard.css:63` | Fixed | 1440: sapaan 1116 × 128 r20, judul 28/600, menu 210 × 119 r16, jadwal 65 per baris, kartu 736/364 dan 400/700, kegiatan 658 × 67. M: sapaan 358 × 111, menu 358 × 71, tombol 44 |
| 14-20 | Ringkasan bulan ini, siswa | Kelebihan | Tidak ada | Empat kartu Hadir, Sakit, Izin, Alpa bulan ini. Jumlah sebulan ini tidak ada di halaman lain | Medium | `components/DashboardSummary.tsx:117` | Fixed | Kartu "Absensi Bulan Ini" dipertahankan; Figma ditambah di 20 frame |
| 14-21 | Catatan kamera QR 3223:412335, 413146 | Teks | "Pemindaian kamera QR diutamakan di aplikasi Mobile" | Tidak ada pada akun asli. Aplikasi Mobile tidak ada, HP memakai web yang sama | Low | `components/Schedule.tsx:102` | Fixed | Kalimat dipakai di kode dan di 10 teks Figma. Kamera menyala di browser Android dan iPhone (tiruan) |
| 14-22 | "Guru Belum Konfirmasi Kehadiran", admin dan waka kurikulum 3223:411049 | Data | Jumlah guru | Server menghitung jam pelajaran, bukan guru, termasuk yang sudah tercatat tidak hadir dan yang belum mulai | Medium | backend `services/dashboard_service.go:83` | Open (backend) | Tidak diubah (KEKURANGAN-BE 36) |
| 14-23 | `DashboardSummary` | SOP | - | Komponen mengambil API langsung dan menyimpan logika | Medium | `components/DashboardSummary.tsx:55` | Fixed | Dihapus; API di `services/`, state di `hooks/`, halaman hanya menyusun |

## C. Perubahan kode

| File | Change | Reason |
|---|---|---|
| `services/dashboardService.ts` (baru) | Semua pengambilan data kartu, penyaringan per guru dan kelas | 14-01, 14-05, 14-06, 14-23 |
| `services/demoDashboard.ts` (baru) | Data contoh akun demo, dipindah dari komponen | 14-01 |
| `hooks/useDashboard.ts` | Muat per kartu, tanggal WIB, susunan peran dan pintasan | 14-02, 14-06, 14-07, 14-17 |
| `pages/DashboardPage.tsx`, `components/*.tsx` | Satu tampilan untuk akun asli dan demo | 14-01, 14-08, 14-10 s.d. 14-14 |
| `components/DashboardSummary.tsx` | Dihapus | 14-15, 14-23 |
| `data.ts`, `types/index.ts` | Tujuan menu, ikon, tipe | 14-03, 14-18 |
| `dashboard.css` | Ukuran, warna, HP | 14-19 |
| `src/core/api/api.ts` | `dashboard` masuk `INLINE_ERROR_PAGES`; blok `error:returnTo` milik pihak lain | 14-02 |
| `useAdminAttendance.ts`, `useSchoolActivities.ts`, `useAttendanceListPage.ts` | Terbuka pada hari ini atau status Alpha kalau datang dari kartu Beranda; dari menu tetap seperti semula | 14-09 |

## D. Kepatuhan

| Rule | File | Pass / Fail | Note |
|---|---|---|---|
| Halaman tanpa state dan API | `pages/DashboardPage.tsx` | Pass | |
| API di service, logika di hook | `services/`, `hooks/` | Pass | |
| `src/components/`, `src/styles/`, `MainLayout`, `reporting/shared.tsx` tidak diubah | - | Pass | `useData` dipakai apa adanya |
| Tombol "Absen Sekarang" jam pelajaran dan status awal ceklis | - | Pass | Tidak dikerjakan (KEPUTUSAN-USER 6 dan 7). Tombol di kartu wali adalah absensi kegiatan |

## E. Regresi

- Build lulus. Lint 56 peringatan (batas 57). Tipe 11 galat (batas 11), tidak ada di dashboard.
- Akun asli: 10 akun pada 1440 dan 3 akun pada 390, tanpa geser ke samping dan tanpa galat konsol di Beranda. "Isi Jurnal" langsung membuka form jam yang dipilih. "Coba Lagi" memulihkan kartu.
- Dengan respons tiruan: libur, nol, memuat, gagal per kartu, koneksi putus, tanpa kelas, wali belum ditugaskan, QR aktif dan gagal.
- Akun beberapa peran: panduan uji tidak punya akun guru + wali atau admin + guru, jadi peran di respons login ditiru (wali + guru, admin + guru, waka kurikulum + wali, waka kesiswaan + guru; dua di antaranya juga di HP). Data peran kedua ikut ditiru atau ditolak server. `waka.sis-kur` dan `siswa-inti` memakai akun asli.
- Akun demo dimatikan di pengaturan ini (`VITE_AUTH_DEMO=false`); tampilannya dicek dengan token tiruan.
- Tidak ada permintaan tulis atau unduhan yang keluar.

## F. Temuan OpenCode

| ID | Benar | Alasan |
|---|---|---|
| OC-14-01 | Ya | Sama dengan 14-03 |
| OC-14-02 | Ya | Bagian dari 14-08 (tautan) |
| OC-14-03 | Ya | Bagian dari 14-08 (pill) |
| OC-14-04 | Ya | Bagian dari 14-08 dan 14-16 |
| OC-14-05 | Ya | Sama dengan 14-10 |
| OC-14-06 | Ya | Sama dengan 14-11. Sumbernya `/classes`, karena `/academic-years` menolak sebagian besar peran |
| OC-14-07 | Ya | Sama dengan 14-12 |
| OC-14-08 | Ya | Bagian dari 14-19 |
| OC-14-09 | Ya | Bagian dari 14-16 |
| OC-14-10 | Ya | Sama dengan 14-15 |
| OC-14-11 | Ya | Sama dengan 14-13 |
| OC-14-12 | Sebagian | Satu permintaan untuk tiga angka benar. Yang terlewat: galat 500 memindahkan seluruh halaman ke `/error/500` (14-02) |
| OC-14-13 | Ya | Bagian dari 14-19 |

OpenCode baru memeriksa 14.1, jadi 14-01, 14-05, 14-06, dan 14-07 tidak ada di laporannya.

## G. Belum dicek

- Akun rangkap guru + wali dan admin + guru dengan data server asli.
- Kartu Generate QR saat jam pelajaran benar-benar berjalan (diuji malam hari, memakai respons tiruan).
- Hari libur dengan data server asli.

## H. Pertanyaan untuk user

Semua dijawab user (24 Des 2026), lihat KEPUTUSAN-USER 26 sampai 28.

1. **Kartu "Absensi Bulan Ini".** Dipertahankan. Di Figma ditambahkan ke semua frame siswa dan siswa inti, 1440 dan 390.
2. **Jam yang belum mulai.** Di dashboard guru tertulis "Belum Mulai" (`services/dashboardService.ts`). Diuji pukul 11.00 dan 15.50 dengan catatan kehadiran tiruan yang kosong.
3. **Catatan kamera.** Disetujui, Figma disamakan. Titik pemulihan Figma: "Sebelum kartu Absensi Bulan Ini dan catatan scan QR (Epic 14)".
