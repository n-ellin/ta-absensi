# Log perubahan dan serah terima

Dibaca di awal dan diperbarui di akhir setiap tugas. Aturan dan format entri ada di `AGENTS.md` bagian 8.

## Log perubahan

### 31 Des 2026 02.16 · Antigravity · fix(ui): auto-tutup grup sidebar saat pindah menu & bebaskan kursor TimeInput
- Diminta: (1) saat pindah ke menu lain, grup menu Jadwal di sidebar otomatis tertutup; (2) form jam (`TimeInput`) bisa diedit/dihapus bebas di posisi kursor mana saja, tidak harus dari belakang
- Berkas: src/components/layout/MainLayout.tsx, src/components/ui/TimeInput/TimeInput.tsx
- Perubahan: `MainLayout` mereset `expandedGroups` pada perubahan `location.pathname` sehingga hanya grup menu aktif yang terbuka. `TimeInput` menghapus pemaksaan `setSelectionRange` ke akhir input (`useLayoutEffect` dan `onFocus`), serta memperbaiki `Backspace` di sebelah `:` agar menghapus digit tepat sebelum `:` bukan digit paling belakang
- Diperiksa: `rtk bypass npm run lint` sedang dijalankan; belum dites di browser 1440/390
- Sisa: cek manual di browser untuk perilaku sidebar dan edit/hapus di tengah `TimeInput`; jalankan `npm run build` di terminal lokal; lalu commit

