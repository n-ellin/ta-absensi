# Daftar perubahan audit Figma

Semua perubahan dari tiap section dalam satu file. Diperbarui setiap section selesai. Temuan dan pertanyaan lengkap ada di laporan masing-masing section. Data yang belum dikirim backend: [KEKURANGAN-BE.md](KEKURANGAN-BE.md).

| Section | Nama | Jumlah commit | Rincian |
|---|---|---|---|
| 01 | Authentication & Account | 2 | [laporan](sections/section-01.md) |
| 02 | User & Role Management | 3 | [laporan](sections/section-02.md) |
| 03 | Master Data Management | 3 | [laporan](sections/section-03.md) |
| 04 | Schedule Management | 2 | [laporan](sections/section-04.md) |
| 05 | Student Attendance | 1 | [laporan](sections/section-05.md) |
| 06 | Teacher Attendance & QR | 2 | [laporan](sections/section-06.md) |
| 07 | | 07.7 wali kelas | Complete | Matches | Working | - | | 2 | [laporan](sections/section-07.md) |
| 08 | # Section 08 · Absensi Kegiatan Sekolah | 2 | [laporan](sections/section-08.md) |
| 09 | # Section 09 · Manajemen Wali Kelas dan Kelas | 2 | [laporan](sections/section-09.md) |
| 10 | # Section 10 · Migrasi Tahun Ajaran | 2 | [laporan](sections/section-10.md) |
| 11 | # Section 11 · Laporan Absensi dan Jurnal | 2 | [laporan](sections/section-11.md) |
| 12 | # Section 12 · Notifikasi | 3 | [laporan](sections/section-12.md) |
| 13 | # Section 13 · Log Aktivitas | 2 | [laporan](sections/section-13.md) |
| 14 | # Section 14 · Dashboard | 2 | [laporan](sections/section-14.md) |

## Berlaku untuk semua section

- `src/components/` dan `src/styles/` tidak diubah, kecuali gaya Alert `danger` di `src/components/ui/fields.css` dan lebar modal di `src/components/ui/Modal/Modal.css` (`7ea539c`). Komponen baru: `NotePopover` dan `FilterSheet`.
- Langkah foundation (`1270dd0`) sudah dibatalkan seluruhnya di `b54cfa2`: komponen di kode menjadi acuan.

## Section 01: Authentication & Account

**Commit**

- `508ed8a` fix(ui): beri style Figma pada Alert danger (23 Dec 20.39)
- `bef82f9` fix(auth): samakan tata letak section 01 dengan Figma (23 Dec 20.39)

**File yang diubah**

| File | Change | Reason |
|---|---|---|
| `src/features/auth/components/LoginForm.tsx` | Elemen per state, urutan catatan | 01-01 s.d. 01-03 |
| `src/features/auth/components/RegisterForm.tsx` | Sembunyikan elemen saat loading | 01-05 |
| `src/features/auth/components/CompleteGoogleProfileForm.tsx` | Syarat tampil tautan/tombol | 01-07, 01-08 |
| `src/features/auth/components/PasswordStrength.tsx` | Jarak baris 6, line-height 20 | 01-20 |
| `src/features/password/components/ForgotPasswordForm.tsx` | Alert di atas field, tautan kembali, ikon, `locked`, Alert warning | 01-10 s.d. 01-15, 01-25, 01-26 |
| `src/features/password/components/VerifyOtpForm.tsx` | Info satu baris, Alert, tombol kirim ulang di HP | 01-16 s.d. 01-19, 01-27 |
| `src/features/password/components/ResetPasswordForm.tsx` | Jarak daftar kekuatan | 01-20 |
| `src/features/password/components/ResetPasswordSuccess.tsx`, `config/passwordFlow.ts`, `schemas/forgotPasswordSchema.ts` | Teks | 01-15, 01-23 |
| `src/features/password/components/AuthFormHeader.tsx`, `PasswordLayout.tsx`, `PasswordLayout.css` | Urutan logo, perataan, jarak | 01-11 s.d. 01-14, 01-16, 01-23, 01-24 |
| `src/features/password/pages/ResetPasswordPage.tsx` | Pakai komponen `Alert` | 01-27 |

Tidak ada komponen bersama baru. `PasswordStrength` dipakai `RegisterForm` dan `ResetPasswordForm`; keduanya dirender ulang.

**Alert danger**

- File: `src/components/ui/fields.css`. Penyebab: `Alert.tsx` memakai kelas `ui-banner--danger`, sedangkan CSS hanya punya `ui-banner--error`, jadi varian ini tidak punya warna.
- Acuan: Figma 1769:26103 "Banner Error". Token tidak berubah.

| Varian (sama di 1440 dan 390) | Latar | Border | Teks | Padding | Ikon |
|---|---|---|---|---|---|
| danger | #f4e7e7 | #e5c5c5 | #a05252 | 14 | 20 |
| info | #e9eef2 | #c9d5df | #5c718a | 12/16 | 16 |
| success | #e8f0eb | #c5d9cb | #4f7a64 | 12/16 | 16 |
| warning | #f4ede3 | #e5d4b9 | #a47745 | 12/16 | 16 |

