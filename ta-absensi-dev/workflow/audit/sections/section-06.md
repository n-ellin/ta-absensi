# Section 06: Teacher Attendance & QR

- Mode: `full`. Subsection 06.1 s.d. 06.7 dari peta, 140 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): teks dan posisi semua frame, ukuran kotak 15 frame, gambar 19 frame perwakilan. Frame waka kurikulum dibandingkan teksnya dengan admin (isi sama), wali kelas dengan siswa inti.
- Konfirmasi kehadiran, koreksi, dan keterangan di browser dijawab respons tiruan. Satu kali "Generate QR" sungguhan dijalankan sebagai inti1 untuk jadwal 1 (12.54): kehadiran tidak berubah, tetapi kejadian itu masuk Log Aktivitas.
- Keputusan user: komponen dan token di `src/components/` dan `src/styles/` adalah acuan. Beda warna, font, dan bentuk komponen **bukan temuan**.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 06.1 admin | Complete | Match | Working | - |
| 06.2 waka kesiswaan | Complete | Match | Working | - |
| 06.3 guru mata pelajaran | Incomplete | Minor | Working | 06-33 |
| 06.4 siswa inti | Incomplete | Minor | Working | 06-33, 34 |
| 06.5 siswa | Complete | Match | Working | - |
| 06.6 waka kurikulum | Complete | Match | Working | - |
| 06.7 wali kelas | Incomplete | Minor | Working | 06-33, 34 |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/teacher-attendance/`.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 06-01 | Semua halaman 3223:232420, 3223:239433 | Gagal dari server atau jaringan | Pesan di halaman, "Coba Lagi" | Dilempar ke `/error/500` | High | `src/core/api/api.ts` | Fixed | Pesan di halaman dengan "Coba Lagi" |
| 06-02 | Tabel admin 3223:221658 | Urutan | Terbaru di atas | Terlama di atas (5 Des dulu, bukan 24 Des) | High | `pages/AdminAttendancePage.tsx:105` | Fixed | 24 Des 2026 di baris pertama |
| 06-03 | Drawer detail 3223:223057 | Alasan dan riwayat koreksi | Alasan koreksi | Selalu "-" dan "Belum ada koreksi", walau data sudah pernah dikoreksi | High | `components/AdminDialogs.tsx:341` | Fixed | Alasan tampil; "pernah dikoreksi secara manual" (respons tiruan) |
| 06-04 | Modal koreksi 3223:224570, 225593, 227075, 228104 | Gagal simpan | Pesan di modal; "Muat ulang" bila data berubah, hilang, atau sudah tercatat | Hanya toast yang hilang sendiri, tanpa jalan keluar | High | `pages/AdminAttendancePage.tsx:500` | Fixed | Pesan di modal; "Muat ulang" untuk data basi, tercatat, hilang |
| 06-05 | Modal koreksi 3223:232523 | Validasi | "Pilih guru pengganti yang berbeda dari guru terjadwal" | Guru terjadwal ikut di pilihan; status kosong tidak diberi pesan | Medium | `components/AdminDialogs.tsx:97` | Fixed | Guru terjadwal tidak ada di pilihan; status kosong: "Pilih status baru" |
| 06-06 | Modal koreksi 3223:222097 | Komponen | Modal; Esc menutup | Modal buatan sendiri, menduplikasi `Modal`; Esc tidak jalan sebelum isian diklik | Medium | `components/AdminDialogs.tsx:262` | Fixed | `Modal` bersama; Esc menutup |
| 06-07 | Tabel, drawer, riwayat 3223:221658, 223057, 233193 | Format | "7 Des 2026", "07.00–08.30", "Scan QR", "7 Des 2026, 07.04", "Ahmad Fauzi (Siswa Inti, XI TKJ 1)" | "2026-12-05", "07:00 - 08:30", `qr_scan`, `2026-12-05T07:05:00+07:00`, nama saja | Medium | `pages/AdminAttendancePage.tsx:107`, `pages/HistoryPage.tsx:61` | Fixed | "24 Des 2026", "10.34–11.14", "Scan QR", "24 Des 2026, 10.39", "Wali Kelas Tiga (Wali Kelas, X Uji 3)" |
| 06-08 | Filter 3223:221658, 233193 | Tata letak | Empat kolom sama lebar (259), rentang aktif terlihat | Lebar 312/142/146/152; rentang kosong padahal server memakai bulan ini | Medium | `pages/AdminAttendancePage.tsx:254`, `pages/HistoryPage.tsx:158` | Fixed | Rentang aktif tampil ("1 Des 2026 – 31 Des 2026"). Lebar dropdown: keputusan user ikut kode |
| 06-09 | Keterangan 3223:228624, 231075 | Data diubah pihak lain | Pesan di atas tabel dengan "Muat Ulang" | Hanya toast | Medium | `pages/AdminAttendancePage.tsx:210` | Fixed | Pesan di atas tabel dengan "Muat Ulang" |
| 06-10 | Keterangan 3223:228624 | Bentuk isian | Kotak melayang, "Tidak mengubah status" | Di dalam sel, tanpa teks itu | Low | `pages/AdminAttendancePage.tsx:363` | Fixed | Kotak melayang 340x141 (Figma 340x142); Enter simpan, Esc batal, fokus kembali ke tombol pensil; gagal simpan: tulisan tetap ada |
| 06-11 | Ekspor 3223:229301, 230183 | Pesan | Toast: "File tersimpan di Unduhan"; "Tidak ada data pada rentang ini untuk diekspor" | Banner Bootstrap buatan sendiri yang mendorong isi halaman | Medium | `pages/AdminAttendancePage.tsx:519` | Fixed | Toast bersama |
| 06-12 | Semua halaman 3223:221658, 233193 | Jarak filter dan tabel | 20 | 16 | Low | `teacher-attendance.css:5` | Fixed | 20 (kartu filter selesai 280, tabel mulai 300) |
| 06-13 | Tidak punya akses 3223:233151, 240077 | Teks | "Kehadiran guru hanya tersedia untuk Admin dan Waka Kurikulum." | "Anda tidak memiliki izin untuk membuka halaman ini." | Low | `routes.tsx:12` | Fixed | Sama dengan Figma (waka kesiswaan) |
| 06-14 | M Scan gagal 3223:238449 s.d. 238685 | Pesan per sebab | Kedaluwarsa, tidak dikenali, sudah tercatat, terlalu sering, akun nonaktif, jam ditutup | Semuanya berjudul "QR atau kode tidak dikenali" | High | `pages/ScanPage.tsx:261` | Fixed | Judul dan teks per sebab; tunggu 60 detik saat terlalu sering |
| 06-15 | M Scan berhasil 3223:238340, 238390 | Hasil dan tujuan | Kartu hasil (mapel, kelas, waktu, status), lalu form absensi siswa | Langsung pindah ke Riwayat tanpa pemberitahuan; form absensi tidak pernah dibuka | High | `pages/ScanPage.tsx:260`, `pages/BackupCodePage.tsx:115` | Fixed | Kartu hasil 2,5 detik, lalu `/attendance/checklist/1` |
| 06-16 | M Kode cadangan 3223:236390 s.d. 236908 | Pesan per sebab | Kalimat per sebab | Kalimat umum dari server | Medium | `pages/BackupCodePage.tsx:117` | Fixed | Kalimat per sebab di bawah isian |
| 06-17 | M Kode cadangan 3223:236228 | Bentuk | Lembar dari bawah di atas halaman scan | Kartu di tengah halaman kosong; contoh kode tertulis "CONTOH: K7MQ4X" | Medium | `pages/BackupCodePage.tsx:134` | Fixed | Lembar dari bawah; "Contoh: K7MQ4X" |
| 06-18 | M Scan 3223:238188, 238449 | Tombol utama | Menempel di bawah layar | Mengikuti isi | Medium | `pages/ScanPage.tsx:322` | Fixed | Menempel di bawah; akun nonaktif: "Kembali ke Beranda", bukan "Keluar" |
| 06-19 | M Kamera ditolak 3223:238297 | Susunan | Kartu putih dengan ikon, judul, tombol | Tulisan di dalam kotak kamera gelap | Medium | `pages/ScanPage.tsx:160` | Fixed | Kartu putih, ikon, judul, "Coba Lagi" |
| 06-20 | Riwayat 3223:233193 | Peran mengajar | "Digantikan oleh Yusuf Hidayat" bila guru ini yang digantikan | Tertulis "Menggantikan" diikuti namanya sendiri (guru4: "Menggantikan Guru Empat") | High | `pages/HistoryPage.tsx:64` | Fixed | guru4: "Digantikan oleh Guru Tiga (Pengganti)" |
| 06-21 | Unduh rekap 3223:234499, 235181 | Modal | Periode: Bulan ini, Semester ini, Pilih rentang; pesan kosong di modal | Tidak ada modal; langsung mengunduh sesuai filter | High | `pages/HistoryPage.tsx:84` | Fixed | Modal dengan tiga pilihan periode; pesan kosong dan gagal di modal |
| 06-22 | Riwayat kosong dan gagal 3223:234413, 234325 | Teks | Menyebut cara memperbaiki | "Belum ada catatan kehadiran pada periode ini." | Low | `pages/HistoryPage.tsx:191` | Fixed | Menyebut ubah rentang tanggal atau filter |
| 06-23 | M Riwayat 3223:236995 | Kartu | Kartu lepas; tanggal dan status dulu, lalu mapel; catatan "Hanya untuk dilihat..." | Kartu di dalam kartu; mapel dulu; tanpa catatan | Medium | `pages/HistoryPage.tsx:230` | Fixed | Kartu lepas; tanggal dan status dulu; catatan ada |
| 06-24 | M Riwayat 3223:237091 | Filter | Tombol "Filter" membuka lembar dari bawah | Filter tampil langsung di halaman | Low | `pages/HistoryPage.tsx:158` | Fixed | Tombol "Filter" 174 di x=16, sebaris "Unduh Rekap"; lembar dari bawah, "Atur Ulang" dan "Terapkan". Rentang memakai satu `DatePicker`, bukan dua isian |
| 06-25 | Generate QR 3223:239308, 239391, 239433 | Gagal membuat QR | Beda untuk terlalu sering, tidak berwenang, gagal jaringan | Semua "Gagal Memuat Jadwal" | High | `pages/ConfirmPage.tsx:139` | Fixed | Tiga tampilan berbeda (429, 403, 500) |
| 06-26 | QR habis 3223:238998 | Isi | "QR dan kode sudah tidak berlaku", kode dicoret, "Generate Ulang" | QR dan kode lama tetap tampil seperti masih bisa dipakai | High | `pages/ConfirmPage.tsx:250` | Fixed | Kode dicoret, tanpa QR, "Generate Ulang" |
| 06-27 | QR aktif dan dibuat 3223:238946, 238794 | State | "Segera kedaluwarsa" (≤5 detik); info jadwal tetap tampil saat membuat QR | "QR dan kode masih berlaku" sampai habis; info jadwal hilang | Low | `pages/ConfirmPage.tsx:264` | Fixed | "Segera kedaluwarsa" di 5 detik; info jadwal tetap tampil |
| 06-28 | Sudah tercatat 3223:239052, 239164 | Susunan | Kartu selebar halaman, status di bawah mapel, catatan di bawah kartu | Kartu 520 dengan Alert di dalam; teks sama untuk Tidak Hadir | Medium | `pages/ConfirmPage.tsx:320` | Fixed | Kartu 1132, catatan di bawah; teks khusus Tidak Hadir |
| 06-29 | Tidak ada jam pelajaran 3223:239221 | Isi | Kartu selebar halaman; "Jadwal berikutnya" | Kartu 480; tanpa jadwal berikutnya | Medium | `pages/ConfirmPage.tsx:356` | Fixed | Kartu 1132; "Jadwal berikutnya" tampil |
| 06-30 | M QR aktif 3223:239625 | Urutan dan tombol | QR dulu, lalu sisa waktu dan kode; tombol menempel di bawah | QR paling bawah, di luar layar pertama; tombol mengikuti isi | High | `pages/ConfirmPage.tsx:251` | Fixed | Jadwal 100, QR 157, waktu 531, kode 644, semua di layar pertama; tombol di 790 |
| 06-31 | Halaman 06.1, 06.3, 06.4, 06.7 | Struktur kode | Logika di hook (sop-react) | `useState`, `useEffect`, dan panggilan API di halaman | Low | `pages/*` | Fixed | Halaman 54–96 baris, tanpa state dan panggilan API |
| 06-32 | Admin, Riwayat 3223:231974, 235529 | Rentang tanggal terbalik | Pesan salah di bawah isian | Tidak bisa terjadi: `DatePicker` selalu mengurutkan tanggal | Low | `pages/*` | N/A | Komponen adalah acuan |
| 06-33 | Data yang tidak ada di API | Isi | "Jam ke- 1–2"; nama pada "sudah tercatat atas nama ..."; sebab "Tercatat Tidak Hadir" saat memindai; "Buka Folder"; "Buka Pengaturan" | Tidak ada | Low | `services/teacherAttendanceService.ts` | Needs decision | Pertanyaan 1 |
| 06-34 | Kegiatan sekolah 3223:239266 | State | "Sedang ada kegiatan sekolah" | Server mengirim "tidak ada jadwal", jadi tidak bisa dibedakan | Medium | `pages/ConfirmPage.tsx:365` | Needs decision | Pertanyaan 1 |

## C. Perubahan kode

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

## D. Kepatuhan

- Di `src/components/` hanya ada dua komponen baru dan satu baris sorotan menu di `MainLayout.tsx`, semuanya dengan izin user. `src/styles/` tidak diubah. Tidak ada dependensi baru.
- Halaman tidak memanggil API, tidak memvalidasi, dan tidak punya `useState`/`useEffect`.

## E. Regresi

- Build: lolos. Type-check: 13 galat (acuan 18), 0 di section ini. Lint: 68 peringatan (acuan 73); 3 di hook section ini, jenis yang sama dengan halaman lama (`setState` di dalam effect).
- Chrome 1440 dan 390, sekitar 80 tampilan: tidak ada halaman melebar ke samping dan tidak ada galat halaman. Konsol hanya berisi pemberitahuan "Reduced Motion" dari peramban uji.
- Kamera memakai video QR tiruan: terbaca, hasil benar, lalu pindah ke form absensi siswa.
- Mode contoh (`?state=`, `?modal=`, `?drawer=`) tetap jalan tanpa memanggil API.

## Yang belum dicek

- Konfirmasi, koreksi, catat manual, dan keterangan sungguhan ke server: semua lewat respons tiruan.
- Scan sungguhan memakai HP.
- Akun rangkap guru + wali. Waka kurikulum dan wali kelas di 1440 hanya tampilan utamanya.
- Admin 390 hanya tampilan utama, detail, modal, dan keterangan.
- Akun yang sekaligus admin/waka kurikulum dan guru: di Riwayat dua menu tersorot, "Kehadiran Guru" (sejak dulu) dan "Kehadiran". Dibaca dari kode.
- Setelah perbaikan, gambar dibandingkan dengan catatan ukuran dan teks Figma dari tahap audit; Figma tidak dibuka ulang.

## Pertanyaan untuk user

1. Data berikut belum dikirim API: "Jam ke-", nama pada "sudah tercatat atas nama ...", sebab "Tercatat Tidak Hadir" saat memindai, dan tanda "sedang ada kegiatan sekolah". Ditambah di backend?
2. Selesai: isian keterangan menjadi kotak melayang (`NotePopover`). (06-10)
3. Selesai: filter Riwayat di HP ada di balik tombol "Filter" (`FilterSheet`). (06-24)
4. Keputusan user: lebar dropdown filter ikut kode. (06-08)
5. Selesai: menu "Kehadiran" tersorot di Riwayat. Sorotan dicek untuk 7 peran, yang lain sesuai menunya. `/kehadiran-guru/scan` dan `/kehadiran-guru/kode-cadangan` masih tanpa sorotan.
6. Nama pembuat QR (`generated_by`) sudah tampil di detail: "Wali Kelas Tiga (Wali Kelas, X Uji 3)". Tidak perlu perubahan.
