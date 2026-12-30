# Section 05: Student Attendance

- Mode: `full`. Subsection 05.1 s.d. 05.7 dari peta, 235 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): teks, posisi, dan ukuran semua frame; gambar 31 frame perwakilan. Frame antar-peran yang teksnya sama dibaca sekali.
- Permintaan tulis di browser dijawab respons tiruan, jadi data uji tidak berubah.
- Keputusan user: komponen dan token di `src/components/` dan `src/styles/` adalah acuan. Beda warna, font, dan bentuk komponen **bukan temuan**.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 05.1 admin | Incomplete | Major | Broken | 05-04 s.d. 14, 22 s.d. 27 |
| 05.2 waka kesiswaan | Incomplete | Major | Broken | 05-04 s.d. 14, 22 s.d. 26 |
| 05.3 guru mata pelajaran | Incomplete | Major | Broken | 05-03 s.d. 17, 22 s.d. 28 |
| 05.4 siswa inti | Incomplete | Major | Broken | 05-02, 04, 18 s.d. 21, 26, 29, 30 |
| 05.5 siswa | Incomplete | Major | Broken | 05-04, 18, 20, 21, 26, 29, 30 |
| 05.6 waka kurikulum | Incomplete | Major | Broken | 05-04 s.d. 14, 22 s.d. 27 |
| 05.7 wali kelas | Incomplete | Major | Broken | 05-01, 03 s.d. 17, 22 s.d. 28, 31 |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/student-attendance/`.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 05-01 | Tinjau izin 3223:189320 | Alasan dan bukti | Tampil, dengan pratinjau | Selalu "-": halaman memakai `/classes/my/leave-summary` yang sengaja menyembunyikan keduanya, jadi wali memutuskan tanpa bukti | High | `pages/LeaveRequestReviewPage.tsx:21` | Fixed | Alasan, bukti, dan waktu pengajuan tampil (`GET /leave-requests`) |
| 05-02 | Status pengajuan siswa inti 3223:177027 | Isi daftar | Pengajuan sendiri | Pengajuan teman sekelas ikut tampil sebagai "pengajuan Anda" (inti1: 3 baris, bukan miliknya semua) | High | `pages/LeaveRequestStatusPage.tsx:19` | Fixed | Disaring `student_id` milik sendiri; inti1: 0 baris |
| 05-03 | Form ceklis 3223:168425, 3223:186196 | Jalan masuk | "Absen Sekarang", tombol dari jadwal | Tidak ada tautan mana pun ke `/attendance/checklist/:id` | High | `routes.tsx:48` | Needs decision | Pertanyaan 1 |
| 05-04 | Semua halaman | Gagal dari server (5xx) | Pesan di halaman, "Coba Lagi" (3223:177104) | Dilempar ke `/error/500` | High | `src/core/api/api.ts` | Fixed | Pesan dan "Coba lagi" di halaman; gagal simpan tampil di modal |
| 05-05 | Semua halaman staf dan guru 3223:162013 | Sub-tab | "Absensi", "Rekap Absensi", "Surat Diunggah" (wali: juga "Tinjau Izin/Sakit") | Tidak ada; `/permission-letters` tidak punya tautan sama sekali | High | `pages/*` | Fixed | Sub-tab sesuai peran |
| 05-06 | Daftar absensi 3223:162013 | Filter | Rentang tanggal, Kelas, Siswa, Status; satu baris | Satu tanggal saja, tanpa Siswa, ada "Reset"; tinggi isian tidak sejajar (beda 24) | High | `pages/AttendanceListPage.tsx:95` | Fixed | Rentang, Kelas, Siswa, Status sejajar (y 263, tinggi 40). Siswa disembunyikan untuk guru (403) |
| 05-07 | Daftar absensi 3223:162013 | Lima kartu ringkasan | Tidak ada | Ada | Medium | `pages/AttendanceListPage.tsx:114` | Fixed | Dihapus |
| 05-08 | Daftar absensi 3223:162013 | Kolom | Siswa, Kelas (staf), Jam, Mata pelajaran + guru, Status + ikon riwayat, Aksi | Tanggal dulu; tanpa nama guru; kolom "Sumber" berisi kode mentah `manual_guru` | Medium | `pages/AttendanceListPage.tsx:140` | Fixed | Sesuai Figma; kolom Jam berisi pukul dan tanggal |
| 05-09 | Daftar absensi guru 3223:169555 | Tombol "Ubah" | Hanya di baris yang boleh diubah | Di semua baris (12 dari 12 pada hari kemarin), padahal server menolak | High | `pages/AttendanceListPage.tsx:33` | Fixed | 0 tombol di hari kemarin untuk guru; wali 12, waka kesiswaan 0 |
| 05-10 | Ubah absensi 3223:162364 | Isi modal | Nama, tanggal, jam di judul; kelas dan mapel; "Sebelumnya"; pilihan status; catatan; "Simpan" | Dropdown status dan kalimat teknis "disimpan sebagai manual_edit"; tanpa catatan dan status sebelumnya | High | `pages/AttendanceListPage.tsx:173` | Fixed | Sesuai Figma; catatan ikut terkirim |
| 05-11 | Data berubah / tidak ditemukan / terkunci 3223:162754, 3223:163151, 3223:170516 | Pesan di modal | Pesan, "Muat ulang" | Pesan saja, tanpa jalan keluar | Medium | `pages/AttendanceListPage.tsx:68` | Fixed | Peringatan dengan "Muat ulang", "Simpan" nonaktif |
| 05-12 | Rekap 3223:164584 | Filter | "Minggu Ini", "Bulan Ini", satu rentang tanggal, Kelas | Dua isian tanggal dan dropdown "Preset" | Medium | `pages/AttendanceRecapPage.tsx:46` | Fixed | Dua tombol, satu rentang, Kelas |
| 05-13 | Rekap 3223:164584 | Kartu dan kolom | Persen dari total; kolom dengan nama lengkap, "Hari Alpha", batang persen | Angka saja; kolom "H I S A D", "Total Sesi", "Alpha (Hari/TA)" | Medium | `pages/AttendanceRecapPage.tsx:68` | Fixed | Persen, nama kolom lengkap, batang |
| 05-14 | Rekap kosong 3223:165670 | "Export Excel" | Nonaktif; teks "Tidak ada data untuk diekspor pada rentang ini" | Tetap aktif | Medium | `pages/AttendanceRecapPage.tsx:37` | Fixed | Nonaktif, teks sesuai |
| 05-15 | Form ceklis 3223:168425 | Judul, tombol, tabel | "Kembali" di kiri; "Absensi — kelas, mapel, jam"; "Pilih Semua Hadir" di atas daftar; kolom No, Siswa, Status, Keterangan | "Absensi Kelas", dua tombol kanan, kartu di dalam kartu, tanpa nomor | Medium | `pages/AttendanceChecklistPage.tsx`, `components/AttendanceChecklistForm.tsx` | Fixed | Sesuai; daftar tetap berbentuk baris, bukan tabel, supaya muat di HP |
| 05-16 | Form ceklis tidak bisa dibuka 3223:169188, 3223:169275, 3223:186718, 3223:186802 | Judul, teks, tombol | Beda untuk tiap sebab; "Scan QR" bila guru belum konfirmasi | Satu kotak kuning yang sama; guru tidak diarahkan ke pindai QR | Medium | `pages/AttendanceChecklistPage.tsx:46` | Fixed | Judul dan tombol per sebab. Dua sebab fallback memakai kode server yang sama, jadi teksnya dari server |
| 05-17 | Form ceklis 3223:168425 | Kaki halaman | "23 Hadir · 1 Izin — 26 dari 26 siswa terisi", "Batal", "Simpan Absensi" | "Ringkasan: ..." termasuk status bernilai 0; tanpa "Batal" | Low | `pages/AttendanceChecklistPage.tsx:76` | Fixed | Sesuai Figma |
| 05-18 | Ajukan izin 3223:175470 | Wajib diisi | Jenis, keterangan, bukti wajib; tanpa isian tanggal | Ditulis "(opsional)" padahal server menolak bila kosong; tanggal bisa diubah padahal hanya hari ini yang diterima | High | `pages/LeaveRequestSubmitPage.tsx:75` | Fixed | Tiga isian wajib (Zod), tanpa tanggal |
| 05-19 | Unggah surat 3223:176293 | Judul, susunan, riwayat | "Unggah Surat"; satu isian per baris; jenis berupa dua tombol; "Riwayat unggahan Anda" | "Surat Izin & Dispensasi"; empat isian sebaris; tabel | Medium | `pages/PermissionLetterPage.tsx` | Fixed | Sesuai; judul riwayat "Riwayat unggahan" karena server mengirim surat sekelas |
| 05-20 | Ajukan izin 3223:175470, 175834, 175878, 175922, 175970, 176249 | State | Sisa waktu; ditutup; sedang ditinjau; disetujui; tidak ada jadwal; ajukan ulang | Tidak ada; form tetap terbuka setelah 09.00 dan baru ditolak saat dikirim | High | `pages/LeaveRequestSubmitPage.tsx` | Fixed | Semua state ada; "tidak ada jadwal" baru diketahui setelah kirim |
| 05-21 | Status pengajuan 3223:177027, 177167, 177505 | Susunan | Kartu pengajuan terakhir dengan penjelasan hasil, "Ajukan Ulang", lalu riwayat | Tabel dengan tanggal mentah "2026-12-24" dan "sakit" | Medium | `pages/LeaveRequestStatusPage.tsx` | Fixed | Kartu hari ini dan riwayat |
| 05-22 | Surat diunggah 3223:163912 | Judul, filter, kolom | "Surat yang Diunggah"; filter Kelas, Tanggal, Jenis surat; kolom Kelas dan Tanggal unggah | "Surat Izin & Dispensasi"; tanpa filter; tanpa kedua kolom | High | `pages/PermissionLetterPage.tsx` | Fixed | Sesuai Figma |
| 05-23 | Pratinjau surat 3223:164192 | "Lihat" | Modal pratinjau | Membuka tab baru | Medium | `pages/PermissionLetterPage.tsx:155` | Fixed | Modal lebar, gambar atau PDF |
| 05-24 | Semua halaman | Subjudul | Kalimat pendek per halaman | Kalimat teknis ("sesuai kontrak backend", "suntingan manual") | Low | `pages/*` | Fixed | Sesuai Figma |
| 05-25 | Semua halaman 3223:162013 | Jarak header, tab, filter, tabel | 20 | 16 | Low | `pages/*` | Fixed | 20 |
| 05-26 | Semua lencana status 3223:162013 | Arti warna | Izin biru, Sakit kuning, latar muda | Terbalik: Izin kuning, Sakit biru | Medium | `utils/index.ts:19` | Fixed | Izin biru, Sakit kuning, latar muda |
| 05-27 | Tabel daftar, rekap, surat | Kotak | Satu kotak; "Menampilkan 1 sampai 10 dari 248 data" | Tabel berbingkai di dalam kartu berbingkai; "Total 0 data • Halaman 1 / 1" | Low | `pages/*` | Fixed | Satu kotak, teks sesuai |
| 05-28 | Tidak punya akses 3223:165802, 168383, 177582, 181011 | Teks | Menyebut siapa yang boleh dan ke mana harus pergi | "Anda tidak memiliki izin untuk membuka halaman ini." | Low | `routes.tsx` | Fixed | Teks per halaman. Judul "Tidak Punya Akses" milik `src/core/routes`, tidak diubah |
| 05-29 | Riwayat absensi 3223:176807 | Judul, filter, isi | "Riwayat Absensi"; satu rentang tanggal; kartu "Sedang Izin/Sakit Hari Ini"; ringkasan "3 dari 6 jam pelajaran Hadir" | "Kehadiran Saya"; dua tanggal + preset; lima kartu angka; tanpa kartu izin/sakit | High | `pages/MyAttendancePage.tsx` | Fixed | Sesuai, kecuali kalender (05-30) |
| 05-30 | Riwayat absensi 3223:176807 | Kalender bulan | Ada, warna per hari | Daftar per tanggal | Medium | `pages/MyAttendancePage.tsx` | Needs decision | Pertanyaan 3 |
| 05-31 | Tinjau izin 3223:189320, 189471, 189649 | Susunan dan konfirmasi | Daftar kiri, pratinjau kanan; modal "Setujui pengajuan?" / "Tolak pengajuan?" yang menjelaskan akibatnya | Tabel; satu klik langsung memutuskan, padahal final | High | `pages/LeaveRequestReviewPage.tsx:29` | Fixed | Dua kolom dan modal konfirmasi |
| 05-32 | Form ceklis kosong 3223:169314 | Status awal | Kosong | Semua sudah "Hadir" karena server mengirim begitu; "Pilih Semua Hadir" tidak pernah berguna | Medium | `hooks/useAttendanceForm.ts:7` | Needs decision | Pertanyaan 2 |
| 05-33 | Daftar absensi 3223:162013, 187119 | Data yang tidak ada di API | "Hari ini: 6 dari 6 jam Hadir"; "Jam ke-3"; tanda alpha di samping nama; "14 hari Alpha" | Tidak ada | Medium | `services/studentAttendanceService.ts` | Needs decision | Pertanyaan 5 |
| 05-34 | Akun guru + wali 3223:188235 | Tab dan ringkasan harian | "Kelas yang Diajar" / "Kelas Perwalian" | Tidak ada | Medium | `pages/AttendanceListPage.tsx` | Needs decision | Pertanyaan 6 |
| 05-35 | Baris jadwal tanpa guru 3223:187119 | "Absen Sekarang (Guru Tidak Hadir)" | Ada | Tidak ada | High | `pages/AttendanceListPage.tsx` | Needs decision | Pertanyaan 1 |
| 05-36 | M daftar, rekap, surat 3223:174058, 174978, 193834 | Bentuk daftar | Kartu per baris; tombol utama menempel di bawah | Tabel digeser di dalam kotaknya | Medium | `pages/*` | Needs decision | Pertanyaan 4 |
| 05-37 | Bukti 3223:175470, 177621 | Kotak unggah | Area seret file; di HP "Kamera" dan "Galeri" | Isian file biasa | Medium | `pages/LeaveRequestSubmitPage.tsx`, `PermissionLetterPage.tsx` | Needs decision | Pertanyaan 3 |
| 05-38 | Tinjau izin 3223:189320 | Isian tanggal | Tidak ada di Figma | Mengganti tanggal tidak memuat data tanggal itu | Medium | `pages/LeaveRequestReviewPage.tsx:21` | Fixed | Permintaan memakai tanggal terpilih (`date=2026-12-23`) |

Status di tabel A adalah keadaan sebelum perbaikan. Sesudah perbaikan yang tersisa: 05-03, 30, 32, 33, 34, 35, 36, 37.

## C. Perubahan kode

- `src/core/api/api.ts`: halaman dan alamat API section ini ditambahkan ke daftar pesan gagal di halaman. Blok `error:returnTo` di file yang sama **bukan** dari audit ini.
- `pages/`: delapan halaman disusun ulang, logika dipindah ke hook. `AlphaWarningsPage` tidak diubah.
- `hooks/`: baru `useAttendanceListPage`, `useEditAttendance`, `useAttendanceRecapPage`, `useMyAttendancePage`, `useMyLeaveRequests`, `useLeaveRequestSubmit`, `useLeaveReview`, `usePermissionLetters`, `usePermissionLetterListPage`, `usePermissionLetterUpload`; diubah `useAttendanceForm`, `useAttendanceRecap`, `useLeaveRequests`.
- `components/`: bagian kecil lokal section (tab, kartu filter, kartu state, lencana, modal ubah, modal keputusan, pratinjau).
- `schemas/`: validasi Zod untuk pengajuan dan surat.
- `utils/`, `routes.tsx`: warna status, format tanggal, batas 09.00 WIB, aturan tombol "Ubah", pesan akses.

## D. Kepatuhan

- `src/components/` dan `src/styles/` tidak diubah. Tidak ada dependensi baru.
- Halaman tidak memanggil API, tidak memvalidasi, dan tidak punya `useState`/`useEffect`.
- Lint 74 peringatan (acuan 75). Type-check: 18 galat acuan, 0 di section ini; 3 galat lain ada di `src/features/errors/pages/ErrorPage.tsx`.
- Build di folder kerja **gagal** karena `ErrorPage.tsx` (sedang diubah pihak lain, 12.38) mengimpor `features/server-status/hooks/useServerStatus` yang belum ada. Salinan dengan `ErrorPage.tsx` versi commit terakhir: lolos.

## E. Regresi

- Diperiksa di Chrome, 1440 (58 state) dan 390 (16 state): tidak ada halaman yang melebar ke samping dan tidak ada galat halaman. Satu kali putaran 1440 terganggu muat ulang Vite saat file lain berubah; state yang gagal diulang dan lolos.
- Warna lencana status ikut berubah di rekap kegiatan section 04, karena memakai konstanta yang sama. Tampilan halaman itu tidak dibuka ulang.

## Yang belum dicek

- Simpan sungguhan ke server (absensi, izin, surat, setujui, tolak): semua lewat respons tiruan.
- Form ceklis terbuka dengan data asli, karena guru harus konfirmasi hadir dulu dan itu mengubah data uji.
- Unduhan Excel asli, pratinjau PDF, dan gambar surat asli (data uji tidak punya surat).
- Akun rangkap guru + wali, dan waka kurikulum (memakai jalur kode yang sama dengan admin).
- Frame antar-peran yang gambarnya tidak dibuka satu per satu.

## Pertanyaan untuk user

1. Dari mana guru dan wali membuka form ceklis? Sekarang tidak ada tombolnya. Saran: "Absen Sekarang" di jadwal mengajar, dan baris "guru tidak hadir" untuk wali.
2. Status awal form ceklis: kosong seperti Figma, atau tetap "Hadir" seperti yang dikirim server?
3. Kalender bulan di Riwayat Absensi dan kotak seret file (dengan Kamera/Galeri di HP) belum punya komponen. Dibuat?
4. Di HP, tabel diubah menjadi kartu seperti Figma, atau tetap digeser?
5. "Jam ke-", "Hari ini: n dari n jam", tanda alpha di samping nama, dan total hari Alpha belum dikirim API. Ditambah di backend?
6. Akun guru + wali: perlu tab "Kelas yang Diajar" / "Kelas Perwalian"?