- Aturan CSS info, success, warning, dan holiday tidak disentuh (holiday tidak diukur).
- Dirender di login, daftar, Google, lupa, ganti, dan `/leave-requests/status`. Pemakaian lain hanya didaftar, belum dirender: `StateBox`, `ActivityLogFilterBar`, master-data `common.tsx`, `TahunAjaran`, `JournalModals`, `AttendanceStatusChips`, `AttendanceChecklistPage`, `AttendanceListPage`, `AttendanceRecapPage`, `LeaveRequestReviewPage`, `LeaveRequestSubmitPage`, `MyAttendancePage`, `PermissionLetterPage`, `ConfirmPage`, `HistoryPage`, `TeachingSchedulePage`.
- Beda yang disengaja: line-height teks tetap 20 dari komponen (Figma 16,25). Banyak frame section 01 memakai radius 8 dan ikon 18; yang diikuti komponen design system (12 dan 20).

## Section 02: User & Role Management

**Commit**

- `a7a1b38` fix(accounts): samakan tata letak section 02 dengan Figma (23 Dec 21.17)
- `84465e8` fix(master-data): tampilkan state gagal server, perbaiki mapel guru, dan samakan /kelas dengan section 03 (24 Dec 02.13)
- `30437fb` fix(accounts): pakai tanggal arsip dari backend (24 Dec 14.36)

**File yang diubah**

Semua di `src/features/accounts/`. Tidak ada file di `src/components/` dan `src/styles/` yang diubah.

| File | Change | Reason |
|---|---|---|
| `accounts.css` | Jarak form, daftar, kartu, dan panel; garis kepala hanya di kartu; kotak NISN; dialog rata tengah; aturan mati (`.ac-filter`, `.ac-menu`) dihapus | 02-04, 13, 16, 18, 22, 23, 25, 26, 30, 36, 40 s.d. 44 |
| `components/AccountDialogs.tsx` | `Alert`, `ErrorText`, dan `Dropdown error` menggantikan kotak lokal; gembok, NISN, centang surel, tombol pengganti saat akun punya riwayat | 02-08, 27, 29, 31 s.d. 33, 36 s.d. 38, 40, 41, 43 |
| `components/Dialog.tsx` | Ikon X, opsi rata tengah, avatar inisial dipakai bersama | 02-19, 40, 44 |
| `components/Roles.tsx` | Deskripsi peran dihapus, gembok pada Admin sendiri | 02-02, 43 |
| `hooks/useAccountActions.ts` | Menandai dua pesan validasi supaya tampil di tempatnya; syarat dan isi pesan tetap | 02-29, 31 |
| `hooks/useAccountForm.ts` | Teks surel terdaftar disamakan | 02-05 |
| `pages/AccountDetail.tsx` | Kotak NISN, ikon arsip dan peran | 02-22, 23, 27 |
| `pages/AccountForm.tsx` | Judul, urutan pesan, syarat peringatan, `Alert`, isi dialog surel | 02-03, 08, 15, 17, 19 |
| `services/accountService.ts`, `types/index.ts`, `data.ts`, `pages/AccountDetail.tsx` | Tanggal arsip dari `archived_at`, format sama dengan tanggal nonaktif | 02-21 |
| `pages/AccountList.tsx` | Badge Arsip di kolom Status, satu teks kosong | 02-09, 10 |

## Section 03: Master Data Management

**Commit**

- `05e31a9` fix(master-data): perbaiki pagination dan samakan tata letak section 03 dengan Figma (23 Dec 22.10)
- `84465e8` fix(master-data): tampilkan state gagal server, perbaiki mapel guru, dan samakan /kelas dengan section 03 (24 Dec 02.13)
- `68fb794` fix(homeroom): kembalikan kolom Posisi dan ringkasan Siswa Inti di /kelas (24 Dec 03.00)

**File yang diubah**

Path relatif ke `src/features/`. Tidak ada file di `src/components/` dan `src/styles/` yang diubah.

| File | Change | Reason |
|---|---|---|
| `master-data/components/common.tsx` | `usePaged` ikut mengirim `total`; callout lokal dihapus; `ConfirmModal` memakai `ui/Alert` dan isi boleh kosong; `TagPill` punya varian kuning; teks banner | 03-01, 08, 14, 23, 24, 27, 30 |
| `master-data/master-data.css` | Jarak daftar, form, detail, modal lewat kelas baru khusus section ini; aturan chip dan callout lama dihapus | 03-07, 10, 12, 21, 23, 39 |
| `master-data/pages/Siswa.tsx` | Total dari server, subjudul, badge, letak banner | 03-01, 08, 09, 14, 30 |
| `master-data/pages/Guru.tsx` | Total dari server, `Dropdown` banyak pilihan, surel akun, form disembunyikan saat tidak ada akun, judul | 03-01, 15 s.d. 18, 30 |
| `master-data/pages/Kelas.tsx` | Total dari server, teks form dan modal, detail kelas diajar, siswa kelas | 03-01, 18 s.d. 21, 24, 25, 27, 32, 35, 36 |
| `master-data/pages/Mapel.tsx` | Total dari server, pesan salah lewat `Input`, warna peringatan hapus | 03-01, 20, 24 |
| `master-data/pages/TahunAjaran.tsx` | Total dari server, isi modal hapus, `Alert` | 03-26, 30 |
| `master-data/routes.tsx` | Teks akses ditolak | 03-06 |
| `homeroom/views/Classroom.tsx` | Teks saat belum punya kelas | 03-36 |