### 31 Des 2026 01.47 · Antigravity · feat(student-attendance): aktifkan tampilan fitur dispensasi (FP-01, FP-08, FP-11, FP-12)
- Diminta: cek ketersediaan fitur dispensasi di BE lalu tampilkan kembali menu/halaman dispensasi di FE yang sebelumnya disembunyikan flag `PRD_REVISI`
- Berkas: src/features/student-attendance/routes.tsx, src/features/student-attendance/components/AttendanceTabs.tsx, src/features/student-attendance/pages/DispensationSubmitPage.tsx, src/features/student-attendance/pages/LeaveRequestReviewPage.tsx, src/features/student-attendance/pages/LeaveRequestStatusPage.tsx, src/features/schedule/components/ActivityRecap.tsx, src/features/student-attendance/hooks/usePermissionLetterListPage.ts
- Perubahan: BE (`D:\TA ABSENSI\TA\e-absensi-backend`) sudah memiliki `dispensation_controller.go` (`/api/v1/dispensations`), `dispensation_status`, dan `auto_from_dispensation`. Guard `PRD_REVISI` dilepas khusus untuk fitur dispensasi (route `/dispensasi`, `/tinjau-dispensasi`, tab Dispensasi, form pengajuan dispensasi, tab tinjau, tautan Dispensasi Saya, filter `auto_from_dispensation`, serta pemisahan daftar surat pulang `pulang_tatib`). Fitur non-dispensasi seperti `LateAttendancePage` tetap di balik `PRD_REVISI`
- Diperiksa: `rtk bypass npm run lint` lolos (53 warnings, 0 errors); `npm run build` gagal di sandbox (`EPERM` pada `node_modules\.vite-temp\`); belum dites di browser 1440/390
- Sisa: jalankan `npm run build` di terminal lokal, tes end-to-end dispensasi di browser (pengajuan, tinjau, riwayat, notifikasi, log), lalu commit

### 31 Des 2026 01.36 · Antigravity · test(schedule): verifikasi FE & tambah smoke test regresi T04-11
- Diminta: verifikasi 6 titik FE untuk bug sinkronisasi jam kegiatan (T04-11 / E04-F06) dan tambah 1 smoke test regresi di `e-absensi-tests/tests/epic-04-jadwal.spec.ts`
- Berkas: e-absensi-tests/tests/epic-04-jadwal.spec.ts (untracked)
- Perubahan: kode aplikasi FE sudah benar dan tidak diubah. Ditambahkan 1 test Playwright `T04-11: ubah jam kegiatan di Daftar Jadwal ikut sinkron ke Kegiatan Sekolah` memakai `masuk(page, 'ADMIN')` dengan nama unik timestamp
- Diperiksa: `rtk bypass npm run lint` lolos (53 warnings, 0 errors); Playwright `epic-04-jadwal.spec.ts` dijalankan user: 18 passed, 1 skipped (T04-11 skip karena belum ada baris bertipe kegiatan di rentang tanggal default `/jadwal/daftar`)
- Sisa: tambahkan 1 kegiatan di `/jadwal/daftar` lalu jalankan ulang `-g "T04-11"`; belum di-commit (folder `e-absensi-tests/` untracked)

### 31 Des 2026 00.43 · Antigravity · fix(student-attendance): perbaiki keterangan guru tidak hadir di ceklis (belum diverifikasi)
- Diminta: T05-38/E05-F02 — muncul "Kehadiran Anda terkonfirmasi Hadir" saat guru tercatat tidak hadir dan Wali Kelas membuka form ceklis
- Berkas: src/features/student-attendance/components/AttendanceChecklist.tsx
- Perubahan: jika `data.teacher_attendance.status === 'tidak_hadir'`, tampilkan `Alert variant="warning"` berisi "Guru tercatat tidak hadir. Anda mengisi absensi sebagai pengganti." (bukan `Alert variant="success"` Hadir)
- Diperiksa: belum diverifikasi di sandbox (lint/build kendala sandbox sebelumnya); belum dites di browser 1440/390
- Sisa: jalankan `npm run lint`, `npm run build`, tes browser sebagai Wali Kelas pada jadwal dengan guru Tidak Hadir, lalu commit

### 31 Des 2026 00.42 · Antigravity · fix(master-data): tangani tanggal kosong di fmtDate Tahun Ajaran (belum diverifikasi)
- Diminta: T03-13/E03-F05 — tanggal selesai yang kosong tampil sebagai "Invalid Date" pada Tahun Ajaran 2026/2027
- Berkas: src/features/master-data/pages/TahunAjaran.tsx
- Perubahan: `fmtDate` mengembalikan `"Belum diatur"` jika `iso` kosong atau bukan tanggal valid (`Number.isNaN(d.getTime())`)
- Diperiksa: belum diverifikasi di sandbox (lint/build kendala sandbox sebelumnya); belum dites di browser 1440/390
- Sisa: jalankan `npm run lint`, `npm run build`, tes browser Data Master > Tahun Ajaran, lalu commit

### 31 Des 2026 00.28 · Antigravity · fix(notifications): perbaiki canOpen untuk notifikasi kegiatan (belum diverifikasi)
- Diminta: T12-08/E12-F01 — notifikasi kegiatan tidak bisa dibuka oleh Siswa dan Siswa Inti karena pesan "Halaman tujuan tidak tersedia untuk akun atau perangkat Anda"
- Berkas: src/features/notifications/utils/notification.ts
- Perubahan: ubah `canOpen` dari `.find(...)` ke `.some(...)` agar mengecek semua item menu yang cocok dengan `path` atau `activePaths`, tidak berhenti di `jadwal-mengajar` (milik `guru_mapel`) sebelum `jadwal-kelas` (milik `wali_kelas`, `siswa_inti`, `siswa`)
- Diperiksa: belum lolos verifikasi. Di sandbox: `npm run lint` dan `npx eslint` mengembalikan JSON parse error tanpa output (exit 1), `npm run build` gagal `EPERM` saat menulis `node_modules\.vite-temp\`. Belum dites di browser 1440/390
- Sisa: jalankan `npm run lint`, `npm run build`, tes browser (Siswa, Siswa Inti, Wali Kelas tanpa Guru, Guru), lalu commit

### 30 Des 2026 08.27 · OpenCode · fix(student-attendance): pisahkan filter ambang dari kotak jumlah siswa
- Diminta: T05-11/E05-F10 — filter ada di ambang (ruler); harus filter sendiri terpisah dari kotak jumlah siswa; pakai komponen reusable
- Berkas: src/features/student-attendance/pages/AlphaWarningsPage.tsx, src/features/student-attendance/pages/alphaWarnings.css
- Perubahan: alpha-ruler jadi tampilan saja (div, bukan tombol); tambah Dropdown "Ambang" (3/5/9 hari) di page-header bersama filter Kelas; sorot kotak aktif pakai data-active
- Diperiksa: lint tanpa peringatan baru, build lolos; belum dites di browser 1440/390
- Sisa: tes browser; data & endpoint tidak berubah

### 30 Des 2026 08.14 · OpenCode · fix(homeroom): tampilkan daftar undang siswa saat tab dibuka
- Diminta: T09-04/E09-F03 — daftar siswa kosong saat halaman Undang Siswa dibuka, baru muncul setelah dicari; keputusan user: daftar langsung tampil
- Berkas: src/features/homeroom/views/Classroom.tsx
- Perubahan: buang syarat `!!search` pada `useData` supaya `GET /eligible-students` jalan saat tab dibuka (q kosong tetap dibolehkan backend, maks 100); hapus cabang Notice "Cari siswa untuk diundang"; pesan kosong dibedakan: tanpa query "Belum ada siswa aktif tanpa kelas", dengan query pesan lama
- Diperiksa: lint (tanpa peringatan baru), build lolos; belum dites di browser 1440/390
- Sisa: tes browser; aturan tolak siswa berkelas tidak berubah (invite() + backend)

### 29 Des 2026 13.44 · Claude Code · kolom centang di tab FE vs PRD
- Diminta: ganti label kelompok dengan kolom centang
- Berkas: tidak ada kode yang berubah. Spreadsheet: tab FE vs PRD
- Perubahan: kolom Kelompok diganti kotak centang "Ada di PRD", "Ada di FE", "Ada di BE"
- Diperiksa: isi semua baris dan contoh format dibaca ulang lewat API; tampilan belum dilihat di browser
- Sisa: sama dengan entri sebelumnya

### 29 Des 2026 13.43 · Claude Code · tab FE vs PRD di spreadsheet testing
- Diminta: tab berisi (1) fitur yang sudah ada di FE sesuai PRD tetapi belum ada di BE, (2) bagian FE yang melebihi PRD
- Berkas: tidak ada kode yang berubah. Spreadsheet: tab baru "FE vs PRD"
- Perubahan: 30 baris FP-01 sampai FP-30: 18 kelompok 1, 12 kelompok 2, lengkap dengan dropdown
- Diperiksa: menu, rute, kartu Beranda, dan hak akses FE dibandingkan dengan PRD Epic 1-14; isi, dropdown, dan format dibaca ulang lewat API. Tampilan tab belum dilihat di browser
- Sisa: keputusan tim untuk FP-19, FP-20, FP-28, FP-29, FP-30. FP-21 sampai FP-27 tinggal PRD yang disesuaikan

### 29 Des 2026 13.31 · Claude Code · tab Mismatch Sistem di spreadsheet testing
- Diminta: tab baru berisi ketidakcocokan antar sistem (PRD, FE, BE, DB)
- Berkas: tidak ada kode yang berubah. Spreadsheet: tab baru "Mismatch Sistem"; Testing Sistem H154 dan U154 (T10-09)
- Perubahan: 37 baris MM-01 sampai MM-37 (13 Tinggi, 16 Sedang, 8 Rendah), lengkap dengan dropdown. Penyebab T10-09 dikoreksi: yang masih memakai koneksi browser hanya langkah catat log (s.audit.LogTx) di Run
- Diperiksa: isi, dropdown, dan format dibaca ulang lewat API. 13 baris sudah dites, 24 baris hanya dari membaca kode. Tampilan tab belum dilihat di browser
- Sisa: keputusan tim untuk MM-18, MM-21, MM-30. Butir kecil di KEKURANGAN-BE.md tidak semuanya dimasukkan. Tab Petunjuk belum menyebut tab baru

### 29 Des 2026 13.22 · Claude Code · perbarui PRD Epic 1-14 dari Superhuman Docs
- Diminta: unduh PRD dari https://docs.superhuman.com/d/TA-XII-RPL-1_dIppWbC-aSA jadi Markdown dan ganti isi folder PRD EPIC
- Berkas: 14 berkas di D:/TA ABSENSI/TA/prd/PRD/PRD EPIC (nama tetap). Tidak ada kode yang berubah
- Perubahan: isi mengikuti versi situs 27 Des 2026. Versi lama (8 Des) ada di D:/TA ABSENSI/TA/prd-lama/PRD EPIC 8 Des 2026
- Diperiksa: 327 tabel terbaca utuh; Epic 5 dicocokkan dengan tampilan situs. Epic lain hanya dibandingkan dengan versi lama
- Sisa: PRD Utama dan PRD Desain belum diperbarui. Nomor baris PRD yang disebut di berkas audit bisa bergeser, terutama Epic 5

### 29 Des 2026 13.06 · Claude Code · rapikan tabel dan isi Penjelasan Detail di Testing Sistem
- Diminta: samakan format dan dropdown baris baru; tambah kolom penjelasan yang mudah dibaca untuk kasus Failed dan Blocked
- Berkas: tidak ada kode yang berubah. Spreadsheet: tab Testing Sistem
- Perubahan: baris 178-182 masuk tabel beserta dropdown; kolom U "Penjelasan Detail" terisi di 19 Failed, 18 Blocked, dan T11-08
- Diperiksa: isi dibaca ulang, ID sesuai barisnya, kolom A-T tidak berubah. Penyebab T09-04, T05-01, T05-11, dan R04 dari membaca kode, belum dites ulang di browser
- Sisa: tes ulang T05-01 dan R04; keputusan tim untuk T09-04 dan T14-05

### 29 Des 2026 12.50 · Claude Code · testing semua fitur termasuk simpan data
- Diminta: tes semua fitur walau mengubah database asli; catat semua hasil di tab Testing Sistem; kode jangan diubah
- Berkas: tidak ada kode yang berubah. Spreadsheet: semua kasus terisi kecuali yang terhalang (Blocked)
- Perubahan: bug baru di sheet: T04-11, T05-36, T10-09, T11-08 (retest) dari backend; T14-05 dari frontend. T03-05 lolos saat dites ulang
- Diperiksa: database asli untuk alur harian; migrasi, izin, dan kasus lewat waktu di salinan database yang sudah dihapus. Cadangan: `D:/TA ABSENSI/absensi-sebelum-tes-semua-fitur-20261229-122419.dump`
- Sisa: data uji di database asli (jadwal 164 dan 191 tanggal 29 Des beserta absensi dan jurnalnya, surat pulang, akun nonaktif "UJI Siswa 056697"); kasus sebelum pukul 09.00, login Google, dan PRD revisi masih Blocked

### 29 Des 2026 12.22 · Claude Code · testing web dengan database utama dan catat bug
- Diminta: testing memakai PRD, tab Testing Sistem, akun dan data asli; bug dicatat di tab Testing Sistem
- Berkas: tidak ada kode yang berubah. Spreadsheet: T12-08 dan T08-07 menjadi Failed; baris baru T09-08, T03-13, T05-38, T05-39, T12-10
- Perubahan: 7 bug dicatat, 4 di antaranya butuh backend (T08-07, T09-08, T05-39, T12-10)
- Diperiksa: 187 tes Playwright (181 lolos, 3 gagal bukan bug aplikasi, 3 dilewati), lint 52, build lolos, halaman menu 8 peran di 1440. Permintaan simpan diblokir; login tetap menambah sesi
- Sisa: kasus yang menyimpan data belum dites, menunggu izin dan cadangan database; kata sandi GURU_2 di `e-absensi-tests/.env` tidak cocok

### 28 Des 2026 15.34 · Claude Code · pindahkan Playwright ke port 5173
- Diminta: tes harus jalan di localhost:5173 karena CORS backend
- Berkas: `e-absensi-tests/playwright.config.ts`, `cek-web.ts` (baru), `MULAI-DARI-SINI.md`, `CARA-PAKAI.md`
- Perubahan: port 5199 diganti 5173. Tes berhenti dengan pesan jelas kalau 5173 sedang dipakai proyek lain, supaya tidak mengetes web yang salah
- Diperiksa: tes form login lolos di 5173 (1440 dan 390); pengecekan berhenti saat 5173 diisi web lain tiruan. Halaman login dibuka sekali sebelum tes karena frontend lambat saat baru menyala dan sempat menggagalkan tes pertama
- Sisa: login ke backend asli belum diuji; belum di-commit

### 28 Des 2026 15.28 · Claude Code · tutorial Playwright dari 0
- Diminta: file tutorial dari 0 yang mudah dipahami sekali baca
- Berkas: `e-absensi-tests/MULAI-DARI-SINI.md` (baru), `CARA-PAKAI.md` (satu baris penunjuk)
- Perubahan: empat langkah dari percobaan pertama tanpa backend sampai membaca hasil merah
- Diperiksa: perintah Langkah 1 dijalankan. Langkah menyalakan backend diambil dari briefing dan tidak dijalankan
- Sisa: belum di-commit

### 28 Des 2026 15.22 · Claude Code · tulis tes Playwright untuk seluruh sistem
- Diminta: semua langkah tes ditulis ke file, termasuk alur yang menyimpan data; pengujiannya dijalankan user sendiri
- Berkas: `e-absensi-tests/`: `.env` (akun tes, di-gitignore), `tests/` (bantuan, lupa-sandi, peran, halaman, epic-01 sampai epic-14), `tests-simpan/` (6 file alur dan `alat.ts`), `playwright.config.ts`, `package.json`, `CARA-PAKAI.md`
- Perubahan: `npm test` menjalankan 187 tes yang tidak menyimpan data. 17 tes yang mengubah data dipisah ke `npm run test:simpan` dan terkunci sampai `SIMPAN=ya` di `.env`, supaya database utama tidak berubah tanpa sengaja
- Diperiksa: dicocokkan dengan API tiruan dan mode demo, bukan backend asli. Kunci `SIMPAN=tidak` melewati semua 17 tes. Lint dan build tidak dijalankan karena kode aplikasi tidak berubah
- Sisa: belum dijalankan ke backend dan akun asli; `Isi Absensi` dari Absensi Kelas, pindah otomatis setelah kode cadangan, serta form kosong kelas dan guru (epic-03) belum bisa dicocokkan; alur `04-izin-sakit` baru dicocokkan per bagian; belum di-commit

### 28 Des 2026 14.44 · Claude Code · siapkan konfigurasi Playwright
- Diminta: Playwright siap dijalankan
- Berkas: `e-absensi-tests/playwright.config.ts`, `package.json`, `tests/login.spec.ts` (baru)
- Perubahan: port khusus 5199 yang menyala otomatis, ukuran 1440 dan 390, satu tes per satu waktu karena database dipakai bersama, laporan HTML, dan perintah `npm test`, `npm run test:ui`, `npm run report`. `example.spec.ts` bawaan dilewati, tidak dihapus
- Diperiksa: tes form login kosong lolos di 1440 dan 390. Lint dan build tidak dijalankan karena kode aplikasi tidak berubah
- Sisa: login dengan akun belum diuji karena backend 8080 mati; tes per peran belum ada; belum di-commit

### 28 Des 2026 14.40 · Claude Code · ganti PRD Epic gabungan dengan isi dokumen online
- Diminta: sumbernya harus tautan docs.superhuman.com, bukan salinan lokal yang sudah lama
- Berkas: `e-absensi-tests/PRD_EPIC_GABUNGAN.md` (menggantikan versi pada entri di bawah)
- Perubahan: 14 halaman PRD EPIC dan 327 tabelnya diambil dari dokumen online, perubahan terakhir 27 Des 2026 19.10; tanpa halaman Desain, PRD Utama, dan SOP
- Diperiksa: semua teks halaman ada di berkas, jumlah isi kolom tabel cocok dengan data dokumen. Lint, build, dan browser tidak dijalankan karena tidak ada kode aplikasi yang berubah
- Sisa: `prd/PRD/PRD EPIC` di laptop lebih lama dari dokumen online, paling banyak beda di Epic 5; belum di-commit

### 28 Des 2026 14.33 · Claude Code · gabungkan PRD Epic untuk automation testing
- Diminta: PRD Epic (tanpa PRD Desain) dijadikan satu berkas untuk automation testing
- Berkas: `e-absensi-tests/PRD_EPIC_GABUNGAN.md` (baru)
- Perubahan: 14 PRD Epic disalin utuh dari folder PRD lokal (8 Des 2026), ditambah daftar isi dengan nomor baris
- Diperiksa: isi tiap Epic cocok dengan berkas sumber. Lint, build, dan browser tidak dijalankan karena tidak ada kode aplikasi yang berubah
- Sisa: dokumen online (docs.superhuman.com) tidak bisa dibuka, jadi belum dibandingkan dengan salinan lokal; belum di-commit

### 27 Des 2026 22.34 · Antigravity · refactor(ui): satukan tombol lihat/detail tabel memakai DetailButton
- Diminta: tombol lihat/detail/link di tabel yang masih tidak konsisten
- Berkas: `src/components/ui/ActionButtons/ActionButtons.tsx`, `src/features/activity-log/components/ActivityLogTable.tsx`, `src/features/student-attendance/components/DispensationHistory.tsx`, `PermissionLetterList.tsx`, `pages/AlphaWarningsPage.tsx`, `src/features/teacher-attendance/components/AttendanceTable.tsx`
- Perubahan: tambah prop `to` dan `ariaLabel` ke `DetailButton` agar sama seperti `EditButton`, lalu ganti tombol Lihat/Detail/Lihat Siswa di 5 tabel ke `DetailButton` (`border-radius: 8px`)
- Diperiksa: `npm run lint` lolos (0 error, 51 peringatan). `npm run build` dan browser 1440/390 belum diuji
- Sisa: belum di-commit; perubahan `EditButton` sebelumnya sudah di-push di commit `77826ae`

### 27 Des 2026 22.30 · Antigravity · refactor(ui): satukan tombol edit tabel memakai EditButton
- Diminta: tombol edit di tabel dijadikan 1 komponen reusable karena rounded tidak konsisten
- Berkas: `src/components/ui/ActionButtons/ActionButtons.tsx`, `ActionButtons.css`, `src/features/master-data/pages/Guru.tsx`, `Mapel.tsx`, `TahunAjaran.tsx`, `src/features/schedule/pages/ScheduleListPage.tsx`, `HolidayPage.tsx`, `WeeklyPatternPage.tsx`, `src/features/schedule/components/ActivityRecap.tsx`, `src/features/student-attendance/pages/AttendanceListPage.tsx`
- Perubahan: memakai ulang `EditButton` yang sudah ada (tambah prop `to` untuk tautan dan `ariaLabel`, `text-decoration: none`) sehingga semua tombol edit di tabel konsisten `border-radius: 8px`; menghapus impor `Link` tidak terpakai di `TahunAjaran.tsx`
- Diperiksa: `npm run lint` lolos (0 error, 52 peringatan sebelum `Link` dihapus di `TahunAjaran.tsx`). `npm run build` gagal di sandbox karena `EPERM` saat menulis `node_modules/.vite-temp`; browser 1440/390 belum diuji
- Sisa: belum di-commit; perlu dijalankan `npm run build` di luar sandbox dan dicek di browser 1440/390

### 27 Des 2026 22.07 · Claude Code · fix(student-attendance): tampilkan absensi yang belum diisi setelah scan
- Diminta: commit perbaikan pada entri di bawah
- Berkas: enam berkas yang disebut di entri itu
- Perubahan: commit `1ba8487` di `enjellina`, belum di-push
- Diperiksa: sama dengan entri di bawah
- Sisa: uji dengan akun guru, scan QR, dan backend asli. Perubahan layout, beranda, dan profil masih belum di-commit

### 27 Des 2026 22.04 · Claude Code · periksa absensi yang ditinggalkan setelah scan
- Diminta: guru yang scan lalu klik Batal tetap bisa mengisi absensinya dari menu Absensi Kelas
- Berkas: tidak ada kode yang diubah. Perbaikannya sudah ada dan belum di-commit, tanpa entri log: `UnfilledAttendance.tsx`, `useAttendanceListPage.ts`, `AttendanceListPage.tsx`, `studentAttendanceService.ts`, `teacherAttendanceService.ts`, `teachingService.ts`
- Perubahan: kartu "Absensi belum diisi" dengan tombol "Isi Absensi" di Absensi Kelas, mengikuti rentang tanggal filter
- Diperiksa: build lolos, lint 49 peringatan; Chrome 1440/390 dengan API tiruan (batal, isi lagi, simpan, gagal lalu coba lagi; guru yang juga wali hanya di 1440). Belum diuji dengan akun, scan QR, dan backend asli
- Sisa: menunggu izin user untuk commit enam berkas itu

### 27 Des 2026 21.53 · Antigravity · style(focus): hilangkan border double pada tombol Pilih File
- Diminta: tombol "Pilih File dari Komputer" masih memiliki border double saat fokus
- Berkas: `src/features/student-attendance/components/EvidenceField.css`
- Perubahan: mengganti `outline: 2px solid` + `outline-offset: 2px` pada `.evidence__pick:focus-within` menjadi `outline: none; border-color: var(--color-border-focus); box-shadow: none;`
- Diperiksa: lint, build, dan browser 1440/390 belum diuji
- Sisa: belum di-commit

### 27 Des 2026 21.40 · Antigravity · style(focus): hilangkan border fokus double agar satu garis seperti search bar
- Diminta: border aktif yang double (`border` + `outline` dengan `outline-offset`) disamakan dengan border aktif search bar
- Berkas: `src/styles/index.css`, `src/components/ui/DatePicker/DatePicker.css`, `src/components/ui/Dropdown/Dropdown.css`
- Perubahan: mengganti `outline: 2px solid` + `outline-offset` pada `:focus-visible` global, `DatePicker`, dan `Dropdown` tag-remove menjadi `outline: none; border-color: var(--color-border-focus); box-shadow: none;`
- Diperiksa: lint, build, dan browser 1440/390 belum diuji
- Sisa: belum di-commit

### 27 Des 2026 21.44 · Claude Code · cocokkan KEKURANGAN-BE dengan PRD revisi
- Diminta: memastikan daftar kekurangan backend sudah sesuai PRD revisi
- Berkas: `audit/KEKURANGAN-BE.md`
- Perubahan: nomor 29 tidak lagi menunggu keputusan (rumus dikunci PRD); aturan rinci ditambah di nomor 58, 63, 64, 66; nomor 70 baru (kode galat migrasi). Total 51
- Diperiksa: semua kalimat baru PRD Epic 1-14 dibaca dan dicocokkan dengan daftar; kode `origin/main` 026088a dibaca, tidak dijalankan
- Sisa: nomor 29 perlu disepakati, jam yang belum berlangsung ikut dibagi atau tidak. Rekap Absensi di frontend memakai angka server, jadi ikut benar setelah backend diperbaiki

### 27 Des 2026 21.39 · Claude Code · push dan panduan perubahan
- Diminta: push, dan satu berkas mudah dibaca berisi perubahan per role dan menu serta per epic, role, dan nama frame Figma
- Berkas: `audit/PANDUAN-PERUBAHAN.md` (baru)
- Perubahan: 19 commit (`8ee76ce` sampai `d5d294d`) di-push ke `origin/enjellina`
- Diperiksa: tidak ada berkas rahasia di commit; jumlah frame dicocokkan (228)
- Sisa: tidak ada

### 27 Des 2026 21.35 · Claude Code · Spreadsheet testing: kosongkan kolom isian penguji
- Diminta: data di spreadsheet jangan diisi agent; diisi manual oleh Enjellina dan Ema
- Berkas: spreadsheet "Testing QA E-Absensi", tab Testing Sistem
- Perubahan: Status 22 kasus baru kembali Not Tested, Catatan dan Prioritasnya kosong; T05-01, T05-05, T14-10 dikembalikan seperti semula. Entri sebelumnya yang menyebut Blocked dan Ready to Retest tidak berlaku lagi
- Diperiksa: isi sel dibaca dulu, belum ada ketikan penguji yang tertimpa
- Sisa: agent hanya boleh menulis skenario (ID, fitur, role, prasyarat, langkah, hasil diharapkan) dan pembagian penguji

### 27 Des 2026 21.35 · Claude Code · docs(audit): urutkan KEKURANGAN-BE untuk dikirim ke tim backend
- Diminta: perbarui berkas kekurangan backend, urut Kritis, Tinggi, Sedang, Rendah
- Berkas: `audit/KEKURANGAN-BE.md`
- Perubahan: bagian A dan B lama digabung menjadi satu daftar kerja per prioritas; bagian C dan D lama menjadi B dan C; ditambah tabel "Perlu disepakati dulu". Nomor tidak berubah
- Diperiksa: `git ls-remote` backend (tidak ada commit baru); nomor 27, 61, 68 dibaca ulang di kode; jumlah dan nomor baris dicocokkan
- Sisa: T11-08 berstatus Passed, tetapi kode nomor 27 masih salah; perlu dites ulang

### 27 Des 2026 21.29 · Claude Code · feat: revisi PRD di frontend, Figma lewat 7 hari, dan daftar testing
- Diminta: kerjakan di FE semua yang ada di Figma tapi belum ada, desain absensi lewat 7 hari, perbaiki Pilih Semua Hadir, dan sesuaikan daftar testing beserta pengujinya. Tetap di branch `enjellina`, tanpa push
- Berkas: 8 commit `cc63ca3` sampai `d5d294d`; Figma E4-37, E4-38, E5-262 sampai E5-265; spreadsheet "Testing QA E-Absensi"; `KEKURANGAN-BE.md`, `PERUBAHAN-FIGMA.md`
- Perubahan: langsung aktif: Pilih Semua Hadir, bagian "Belum tercatat", label notifikasi dan log dispensasi. Di balik `VITE_PRD_REVISI=true` (bawaan mati) karena backend belum ada: dispensasi, izin per jam dan sakit 3 hari, jam pulang, awal Semester 2, alasan 2 ke 1, tanggal migrasi, catat lewat 7 hari
- Spreadsheet: 22 kasus baru (T01-18, 19; T03-10 sampai 12; T05-26 sampai 37; T08-07; T09-07; T10-10; T12-09; T13-05), 14 di antaranya Blocked menunggu backend. T14-02, T05-05, T14-10, dan Petunjuk disesuaikan; T05-01 menjadi Ready to Retest. Hasil tes lama tidak diubah
- Diperiksa: isi commit dibangun terpisah tanpa perubahan orang lain; lint 48, build saklar mati dan menyala, 36 skenario browser 1440/390 dengan API palsu lolos. Belum diuji dengan backend sungguhan; tipe TypeScript tidak diperiksa
- Sisa: belum di-push; tombol "Absen Sekarang (Guru Tidak Hadir)" wali kelas menunggu backend (58) dan berkasnya sedang diubah orang lain; nama kolom di KEKURANGAN-BE 52, 63, 67 perlu disepakati

### 27 Des 2026 21.00 · Claude Code · fix(homeroom): sebut dispensasi di dialog cabut posisi siswa inti
- Diminta: samakan teks dialog dengan Figma, commit, dan buat daftar rinci perubahan desain
- Berkas: `AssignmentDialog.tsx`; `audit/PERUBAHAN-FIGMA.md` (baru, 189 frame diubah dan 33 baru, per epic dan role)
- Perubahan: hak akses di dialog menjadi "generate QR, unggah surat pulang, dan ajukan dispensasi"
- Diperiksa: lint 49, build, dialog di browser 1440/390 dengan API palsu
- Sisa: belum di-push

### 27 Des 2026 20.57 · Claude Code · Figma: cek Epic 2, 4, 7, 9, 11, 13 terhadap PRD revisi
- Diminta: lanjutkan Epic 2, 4, 7, 9, 11, 13 di page "website"
- Berkas: Figma TA XII page "website"; kode aplikasi tidak diubah
- Perubahan: 6 frame, teks saja. E4-01, E4-02, E4-Err-01 (Semester 1 sampai 3 Jan 2027, awal Semester 2 wajib sebelum import), E9-57 dan E9-80 (hak Siswa Inti: surat pulang dan dispensasi), E13-06 (contoh log dispensasi). Epic 2, 7, 11: revisi hanya aturan data, desain tetap
- Diperiksa: teks PRD revisi dan teks semua frame keenam epic; 6 frame yang berubah dilihat lewat gambar
- Sisa: teks dialog cabut posisi di FE (`AssignmentDialog.tsx`) masih "unggah surat"; perlu izin kalau mau disamakan

### 27 Des 2026 20.54 · Claude Code · Figma: revisi PRD Epic 1, 3, 8, 10, 12, 14; catatan kekurangan backend
- Diminta: lanjutkan desain di page "website", dan masukkan kekurangan backend ke berkasnya
- Berkas: Figma TA XII page "website"; `audit/KEKURANGAN-BE.md` (67, 68, 69 baru; 45, 63, 65 dilengkapi). Kode aplikasi dan backend tidak diubah
- Perubahan: 109 frame lama. E1-70–80, 83–86, 107, 110, 110b, 113, 115, 115b (6 karakter), E1-123 dan 127 (ditandai TIDAK DIPAKAI); E3-50–56; E8-01–03, 07–15, 17–22, 26–28, 36–38, 42–53, 59, 61–64, 66, 68, 91–94; E10-13–15, 23–27, 40–42; E12-13, 58, 59, 66, 69, 70, 77; E14-15–18, 28, 29, 39–44, 55, 59
- Frame baru (7): E1-130, 131, E3-142, E8-95, 96, 97, E10-52
- Diperiksa: 19 frame dilihat lewat gambar; Epic 3, 8, 10, 12, 14 dicek tidak bertumpuk. Kekurangan backend dibaca dari kode, belum dicoba
- Sisa: Epic 2, 4, 7, 9, 11, 13 belum dicek terhadap PRD revisi di Figma; nomor E10-29 dobel sejak awal; menu "Ajukan Dispensasi" di library Figma belum ada; belum ada prototype link untuk frame baru

### 27 Des 2026 20.46 · Claude Code · feat(student-attendance): menu Ajukan Dispensasi (FE dan Figma)
- Diminta: tambah menu "Ajukan Dispensasi" di menu samping Siswa Inti, di Figma dan FE
- Berkas: `navigation.ts`, `routes.tsx`, `DispensationSubmitPage.tsx` (baru), `PermissionLetterUpload.tsx`, `PermissionLetterPage.tsx`, `usePermissionLetterUpload.ts`, `usePermissionLetters.ts`, `permissionLetterSchema.ts`, `dashboard/data.ts`, `useDashboard.ts`; Figma E5-241–244 dan E5-114
- Perubahan: halaman `/permission-letters/ajukan` memakai `POST /permission-letters` jenis `dispensasi`, keperluan wajib. Unggah Surat sekarang khusus surat pulang. Komponen menu samping Figma ada di library file lain, jadi di E5-241–244 dilepas dari library
- Diperiksa: lint 49, build, 10 skenario browser dengan API palsu (tampil 1440/390, kosong, gagal muat, kirim berhasil/gagal, surat pulang, akses siswa biasa, beranda). Belum diuji dengan backend asli
- Sisa: persetujuan wali, beberapa siswa, rentang tanggal, dan jam ke- menunggu backend (`KEKURANGAN-BE.md` 63–65); menu di library Figma belum ditambah; Epic 1, 3, 8, 10, 12, 14 di Figma belum diubah; belum di-push

### 27 Des 2026 20.39 · Claude Code · Figma: revisi PRD Epic 5 (izin, sakit, surat pulang, dispensasi)
- Diminta: ubah desain Epic 5 di Figma, hanya page "website", lalu kirim daftar nama frame
- Berkas: Figma TA XII section Epic 05 (`3223:162010`); kode aplikasi tidak diubah
- Perubahan: 73 frame lama (E5-13–15, 24–26, 30, 31, 34, 35, 61–66, 82–99, 117, 118, 121, 122, 129–138, 156, 157, 160, 161, 171–173, 198–209, 217–222) dan 26 frame baru (E5-236–261: Riwayat Dispensasi, Ajukan Dispensasi, izin jam tertentu, Dispensasi Saya, Tinjau Dispensasi). Letak dan tinggi frame serta section ikut disesuaikan
- Diperiksa: sebagian frame dilihat lewat gambar; semua frame dicek tidak bertumpuk, tidak keluar section, nomor tidak dobel. Judul kolom E5-226 sempat tertimpa, sudah dipulihkan dari E5-234
- Sisa: menu samping belum punya "Ajukan Dispensasi" karena komponennya dipakai semua epic (perlu izin); prototype link belum dipasang; epic lain belum diubah. Titik pemulihan Figma: versi 2437623163445480609

### 27 Des 2026 20.24 · Claude Code · fix(auth): peringatan logout, fix(master-data): kunci Semester 1 ke 2
- Diminta: Generate QR di web tetap ada; kerjakan dua perbaikan FE sesuai PRD revisi (izin user)
- Berkas: `useLogout.ts`, `useLogin.ts`, `TahunAjaran.tsx`; catatan `KEPUTUSAN-USER.md` 31, `KEKURANGAN-BE.md` 52
- Perubahan: logout yang gagal karena jaringan atau 5xx tetap keluar, lalu halaman login menampilkan peringatan sekali. Form ubah tahun ajaran Semester 1 tidak lagi menawarkan Semester 2
- Diperiksa: lint 49, build lolos, 9 skenario browser dengan API palsu (logout putus 1440/390, 500, 401, berhasil; form ubah S1 1440/390, ubah S2, tambah). Belum diuji dengan backend asli
- Sisa: alasan wajib saat Semester 2 ke 1 menunggu backend; `TahunAjaran.tsx` masih menaruh schema dan logic di berkas page (pelanggaran lama, belum dirapikan); belum di-push

### 27 Des 2026 20.22 · Claude Code · koreksi keputusan surat siswa inti
- Diminta: siswa inti harus bisa melihat semua surat teman sekelas
- Berkas: `audit/KEPUTUSAN-USER.md` (30 tetap berlaku, 32 dihapus, 31 menunggu konfirmasi), `audit/KEKURANGAN-BE.md` (15 kembali ke bagian C)
- Perubahan: mengoreksi entri di bawah yang salah membaca jawaban user. Kode aplikasi tidak diubah
- Diperiksa: tidak ada yang perlu diuji
- Sisa: konfirmasi Generate QR di web; perbaikan FE dan Figma menunggu perintah user

### 27 Des 2026 20.18 · Claude Code · catat keputusan PRD revisi
- Diminta: jawaban user "lama, ikuti prd" untuk dua pertanyaan pada entri di bawah, dibaca sebagai QR di web ikut keputusan lama dan surat siswa inti ikut PRD
- Berkas: `audit/KEPUTUSAN-USER.md` (31, 32), `audit/KEKURANGAN-BE.md` (15 dibuka lagi, 63 sampai 66 baru)
- Perubahan: hanya catatan, kode aplikasi tidak diubah
- Diperiksa: kekurangan backend dari pencarian kata kunci dan model, endpoint tidak dicoba
- Sisa: perbaikan FE dan Figma menunggu perintah user

### 27 Des 2026 20.17 · Claude Code · cek FE dan Figma terhadap PRD revisi
- Diminta: cek apakah FE sesuai PRD revisi putaran 1 dan 2, dan apakah Figma perlu diperbarui
- Berkas: tidak ada berkas aplikasi yang diubah. Indeks CodeGraph dibuat di `.codegraph/` (izin user, jangan di-commit atau push), disembunyikan lewat `.git/info/exclude`
- Perubahan: tidak ada. PRD terbaru ada di Superhuman Docs "TA XII RPL 1"; salinan di `D:/TA ABSENSI/TA/prd/PRD` masih versi 8 Des 2026. Temuan utama: dispensasi F5.11, jam pulang, izin/sakit per jam dan beberapa hari, dan awal Semester 2 belum ada di FE, Figma, maupun backend
- Diperiksa: baca kode FE, pencarian kata kunci di backend, pencarian teks di Figma epic 01, 03, 05, 08, 10, 12, 14. Tidak ada uji di browser; isi tabel di PRD online tidak ikut terbaca
- Sisa: menunggu keputusan user soal QR di web, surat yang dilihat siswa inti, dan urutan pengerjaan

### 27 Des 2026 19.37 · Antigravity · style(mobile): samakan UI HP dengan web pada 5 kelompok fitur
- Diminta: samakan tampilan visual UI HP dengan web (hanya layout yang dibedakan)
- Berkas: `src/features/dashboard/dashboard.css`, `src/features/schedule/components/activity/activity.css`, `src/features/student-attendance/pages/alphaWarnings.css`, `src/features/teacher-attendance/teacher-attendance.css`, `src/features/reporting/report.css`, `src/features/reporting/reporting.css`, `src/features/accounts/accounts.css`, `src/features/homeroom/homeroom.css`, `src/features/master-data/master-data.css`
- Perubahan: menghapus override visual khusus mobile (`font-size`, `padding`, `background: none`, `border: 0`, sembunyi ikon centang) sambil mempertahankan penyesuaian layout responsif dan target sentuh `min-height`
- Diperiksa: lint, build (`EPERM` sandbox pada `node_modules/.vite-temp`), dan browser 1440/390 belum diuji
- Sisa: belum di-commit

### 27 Des 2026 18.54 · Antigravity · refactor(ui): buat TextLink dengan efek fade + color shift
- Diminta: ganti efek hover garis bawah menjadi fade + color shift dan jadikan 1 komponen bersama
- Berkas: `src/components/ui/TextLink/index.tsx`, `src/styles/index.css`, `src/features/dashboard/dashboard.css`, `src/features/dashboard/components/Widgets.tsx`
- Perubahan: menghapus sliding underline; memakai `opacity: 0.72` → `1` + warna `--color-text-primary` (`150ms`) di `.link-underline`, `.auth-form__link`, `.db-more`, dan `.db-retry`; membuat komponen `TextLink` dan memakainya di `More` (`Widgets.tsx`)
- Diperiksa: lint, build, dan browser 1440/390 belum diuji
- Sisa: pemakaian `<TextLink>` di halaman lain belum diganti massal; belum di-commit

### 27 Des 2026 18.52 · Antigravity · feat(date-picker): ganti dropdown bulan/tahun ke tampilan grid drill-down
- Diminta: saat klik bulan dan tahun, kalender berubah ke tampilan grid 3×4 (seperti gambar referensi)
- Berkas: `src/components/ui/DatePicker/DatePicker.tsx`, `src/components/ui/DatePicker/DatePicker.css`
- Perubahan: mengganti `<select>` bulan/tahun menjadi 3 mode tampilan (`days` → `months` → `years`) dengan grid 3×4 dan navigasi panah kiri/kanan per bulan, tahun, atau 12 tahun; reset ke `days` saat dibuka ulang
- Diperiksa: lint, build, dan browser 1440/390 belum diuji
- Sisa: belum di-commit

### 27 Des 2026 18.24 · Antigravity · style(button): seragamkan border-radius tombol primary
- Diminta: seragamkan rounded semua tombol primary
- Berkas: `src/styles/index.css`
- Perubahan: menambahkan `--bs-btn-border-radius: var(--radius-md);` (`10px`) pada `.btn-dark`
- Diperiksa: lint, build, dan browser 1440/390 belum diuji
- Sisa: belum di-commit

### 27 Des 2026 18.20 · Antigravity · refactor(ui): satukan komponen tab mengikuti Kegiatan Sekolah
- Diminta: tombol tab tidak konsisten, jadikan 1 komponen mengikuti tab di `/kegiatan-sekolah`
- Berkas: `src/components/ui/Tabs/index.tsx`, `src/components/ui/RouteTabs/index.tsx`, `src/features/schedule/pages/SchoolActivityPage.tsx`, `src/features/schedule/pages/TeachingSchedulePage.tsx`
- Perubahan: membuat `Tabs` dan `tabStyle` bersama di `src/components/ui/Tabs/index.tsx`, memakainya di `SchoolActivityPage`, `TeachingSchedulePage`, dan menyamakan gaya `RouteTabs`
- Diperiksa: lint, build, dan browser 1440/390 belum diuji
- Sisa: tab di landing page (`Problem.tsx`, `Roles.tsx`) dibiarkan karena memakai desain landing sendiri; belum di-commit

### 27 Des 2026 19.47 · Claude Code · SOP: aturan mengubah tampilan
- Diminta: tambah aturan supaya agent tidak merusak sistem saat mengubah UI
- Berkas: `AGENTS.md` bagian 4
- Perubahan: subbagian "Aturan mengubah tampilan (UI)": batas berkas, larangan, urutan kerja, dan pemeriksaan sebelum selesai
- Diperiksa: tidak perlu lint, build, atau browser karena kode aplikasi tidak berubah
- Sisa: tidak ada

### 27 Des 2026 19.45 · Claude Code · fix(routes): pemulihan gagal muat di semua rute
- Diminta: menu Kelas akun guru + wali kelas error 500, lalu perbaiki semua yang error 500
- Berkas: `routes.tsx` di `homeroom`, `accounts`, `reporting`, `activity-log`
- Perubahan: rute ini masih memakai pemuatan lama tanpa muat ulang otomatis; sekarang semua memakai `lazyWithRetry`. Melengkapi commit `36342e8`
- Diperiksa: lint, build; semua menu 8 peran dibuka di browser (1440) dengan data asli lewat salinan backend hanya-baca, tidak ada halaman 500. Uji ulang mencatat 5 balasan API 500 (`/dashboard/summary`, `/notifications`, `/notifications/unread-count`), semuanya `context canceled` karena browser membatalkan permintaan saat pindah halaman, bukan galat data; gagal muat disimulasikan di 6 halaman (1440/390) dan semuanya pulih. Belum diuji: login asli, simpan/ubah/hapus, semua menu di 390
- Sisa: belum di-push. Penyebab berkas gagal dimuat di browser user belum dipastikan dari Console. Balasan 403 untuk `/teachers`, `/teachers/candidates`, `/subjects`, `/students` pada peran tanpa izin tetap ada dan tidak mengganggu halaman

### 27 Des 2026 19.25 · Claude Code · susun ulang daftar kekurangan backend
- Diminta: perbarui `KEKURANGAN-BE.md`, pisahkan yang sudah ada dari tabel yang belum ada
- Berkas: `audit/KEKURANGAN-BE.md`
- Perubahan: bagian menjadi A belum ada, B sudah ada sebagian (14, 27), C sudah ada (gabungan bagian D dan B lama), D temuan lain. Nomor dan isi baris tidak berubah
- Diperiksa: backend `4806bc2` hanya menambah dokumen dibanding `026088a`; semua nomor dan baris lama masih ada. Tidak semua nomor dibaca ulang di kode, endpoint tidak dicoba
- Sisa: tidak ada

### 27 Des 2026 19.08 · Claude Code · fix(routes): pulihkan halaman yang gagal dimuat
- Diminta: menu Absensi Siswa dan Kegiatan Sekolah (admin) error 500
- Berkas: `src/core/routes/lazyWithRetry.ts`, `src/features/schedule/routes.tsx`
- Perubahan: berkas halaman yang gagal dimuat browser menampilkan 500 sampai tab dimuat ulang. Muat ulang otomatis dulu hanya sekali per tab dan tidak dipakai rute jadwal/kegiatan; sekarang berlaku lagi setelah 10 detik dan dipakai semua rute jadwal
- Diperiksa: lint, build, browser 1440/390 dengan API palsu; gagal muat sekali (pulih) dan terus-menerus (500, tidak berulang). Respons data asli hanya dibaca dan tampil normal. Belum diuji dengan login admin asli; penyebab di browser user belum dipastikan dari Console
- Sisa: belum di-push. Perubahan `TextLink`, `Widgets.tsx`, `DatePicker`, dan `Tabs` milik pekerjaan lain belum di-commit dan tidak disentuh

### 27 Des 2026 18.35 · Claude Code · daftar uji endpoint baru
- Diminta: daftar yang perlu diuji dengan endpoint baru, format lembar uji 20 kolom
- Berkas: `audit/TEST-ENDPOINT-BARU.tsv`
- Perubahan: 24 kasus (2 retest, 22 baru). ID melanjutkan `dokumentasi-absensi/TESTING-PLAN.md`; berkas itu tidak diubah. Kode aplikasi tidak diubah
- Diperiksa: jumlah kolom, ID ganda, dan ID fitur terhadap TESTING-PLAN. Belum ada kasus yang dijalankan
- Sisa: pengujian oleh user

### 27 Des 2026 18.20 · Claude Code · cek temuan uji T11-03 dan T12-02
- Diminta: cek apakah dua temuan uji sudah selesai
- Berkas: `audit/KEKURANGAN-BE.md` (tambah nomor 62)
- Perubahan: kode aplikasi tidak diubah. T12-02 sudah diperbaiki di backend `026088a`. T11-03 sebagian: riwayat export kecil sudah tercatat, tetapi export langsung yang gagal belum
- Diperiksa: membaca kode backend dan frontend; backend 8080 yang menyala dibangun dari kode baru. Belum diuji ulang di aplikasi karena menulis ke database utama
- Sisa: uji ulang oleh user, atau izin dan cadangan database

### 27 Des 2026 18.18 · Claude Code · feat(student-attendance): buka halaman surat untuk siswa
- Diminta: buka akses halaman surat untuk siswa biasa (izin user), hanya suratnya sendiri
- Berkas: `navigation.ts`, `student-attendance/routes.tsx`, `PermissionLetterList.tsx`, `usePermissionLetterListPage.ts`
- Perubahan: siswa boleh membuka `/permission-letters`; menu "Surat Diunggah" (disembunyikan untuk siswa inti); tab staf disembunyikan untuk siswa. Pembatasan data dilakukan server. Judul header halaman ini untuk staf dan guru ikut menjadi "Surat Diunggah" (sebelumnya "Beranda")
- Diperiksa: lint 57, build lolos, browser 1440/390 dengan API palsu (isi, kosong, gagal, siswa inti, guru). Belum diuji dengan backend asli
- Sisa: belum di-push. Menyelesaikan "Sisa" soal halaman surat siswa di entri sebelumnya

### 27 Des 2026 18.14 · Claude Code · fix(migration), feat(schedule), feat(dashboard): pasangkan pembaruan backend
- Diminta: cek pembaruan backend terbaru, cocokkan dengan `KEKURANGAN-BE.md`, pasangkan endpoint yang sudah tersedia
- Berkas: `migrationService.ts`, `useMigration.ts`, `core/dummy/migration.ts`, `interface/schedule.ts`, `activityService.ts`, `dashboardService.ts`, `audit/KEKURANGAN-BE.md`, `audit/KEPUTUSAN-USER.md`
- Perubahan: migrasi mengirim `migration_type` dan `from_academic_year_id` (wajib di server baru); sumber dan status absensi kegiatan dari server; tahun ajaran di Beranda dari `GET /academic-years/active`. Keputusan 30 (surat siswa) dicatat
- Diperiksa: lint 57, build lolos, 12 pemeriksaan browser 1440/390 dengan API palsu. Belum diuji dengan backend asli (8080 mati) dan belum ada migrasi sungguhan
- Sisa: siswa biasa belum punya halaman untuk melihat suratnya sendiri (perlu izin ubah hak akses halaman); `KEKURANGAN-BE.md` 61 (rekap wali kelas yang juga guru) baru ditemukan; belum di-push

### 27 Des 2026 17.55 · Antigravity · feat(date-picker): tambah dropdown bulan dan tahun
- Diminta: pemilihan bulan dan tahun yang fleksibel di `DatePicker` untuk mobile dan web tanpa menggeser berkali-kali
- Berkas: `src/components/ui/DatePicker/DatePicker.tsx`, `src/components/ui/DatePicker/DatePicker.css`
- Perubahan: label `<strong>` bulan/tahun di `.dp-nav` diganti dua `<select>` native (bulan dan tahun, rentang `tahun sekarang - 50` s.d. `+ 20`) agar fleksibel di web dan memakai picker bawaan di mobile; tombol panah kiri/kanan tetap ada
- Diperiksa: lint/build dijalankan tapi gagal di lingkungan sandbox (`EPERM` pada `node_modules/.vite-temp` untuk build; ESLint output kosong/RTK JSON parse error); browser 1440/390 belum diuji
- Sisa: belum di-commit; perlu verifikasi lint, build, dan browser di luar sandbox

### 27 Des 2026 17.46 · Claude Code · chore(gitignore): abaikan berkas SOP agent
- Diminta: masukkan berkas SOP ke gitignore
- Berkas: `.gitignore`, `.git/info/exclude`
- Perubahan: `AGENTS.md` dan `CLAUDE.md` diabaikan lewat `.gitignore`; aturan sementara di `.git/info/exclude` dihapus
- Diperiksa: `git check-ignore`; lint, build, dan browser tidak dijalankan karena kode aplikasi tidak berubah
- Sisa: tidak ada

### 27 Des 2026 17.45 · Claude Code · SOP untuk semua agent
- Diminta: SOP supaya hasil tetap konsisten saat ganti AI agent
- Berkas: `AGENTS.md`, `CLAUDE.md` (merujuk ke `AGENTS.md`), `audit/LANJUTAN.md`, `.git/info/exclude`
- Perubahan: aturan kerja ditulis dari jawaban user; berkas ini menjadi log semua perubahan. Kode aplikasi tidak diubah
- Diperiksa: lint 57 peringatan, build lolos, galat tipe 11 (patokan awal)
- Sisa: 12 berkas di `src/` sudah berubah dan belum di-commit sebelum tugas ini; bukan bagian dari tugas ini

---

> Bagian di bawah ini catatan audit Figma 24 Des 2026. Kalau berbeda dengan `AGENTS.md` (misalnya soal backend 8080, commit, atau `finish.sh`), ikuti `AGENTS.md`.

# Lanjutan audit Figma

**Posisi (24 Des 2026, malam):** section 01 sampai 14 dan bagian frontend semua keputusan user (nomor 1 sampai 29) selesai, di-commit, dan di-push ke `enjellina`. Yang tersisa menunggu backend: `KEKURANGAN-BE.md` 17, 58, 59, dan 60.

| Keputusan tahap 2 | Status | Keterangan |
|---|---|---|
| 5, ubah kegiatan | SELESAI | Baris kegiatan di Daftar Jadwal membuka `EditActivityModal`, dipakai bersama halaman Kegiatan Sekolah |
| 6, "Absen Sekarang" | SEBAGIAN | Guru: tampil di Jadwal Mengajar setelah konfirmasi hadir. Wali kelas menunggu backend (`KEKURANGAN-BE.md` 58). Jadwal yang digantikan guru lain tidak ada di tabel guru pengganti |
| 7, ceklis absensi | SELESAI | Siswa tanpa catatan kosong; ditolak = Alpha |
| 8, data dari server | SEBAGIAN | Tahun ajaran di judul pola dan banner "Target Import" selesai. Sumber dan status absensi kegiatan menunggu backend (`KEKURANGAN-BE.md` 17) |

Perbaikan lain: menu `ui/Dropdown` bisa diklik di dalam dialog (popover di tempatnya, jangan dipindah ke `document.body`), "Muat Ulang" mengisi ulang form data master, dan Simpan di form tambah tidak lagi terkunci.

Diuji di browser dengan API palsu; simpan sungguhan belum. Build lulus, lint 56, galat tipe 11.

Yang menunggu perintah: `KATALOG.md`, pencocokan PRD, `BAHAN-DISKUSI-TIM.md`, `prompts/04-FINAL.md`, dan uji simpan sungguhan (belum diizinkan).

## Cara lanjut
1. User menyalakan: Figma desktop file TA XII + plugin localfig, `npm run dev` (5173), backend uji (8081).
2. Koordinator tidak mengerjakan langkah sendiri: satu section = satu subagent baru, berurutan. Tugasnya: "Baca dan jalankan audit/prompts/03-SECTION.md dengan SECTION=NN. Sebelum mulai baca audit/LANJUTAN.md bagian Arahan subagent. Balas maksimal 8 baris."
3. Setelah subagent selesai: `bash audit/alat/stage.sh NN <file section>` (stage hanya file itu dan uji build, lint, tipe di salinan terpisah), lalu `bash audit/alat/finish.sh "<pesan commit>"` (commit dan perbarui `PERUBAHAN.md`). Jangan push.
4. Berhenti kalau build rusak, plugin terputus, atau butuh reset data uji (tanya dulu, karena menghapus hasil uji).

Baseline: 56 peringatan lint, 11 galat tipe, build lulus.

## Arahan subagent
Keputusan user, mengalahkan prompt lain (rinciannya di `prompts/00-RULES.md`):
- Komponen dan token di `src/components/` dan `src/styles/` ikut kode, bukan Figma, dan tidak diubah. Figma hanya acuan tata letak halaman. Lebar dropdown filter ikut kode.
- Baca desain hanya di page Figma "website" (0:1). Desktop 1440 dulu, lalu 390 sebagai web responsif di HP.
- Di HP: filter lewat tombol "Filter" + lembar bawah (`ui/FilterSheet`), form panjang satu halaman penuh kalau Figma begitu. Modal: di tengah pada web, dari bawah pada HP kalau Figma begitu.
- Komponen baru yang boleh dipakai ulang: `ui/NotePopover`, `ui/FilterSheet`, `ui/TimeInput`, hook `src/hooks/useMediaQuery.ts`.
- Gagal server tampil di halaman atau modal dengan "Coba Lagi" (daftar `INLINE_*` di `src/core/api/api.ts`), isian tidak hilang. Filter yang datanya ditolak 403 untuk suatu peran disembunyikan. Jejak halaman mengikuti pola halaman yang sudah ada.
- Fitur duplikat boleh dihapus hanya setelah terbukti tidak ada fungsi yang hilang.
- Data yang diminta Figma tetapi tidak dikirim API: pastikan di kode `D:/TA ABSENSI/TA/e-absensi-backend` (hanya baca), lalu tambahkan ke `KEKURANGAN-BE.md`. Kalau ternyata ada, pakai di frontend.
- Perubahan logika lain, komponen bersama baru, atau perubahan Figma: tulis sebagai pertanyaan untuk user.

Cara kerja:
- Figma: tool `mcp__localfig__*` lewat ToolSearch, hanya baca, jangan MCP Figma resmi. Satu frame atau subsection per kueri; menelusuri satu epic sekaligus membuat plugin macet.
- Browser: Playwright di `C:/Users/LENOVO/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright`, satu browser satu page, tutup setelah selesai (RAM sempit). Satu sesi login jangan dipakai di beberapa tab: token lama batal setiap halaman dimuat. Mode dev lambat, tunggu halaman selesai dimuat.
- Cegat semua POST/PUT/PATCH/DELETE (kecuali `/auth/*`) dan export/unduhan sejak awal skrip. Jangan jalankan `uji.ps1 -Reset`, jangan pakai backend 8080, jangan sentuh `dokumentasi-absensi/data-uji/`.
- Type-check: `node C:/Users/LENOVO/AppData/Local/npm-cache/_npx/5abcb55351612887/node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit --incremental false`.
- Muat skill frontend-design dan ponytail sebelum mengedit. Tulis temuan ke laporan SEBELUM memperbaiki. "## C. Perubahan kode" harus tabel | File | Change | Reason |.
- Jangan menambah dependency, commit, push, atau ganti branch. File sementara di scratchpad sesi.

Milik pihak lain, jangan disentuh atau di-commit: blok `error:returnTo` di `src/core/api/api.ts`, `src/features/errors/pages/ErrorPage.tsx`, `src/features/errors/hooks/`. Cek `git status` dulu, karena bisa sudah berubah.

## Keputusan user
Ada di `KEPUTUSAN-USER.md` (epic 01 sampai 05). Bagian frontend sudah selesai; statusnya di bagian atas file itu.

## Urutan kerja (keputusan user terakhir)
1. **Sekarang, section 10 sampai 14: perbaiki Figma lawan kode.** PRD tidak perlu dicocokkan dulu. Hal yang tetap berbeda dicatat di `BEDA-FIGMA-FE.md` dengan kolom PRD "Belum dicek". Kalau mengikuti Figma berarti mengubah aturan sistem, hak akses, atau data, jangan diubah; catat sebagai pertanyaan.
2. **Setelah section 14 selesai, kerjakan `KEPUTUSAN-USER.md` nomor 24 dan 25, lalu BERHENTI dan lapor.**

**Langkah 3 sampai 5 JANGAN dikerjakan sebelum user menyuruh secara langsung** (24 Des 2026).

3. **Buat `KATALOG.md` sebagai patokan** (disetujui user). Satu baris per fungsi, bukan per layar: | Epic dan peran | Fungsi | Figma (node) | Kode (file) | PRD (baris) | Status |. Isi Figma dan kode dibaca langsung dari sumbernya, bukan disalin dari laporan, karena laporan hanya mencatat yang berbeda. Fungsi yang hanya ada di salah satu sumber juga ditulis.
4. **Isi kolom PRD** dari `D:/TA ABSENSI/TA/prd/PRD` (hanya baca). PRD bukan kebenaran mutlak: menurut user beberapa bagiannya salah. Catat juga aturan PRD yang bertentangan, tidak bisa dijalankan, atau berisiko, dengan alasan dan nomor baris.
5. **Yang tidak cocok masuk ke `BAHAN-DISKUSI-TIM.md`**, satu file yang mudah dibaca tim: topik, PRD, Figma, kode, dampak, pilihan dan saran, keputusan tim (kosong). Urut dari yang paling penting. `KEPUTUSAN-USER.md` masuk sebagai usulan.

### Hemat membaca PRD
Semua PRD sekitar 1,8 MB (kira-kira 500 ribu token). Jangan dibaca utuh.
- Titik awal: `D:/TA ABSENSI/TA/prd/PRD/Laporan-Audit-EAbsensi.md` (11 Des 2026) bagian 3 memetakan ID kebutuhan PRD (F5.1 dst.) ke frame Figma per peran; bagian 4, 5, dan 9 berisi koreksi dan keputusan pemilik produk. `audit-figma-frames.csv` memuat 651 frame dan node dari tujuh epic.
- Status "Match" di laporan itu **bukan bukti**: hanya memastikan layarnya ada, bukan aturannya sama, dan file Figma-nya masih "TA WEB PT 2", bukan "TA XII". Pakai sebagai penunjuk, lalu cek isinya.
- Baca per fitur: `grep -n '^###'` di PRD Epic, lalu hanya bagian fitur itu. Lewati kontrak API dan desain database. PRD Desain dan PRD Utama dibuka hanya kalau fiturnya meragukan.
- Tulis hasilnya sekali di `KATALOG.md` dengan nomor baris PRD dan tanggal PRD. Sesudah itu baca katalog, bukan PRD, kecuali file PRD berubah.
- Sudah diputuskan pemilik produk: Generate QR di desktop dipertahankan (F6.1), jadi "Generate QR di desktop" di `BEDA-FIGMA-FE.md` tinggal PRD Epic 6 yang disesuaikan.