## Section 04: Schedule Management

**Commit**

- `c89441a` fix(schedule): samakan tata letak section 04 dengan Figma (24 Dec 03.00)
- `ffd15d8` feat(schedule): nama kegiatan, kembalikan ke jadwal pelajaran, dan pesan gagal server di modal (24 Dec 03.24)

**File yang diubah**

Path relatif ke `src/features/schedule/`. Tidak ada file di `src/components/` dan `src/styles/` yang diubah.

| File | Change | Reason |
|---|---|---|
| `pages/TeachingSchedulePage.tsx`, `routes.tsx` | Penanda `kelas` untuk `/jadwal-kelas`: judul sendiri; tab Harian/Mingguan pindah baris; banner libur di HP; jarak | 04-01, 02, 21, 22, 30, 31, 32 |
| `components/grid/TeachingGrid.tsx`, `TeachingDayList.tsx` | Untuk jadwal kelas: nama guru, tanpa jurnal; blok memuat | 04-01, 03, 31, 32 |
| `services/teachingService.ts`, `interface/schedule.ts` | Meneruskan nama guru yang sudah dikirim backend | 04-03 |
| `pages/ScheduleListPage.tsx` | Jarak, kolom Tipe, isi modal hapus, nomor lanjut | 04-21, 22, 26, 33, 40 |
| `components/list/*` | Filter satu baris, tombol header dua baris, bilah pilihan, susunan tiga modal | 04-19, 20, 23, 24, 25, 37, 39, 41 |
| `components/shared/SummaryRow.tsx` (baru), `ScheduleConfirmDialog.tsx`, `ScheduleDataTable.tsx` | Baris ringkasan dipakai tiga modal; modal konfirmasi boleh punya isi; nomor baris lanjut | 04-06, 26, 27, 40 |
| `components/holiday/*`, `pages/HolidayPage.tsx` | `ui/Alert`, `ui/Toggle`, pesan server; `HolidayStatusToggle.tsx` dihapus | 04-06, 08, 21, 22, 38, 39 |
| `components/pattern/*`, `pages/WeeklyPatternPage.tsx` | Susunan modal, pilihan awal kosong, judul, info | 04-06, 07, 21, 22, 35, 38, 39 |
| `pages/SchoolActivityPage.tsx` | Letak tab, modal edit dan batalkan | 04-21, 22, 27, 28, 29 |
| `src/features/schedule-import/*` (4 file) | Kalimat simulasi dihapus, nama kolom, teks tombol, jarak | 04-04, 05, 42, 43 |

Putaran kedua (keputusan user). Path sama, kecuali disebut lain:

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | Baca data: `/jadwal/*`, `/jadwal-mengajar`, `/jadwal-kelas`, `/kegiatan-sekolah` tidak lagi dilempar ke `/error/500`. Simpan/hapus: hanya `/jadwal/*` dan `/kegiatan-sekolah`, dan hanya untuk endpoint jadwal, pola, hari libur, kegiatan | 04-11, 12, 13 |
| `utils/error.ts`, `hooks/useModalAction.ts`, `hooks/useLoadOptions.ts` (baru) | Satu pembaca pesan galat (mengganti empat salinan); simpan dari modal; pilihan filter gagal dimuat tampil sebagai toast + "Coba Lagi" | 04-12, 13, 45 |
| `schemas/convertActivitySchema.ts`, `hooks/useConvertActivity.ts`, `components/list/ConvertActivityModal.tsx`, `RevertActivityDialog.tsx` (baru) | Isian nama kegiatan; kembalikan ke jadwal pelajaran | 04-09, 10 |
| `hooks/*`, `components/**`, `pages/*`, `services/scheduleService.ts` | Pesan gagal di modal; filter waka kesiswaan | 04-12, 13, 45, 47 |
| `src/features/schedule-import/*` (3 file) | Pesan saat validasi atau impor ditolak | 04-12 |

**Perubahan di Figma**

04.1 adalah acuan. Yang diubah hanya bagian yang bertentangan; nama frame, posisi, dan ID tetap, tidak ada node yang dihapus. Titik pemulihan: versi "Sebelum ubah 04.8 agar sama dengan 04.1" di riwayat versi Figma (ID 2436258248613813219). Hasil dibaca ulang dari node dan dibandingkan lewat gambar.

| Frame 04.8 | Node | Sebelum | Sesudah (sama dengan 04.1) |
|---|---|---|---|
| Judul pola di 8 frame: 3223:160483, 161110, 161476, 161604, 161740, 161793, 161841, 161889 | 3223:160513, 161140, 161506, 161634, 161770, 161823, 161871, 161919 | "Pola Jadwal Mingguan — 2026/2027, Ganjil" | "Pola Jadwal Mingguan — 2026/2027 — Semester 1" |
| Nonaktifkan pola 3223:161476 | 161597 judul; 161598 keterangan; 161599 kaki; 161602, 161603 tombol; ringkasan dan kotak merah baru | "Nonaktifkan Pola?"; "Jadwal masa depan tanpa riwayat dihapus; masa lalu tetap utuh."; tombol kiri; "Nonaktifkan" | "Nonaktifkan Pola Jadwal Mingguan?"; "Konfirmasi penonaktifan slot pola mingguan berikut:"; ringkasan empat baris; kotak merah; tombol kanan; "Nonaktifkan Pola" |
| Edit hari libur 3223:160987 | 161097, 161098 isian tanggal; 161101, 161103 nama; 161104 kalimat; 161105 kaki; keterangan, "Terkunci", dan info baru | Tanggal "25/12/2026" terlihat bisa diubah, garis merah; "Libur Akhir Semester"; "Jadwal pelajaran tanpa riwayat pada tanggal ini dibatalkan."; tombol kiri | Tanggal "17 Agustus 2026" terkunci; "Hari Kemerdekaan Republik Indonesia"; keterangan dan kotak info; kalimat lama disembunyikan; tombol kanan |
| Edit kegiatan 3223:161356 | 161454 judul; 161456 s.d. 161466 isian; 161468 s.d. 161470 kelas; 161471 kaki; keterangan, chip, dan info baru | "Edit Kegiatan Sekolah"; jam bertumpuk; "Kelas peserta ▾" berupa dropdown; tombol kiri | "Edit Kegiatan Sekolah — Upacara 17 Agustus"; keterangan; dua jam sebaris; chip kelas dengan satu terkunci; info; tombol kanan |

## Section 05: Student Attendance

**Commit**

- `93c9d16` fix(student-attendance): samakan section 05 dengan Figma (24 Dec 12.44)

**File yang diubah**

- `src/core/api/api.ts`: halaman dan alamat API section ini ditambahkan ke daftar pesan gagal di halaman. Blok `error:returnTo` di file yang sama **bukan** dari audit ini.
- `pages/`: delapan halaman disusun ulang, logika dipindah ke hook. `AlphaWarningsPage` tidak diubah.
- `hooks/`: baru `useAttendanceListPage`, `useEditAttendance`, `useAttendanceRecapPage`, `useMyAttendancePage`, `useMyLeaveRequests`, `useLeaveRequestSubmit`, `useLeaveReview`, `usePermissionLetters`, `usePermissionLetterListPage`, `usePermissionLetterUpload`; diubah `useAttendanceForm`, `useAttendanceRecap`, `useLeaveRequests`.
- `components/`: bagian kecil lokal section (tab, kartu filter, kartu state, lencana, modal ubah, modal keputusan, pratinjau).
- `schemas/`: validasi Zod untuk pengajuan dan surat.
- `utils/`, `routes.tsx`: warna status, format tanggal, batas 09.00 WIB, aturan tombol "Ubah", pesan akses.

## Section 06: Teacher Attendance & QR

**Commit**

- `cc8e566` fix(teacher-attendance): samakan section 06 dengan Figma (24 Dec 13.32)
- `0d88270` feat(ui): tambah NotePopover dan FilterSheet, pasang di kehadiran guru dan jurnal (24 Dec 14.36)

**File yang diubah**

Path relatif ke `src/features/teacher-attendance/`.

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | Halaman dan alamat API section ini masuk daftar pesan gagal di halaman. Blok `error:returnTo` **bukan** dari audit ini | 06-01 |
| `pages/*` | Lima halaman disusun ulang, logika pindah ke hook | 06-31 |
| `hooks/*` | Baru: `useAdminAttendance`, `useCorrectionForm`, `useConfirmPage`, `useScanPage`, `useQrCamera`, `useBackupCodePage`, `useHistoryPage`, `useRecapDownload`, `useCountdown`, `useDrawer`, `useDemoMode` | 06-02 s.d. 05, 14 s.d. 16, 20, 21, 25 s.d. 27, 29 |
| `components/*` | `AdminDialogs` dihapus, diganti `CorrectionModal` (memakai `Modal`) dan `DetailDrawer`; baru: tabel admin, kartu riwayat, modal unduh, tampilan QR, hasil scan | 06-03 s.d. 06, 17 s.d. 19, 21, 23, 26 s.d. 30 |
| `schemas/*` | Validasi Zod kode cadangan dan koreksi | 06-05, 31 |
| `utils/*` | Format tanggal, jam, metode, peran; arti kode galat; pembuat QR | 06-07, 14, 20 |
| `services/teacherAttendanceService.ts`, `data/dummy.ts` | Tipe data mengikuti respons server; konstanta tak terpakai dihapus | 06-03, 20 |
| `routes.tsx` | Pesan akses | 06-13 |
| `teacher-attendance.css` | Jarak, tombol bawah di HP, lembar kode, susunan QR. Jarak sel tabel 18 menjadi 11 dan kolom Aksi melekat di kanan, supaya tabel muat di 1440 | 06-12, 17, 18, 23, 28, 30 |
| `src/components/ui/NotePopover/` (baru, izin user) | Isian singkat yang melayang di atas tombolnya, memakai `Input` dan `Button` | 06-10 |
| `src/components/ui/FilterSheet/` (baru, izin user) | Tombol "Filter" dan lembar bawah, serta pilihan berbentuk chip | 06-24 |
| `components/AttendanceTable.tsx`, `hooks/useAdminAttendance.ts` | Memakai `NotePopover`; setelah simpan hanya baris itu yang diperbarui, tabel tidak dimuat ulang | 06-10 |
| `components/HistoryFilterSheet.tsx` (baru), `pages/HistoryPage.tsx`, `hooks/useHistoryPage.ts` | Filter HP; pilihan berlaku setelah "Terapkan" | 06-24 |
| `src/core/config/navigation.ts`, `src/components/layout/MainLayout.tsx` | `activePaths`: menu "Kehadiran" ikut tersorot di Riwayat (izin khusus) | Pertanyaan 5 |

Tidak ada komponen bersama lama yang diubah tampilannya. Yang dipakai dari section lain: fungsi format dan unduh di `student-attendance/utils`, `usePaged` di `master-data`.

## Section 07: | 07.7 wali kelas | Complete | Matches | Working | - |

**Commit**

- `63eb98c` fix(journal): samakan section 07 dengan Figma (24 Dec 14.06)
- `0d88270` feat(ui): tambah NotePopover dan FilterSheet, pasang di kehadiran guru dan jurnal (24 Dec 14.36)

**File yang diubah**

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | Tiga halaman jurnal masuk daftar halaman dengan galat di tempat; `journals` masuk daftar tulis. Hanya baris regex; blok "error:returnTo" milik pihak lain tidak disentuh | 07-01, 07-23 |
| `src/features/reporting/Journals.tsx` | Ditulis ulang, hanya menyusun tampilan | 07-08, 07-09, 07-12, 07-13, 07-17, 07-26 |
| `src/features/reporting/JournalModals.tsx` | Dihapus, dipecah ke `components/` | 07-26 |
| `src/features/reporting/components/` (baru, 10 file) | Badge, aksi, tabel/kartu, rekap, panel samping, filter, dan modal isi/detail/export | 07-03 s.d. 07-10, 07-15, 07-16, 07-19 s.d. 07-22 |
| `src/features/reporting/hooks/` (baru, 3 file) | Data dan filter, simpan dan draft, export | 07-02, 07-05, 07-06, 07-08, 07-09, 07-23, 07-26 |
| `src/features/reporting/schemas/journalSchema.ts` (baru) | Validasi Zod untuk guru dan admin | 07-18 |
| `src/features/reporting/services/journalService.ts` (baru) | Panggilan API jurnal | 07-26 |
| `src/features/reporting/utils/journal.ts` (baru) | Format tanggal/jam, status, hitungan | 07-02, 07-15 |
| `src/features/reporting/journalData.ts` | Tipe `Named` ditambah `user_id` | 07-04 |
| `src/features/reporting/reporting.css` | Gaya jurnal disesuaikan, gaya mati dihapus | 07-03, 07-07, 07-12 s.d. 07-14, 07-19, 07-22 |
| `src/features/reporting/routes.tsx` | Teks "Tidak Punya Akses" per halaman | 07-11 |
| `components/JournalDialog.tsx` (baru), `JournalFormModal`, `JournalDetailModal` | Satu wadah: modal di desktop, halaman penuh di HP. Isian dan simpan tetap satu hook | 07-24 |
| `components/JournalFilterSheet.tsx` (baru), `JournalToolbar`, `ReportFilter.tsx`, `Journals.tsx`, `utils/journal.ts` | Filter HP memakai `FilterSheet` | 07-24 |
| `hooks/useJournals.ts` | Filter HP; membuka form dari Jadwal Mengajar | 07-24, 07-25 |
| `src/hooks/useMediaQuery.ts` (baru) | Mengenali layar HP | 07-24 |
| `src/features/schedule/`: `TeachingSchedulePage`, `TeachingGrid`, `TeachingDayList`, `teachingService`, `interface/schedule` | Tombol "Isi Jurnal" membawa jadwalnya; nonaktif untuk hari depan | 07-25 |
| `components/JournalExportModal.tsx` | Catatan "diproses di latar belakang" dihapus | Pertanyaan 6 |
| `src/components/ui/Modal/Modal.css` (izin user) | Ukuran sm 400, md 560, lg 720 berlaku. Sebelumnya `.modal-dialog` Bootstrap (500) menang karena dimuat sesudahnya | Pertanyaan 5 |

## Section 08: # Section 08 · Absensi Kegiatan Sekolah

**Commit**

- `5583660` feat(schedule): absensi kegiatan sekolah sesuai Figma section 08 (24 Dec 15.02)
- `d645188` feat(schedule): hapus tab rekap ganda dan rapikan kepala halaman kegiatan sekolah (24 Dec 15.50)

**File yang diubah**

Path relatif ke `src/features/schedule/`.

| File | Change | Reason |
|---|---|---|
| `pages/SchoolActivityPage.tsx` | Tab "Rekap Absensi" dihapus; judul, keterangan, tab, dan letak Export; halaman wali tanpa tab | 08-15, 08-16 |
| `components/ActivityAttendance.tsx` | Dihapus: halaman memanggil kartu dan tabel langsung | 08-15, 08-16 |
| `components/ActivityRecap.tsx` | Kolom, filter kegiatan, koreksi, panel peserta, teks; tombol Export dipisah supaya bisa di kanan judul | 08-01, 08-05, 08-12, 08-13, 08-15 |
| `components/activity/ActivityHistory.tsx`, `hooks/useActivityHistory.ts` | Pilihan "Per kegiatan / Per siswa" | 08-16 |
| `hooks/useActivityRecap.ts`, `components/activity/activity.css` | Data hanya dimuat saat tabel tampil; jarak blok 20 | 08-15 |
| `components/activity/` (baru, 11 file) | Lencana, avatar, modal koreksi, panel peserta, kartu hari ini, form ceklis, riwayat, unduh, CSS | 08-02 s.d. 08-10 |
| `hooks/useActivityRecap.ts`, `useActivityCorrection.ts`, `useActivityChecklist.ts`, `useChecklistNote.ts`, `useActivityHistory.ts` (baru) | Data, filter, simpan, penanganan bentrok, export | 08-04, 08-08, 08-14 |
| `services/activityAttendanceService.ts`, `interface/activityAttendance.ts`, `utils/activityAttendance.ts` (baru) | Panggilan API, tipe, format tanggal dan rentang | 08-14 |
| `schemas/activityAttendanceSchema.ts` (baru) | Validasi Zod: status, catatan 255, alasan, rentang tanggal | 08-04, 08-08 |
| `pages/ActivityChecklistPage.tsx`, `pages/ActivityHistoryPage.tsx` (baru) | Halaman form dan riwayat | 08-07, 08-09 |
| `routes.tsx` | Dua route baru khusus wali kelas; teks akses ditolak | 08-07, 08-09, 08-11 |

Tidak ada komponen bersama yang diubah. `ActivityRecap` dipakai `SchoolActivityPage.tsx` dan `ActivityHistory.tsx`.

## Section 09: # Section 09 · Manajemen Wali Kelas dan Kelas

**Commit**

- `e46f0fd` feat(homeroom): sesuaikan manajemen wali kelas, undang siswa, dan siswa inti dengan Figma section 09 (24 Dec 15.31)
- `35ebb04` docs(audit): tutup pertanyaan modal dan jejak halaman section 09 (24 Dec 15.50)

**File yang diubah**

Path relatif ke `src/features/homeroom/` kecuali ditulis lengkap.

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | `manajemen-wali-kelas` masuk daftar halaman yang menampilkan gagal sendiri; tulis ke `/classes` dari halaman ini dan `/kelas` juga | 09-01, 09-02 |
| `services/homeroomService.ts` | Cari akun staf aktif; kirim ID akun; pesan per kode galat; tanda data basi; surel wali | 09-02, 03, 10, 12 |
| `hooks/useHomeroom.ts` | Pencarian calon, teks berhasil, data basi menutup modal dan memuat ulang, galat lain tetap di modal | 09-03, 10, 12 |
| `types/homeroom.ts` | Bentuk data penugasan mengikuti isi modal baru | 09-09 |
| `components/AssignmentDialog.tsx` | Isi modal, konfirmasi, pesan gagal di bawah isian | 09-09, 10, 11 |
| `components/Officers.tsx` | Kartu ringkasan, ikon berkotak, avatar kosong, calon tanpa posisi | 09-04, 16, 17 |
| `components/Shared.tsx` | `Notice` (kosong/gagal) dan `Completeness` (lengkap/belum), khusus fitur ini | 09-01, 05, 13, 14, 16 |
| `views/Management.tsx` | Gagal, kosong, tahun lama, label filter | 09-01, 05 s.d. 08 |
| `views/Classroom.tsx` | Tab Undang Siswa dan Siswa Inti; tab Anggota tidak berubah | 09-12 s.d. 16 |
| `homeroom.css` | Jarak dan tampilan HP | 09-06, 15 s.d. 17, 19 |
| `routes.tsx` | Teks akses ditolak | 09-18 |
| - | Tidak ada perubahan kode untuk keputusan user 24 Des | 09-20, 09-21 |

Tidak ada file di `src/components/` dan `src/styles/` yang diubah. Berkas `homeroom` tidak dipakai komponen fitur lain.

## Section 10: # Section 10 · Migrasi Tahun Ajaran

**Commit**

- `78efc46` fix(migrasi): cegah migrasi terkirim dua kali dan samakan halaman dengan Figma (24 Dec 18.14)
- `e4716bb` fix(migrasi): ganti istilah Epic di layar dengan nama menu (24 Dec 18.16)

**File yang diubah**

Path relatif ke `src/features/migration/`, kecuali `api.ts`.

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | Halaman dan endpoint migrasi masuk daftar yang menampilkan galat sendiri | 10-02 |
| `services/migrationService.ts`, `data/migration.ts` | Tipe sesuai DTO, pembeda jenis gagal, tanggal tahun ajaran; skenario `?state=` dihapus | 10-03, 10-04, 10-15, 10-17 |
| `hooks/useMigration.ts` | Alur migrasi: periksa ulang status sebelum kirim, cegah kirim ganda, cegah keluar saat proses | 10-01, 10-03, 10-07, 10-20 |
| `hooks/usePromotionForm.ts`, `schemas/promotionSchema.ts` | Isian dan aturan formulir | 10-16, 10-20 |
| `hooks/useMigrationHistory.ts` | Riwayat, halaman, detail | 10-10, 10-13 |
| `MigrationPage.tsx`, `HistoryPage.tsx` (pengganti `HistorySection.tsx`), `components/*`, `utils.ts` | Tampilan dipecah dan disamakan dengan Figma | 10-04 s.d. 10-18 |
| `routes.tsx` | Riwayat waka punya halaman sendiri | 10-14 |
| `migration.css` | Ukuran sesuai Figma; kelas modal dan banner lama dihapus | 10-19 |

## Section 11: # Section 11 · Laporan Absensi dan Jurnal

**Commit**

- `8b2efa6` fix(rekap): samakan laporan absensi dan jurnal dengan Figma (24 Dec 18.41)
- `83ff82d` fix(rekap): jurnal yang diambil alih dihitung milik guru pengganti (24 Dec 18.45)

**File yang diubah**

Path relatif ke `src/features/reporting/`, kecuali `api.ts`.

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | Halaman rekap dan endpoint `/reports` masuk daftar yang menampilkan galat sendiri | 11-01 |
| `Reports.tsx` | Ditulis ulang, hanya menyusun tampilan | 11-13, 11-16, 11-17, 11-18 |
| `reportData.ts`, `schemas/reportSchema.ts`, `utils/report.ts` | Tipe, kolom tabel, tab, aturan periode, hitungan persen | 11-02, 11-04, 11-05, 11-07 |
| `services/reportService.ts` | Ringkasan, isi delapan tabel, export, riwayat, unduhan | 11-03, 11-09, 11-10, 11-23 |
| `hooks/useReport.ts`, `hooks/useReportExport.ts` | Periode, filter per tab, detail, export, riwayat | 11-06 s.d. 11-15 |
| `components/ReportFilters.tsx`, `ReportSummary.tsx`, `ReportTable.tsx`, `ExportHistory.tsx` | Kartu filter, kartu angka, tabel, panel riwayat | 11-03, 11-05, 11-08, 11-16 |
| `report.css` | Gaya khusus halaman rekap | 11-08, 11-16, 11-17 |
| `shared.tsx`, `reporting.css` | `Dates` dan gayanya dihapus, tidak ada pemakai lagi | 11-06 |

## Section 12: # Section 12 · Notifikasi

**Commit**

- `c2ca31d` fix(notifikasi): buka halaman tujuan saat diklik dan samakan tampilan dengan Figma (24 Dec 19.07)
- `3f59078` docs(audit): keputusan notifikasi, langsung ke data dan banner tautan kedaluwarsa (24 Dec 19.08)
- `d92b956` feat(notifikasi): buka langsung data jurnal, kegiatan, dan izin; banner tautan unduhan kedaluwarsa di rekap (24 Dec 20.22)

**File yang diubah**

Path relatif ke `src/features/notifications/`.

| File | Change | Reason |
|---|---|---|
| `utils/notification.ts` (baru) | Halaman tujuan per jenis, cek hak akses dari menu, waktu relatif | 12-01, 12-02, 12-06 |
| `hooks/useNotifications.ts` | Buka notifikasi, unduh export, jumlah terpisah dari daftar, muat ulang diam-diam, data terikat akun | 12-01 s.d. 12-05 |
| `hooks/useNotificationPage.ts` (baru) | Logika halaman, "Muat Lebih Banyak" | 12-12, 12-18 |
| `services/notificationService.ts` | Tujuan dan nomor export dari `metadata`, galat 5xx, unduh | 12-01 s.d. 12-03 |
| `services/fixtures.ts`, `types/notification.ts` | Tujuan untuk data contoh, waktu relatif dipindah | 12-01, 12-06 |
| `components/NotificationBell.tsx` | Di HP membuka halaman; "Lihat Semua" hanya kalau ada isi | 12-07, 12-10 |
| `components/NotificationList.tsx` | Kosong, gagal, kerangka, ikon | 12-07 s.d. 12-09, 12-14 |
| `views/NotificationsView.tsx` | Hanya menyusun tampilan | 12-11, 12-12, 12-18 |
| `notifications.css` | Warna token, tata letak HP, gaya nonaktif; gaya yang tidak dipakai dihapus | 12-09, 12-11, 12-13, 12-15 s.d. 12-17 |
| `assets/empty-school.svg` (baru) | Ilustrasi dari Figma 3223:384452 | 12-07 |

Keputusan 24 dan 25, path relatif ke `src/`:

| File | Change | Reason |
|---|---|---|
| `features/notifications/services/notificationService.ts`, `types/notification.ts` | Nomor data dari `metadata` dibawa sebagai state navigasi | 12-21 |
| `features/notifications/utils/notification.ts`, `core/config/navigation.ts` | Notifikasi izin menuju Status Pengajuan; menu "Izin & Sakit" ikut menyala di halaman itu | 12-21 |
| `features/notifications/hooks/useNotifications.ts` | Mengirim state; 410 menjadi banner, atau toast kalau pengguna sudah pindah halaman | 12-02, 12-21 |
| `features/reporting/hooks/useJournals.ts` | Membuka jurnal pada tanggal lain; form hanya untuk jadwal hari ini | 12-21 |
| `features/reporting/Journals.tsx` | Form diganti baru saat jadwalnya berganti, supaya isian jadwal lama tidak terbawa | 12-21 |
| `features/schedule/hooks/useTeachingSchedule.ts` (baru), `pages/TeachingSchedulePage.tsx` | Logika halaman dipindah ke hook; membuka hari kegiatan dan menampilkan rinciannya | 12-21, sop-react |
| `features/schedule/services/teachingService.ts`, `interface/schedule.ts` | Nomor kegiatan di sel jadwal | 12-21 |
| `features/student-attendance/hooks/useOpenedLeaveRequest.ts`, `components/LeaveRequestCard.tsx` (baru), `pages/LeaveRequestStatusPage.tsx` | Kartu pengajuan yang dibuka dari notifikasi; kartu "hari ini" dipakai ulang | 12-21 |
| `features/reporting/Reports.tsx`, `hooks/useReportExport.ts`, `utils/report.ts` | Banner tautan kedaluwarsa | 12-02 |

## Section 13: # Section 13 · Log Aktivitas

**Commit**

- `fa1cd46` fix(log-aktivitas): tampilkan ringkasan dan detail yang terbaca dan samakan tampilan dengan Figma (24 Dec 19.24)
- `6c86a1e` docs(audit): log aktivitas ikut backend, tanpa batas 30 hari (24 Dec 20.09)

**File yang diubah**

Path relatif ke `src/features/activity-log/`.

| File | Change | Reason |
|---|---|---|
| `utils/describeActivity.ts` (baru) | Kalimat ringkasan, label, nilai, pasangan lama dan baru, waktu WIB, penyaring data rahasia | 13-01, 13-02, 13-05, 13-06, 13-24 |
| `hooks/useActivityLog.ts` (baru) | Logika halaman dipindah dari page | 13-21, 13-23 |
| `components/ActivityLogTable.tsx` (baru) | Tabel, memuat, gagal, kosong, baris terpilih | 13-08 s.d. 13-10, 13-13, 13-22 |
| `components/ActivityLogFilterBar.tsx` | `Dropdown`, "Reset Filter"; pesan rentang terbalik dihapus karena `DatePicker` selalu mengurutkan tanggal | 13-04, 13-15, 13-16 |
| `components/ActivityLogDetailPanel.tsx` | `<dialog>`, pelaku Sistem, akun dihapus, keadaan gagal, warna nilai | 13-07, 13-11, 13-12, 13-17 s.d. 13-20 |
| `components/ActivityBadge.tsx` | Ikon dan dua jenis baru | 13-14 |
| `data/loadActivityLogs.ts`, `interface/activityLog.ts` | Pemetaan log, status akun pelaku | 13-01, 13-05 s.d. 13-07, 13-14 |
| `data/mockActivityLogs.ts` | Daftar tipe ganda dihapus | 13-14 |
| `pages/ActivityLogPage.tsx` | Hanya menyusun tampilan | 13-23 |
| `activityLog.css` | Token warna, gaya panel; gaya yang menimpa komponen dihapus | 13-17, 13-18, 13-22 |
| `assets/empty-school.svg` (baru) | Ilustrasi dari Figma | 13-10 |
| `src/core/api/api.ts` | `log-aktivitas` masuk `INLINE_ERROR_PAGES` | 13-03 |

## Section 14: # Section 14 · Dashboard

**Commit**

- `b66d09b` fix(dashboard): tampilkan dashboard tiap peran dari data server dan samakan dengan Figma (24 Dec 19.54)
- `a24de34` fix(dashboard): jam yang belum mulai tertulis Belum Mulai, bukan Belum Konfirmasi (24 Dec 20.03)

**File yang diubah**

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
