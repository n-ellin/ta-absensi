# Fitur dan hak akses E-Absensi

## Cara membaca

Epic 1–14 mencakup 82 fitur. ID mengikuti nomor fitur PRD, sehingga F2.5 menjadi **E02-F05**. Fitur sisipan F4.2b memakai **E04-F08** agar F4.3–F4.7 tetap sesuai nomor sumber. Kolom hak akses merangkum ketentuan PRD. Kolom layar menunjukkan titik masuk dari penelusuran statis FE. ⚠ menandai selisih atau bukti parsial dan ❌ menandai aksi yang belum ditemukan pada layar terkait. Kolom Status menunjukkan hasil pengujian sejauh ini.

**Urutan data.** Registrasi siswa (E01-F01) menyediakan identitas untuk master siswa (E03-F01). Admin yang sudah masuk membuat akun staf (E02-F02) sebelum profil guru ditambahkan (E03-F02). Tahun ajaran (E03-F05) diperlukan saat membuat kelas (E03-F03). Siswa dapat terdaftar sebelum mendapat kelas.

## Status pengujian

| Status | Arti |
|---|---|
| ✅ PASSED | Skenario otomatis memeriksa hasilnya dan lolos |
| 🟡 SEBAGIAN | Baru sebagian alur yang diperiksa, atau datanya dimuat tanpa error tetapi hasilnya belum diperiksa |
| 🐞 BUG | Ada kesalahan yang ditemukan di kode. Belum direproduksi di server |
| ⬜ BELUM DIUJI | Belum ada pengujian yang menjalankannya |

Pengujian otomatis memakai **API tiruan** di Chrome (23 Desember 2026). PASSED berarti sisi frontend benar, bukan bukti bahwa backend asli sudah lolos. Uji manual di TESTING-PLAN.md belum dijalankan.

| ✅ PASSED | 🟡 SEBAGIAN | 🐞 BUG | ⬜ BELUM DIUJI |
|---:|---:|---:|---:|
| 5 | 26 | 7 | 44 |

### Bug yang ditemukan

| ID | Masalah | Endpoint | Fitur | Letak |
|---|---|---|---|---|
| BUG-01 | Akun yang masih ber-role Wali Kelas tetapi tidak memegang kelas dapat menerima data **seluruh sekolah**, termasuk alasan dan bukti izin. Pembatas kelas yang kosong diabaikan. | `GET /leave-requests`, `GET /classes/my/leave-summary`, `GET /permission-letters`, `GET /attendances/alpha-warnings` | E05-F07, E05-F08, E05-F09, E05-F10 | Backend: `services/student_attendance_service.go` |
| BUG-02 | Kolom status absensi pada Daftar Kegiatan selalu “Belum ada”, walaupun ceklis sudah diisi. Backend belum mengirim status ini. | `GET /school-activities` | E04-F06 | Frontend: `features/schedule/services/activityService.ts` |
| BUG-03 | Progres kegiatan pada dashboard demo selalu dibagi 30, bukan jumlah peserta. Sesi biasa tidak terdampak. | – (hanya data demo) | E08-F01, E14-F03 | Frontend: `features/dashboard/components/ClassDashboard.tsx` |

Status per endpoint ada di [DOKUMENTASI_API_FRONTEND.md](DOKUMENTASI_API_FRONTEND.md).

## E01 · Autentikasi dan akun

“Semua role” mencakup Admin/Staf Kurikulum, Waka Kurikulum, Waka Kesiswaan, Guru Mata Pelajaran, Wali Kelas, Siswa Inti (Pengurus Kelas), dan Siswa. Pada perangkat seluler, FE menampilkan pemberitahuan khusus bila seluruh role akun termasuk Admin atau kedua Waka.

| ID dan fitur | Pelaku dan hak akses | Layar FE dan aturan penting | Status |
|---|---|---|---|
| E01-F01 · Registrasi | Calon siswa mendaftar mandiri | Daftar (`/register`) atau Lengkapi Profil Google (`/register/google`). NISN unik 10 digit. Pada jalur manual, password minimal 8 karakter dengan huruf besar, huruf kecil, angka, dan simbol. | ⬜ BELUM DIUJI |
| E01-F02 · Login | Semua role dengan akun aktif | Login via email/password atau Google. PRD menetapkan penguncian 15 menit setelah 5 kegagalan berturut-turut dalam 15 menit. Akun nonaktif ditolak. | ⬜ BELUM DIUJI |
| E01-F03 · Logout | Semua role yang sedang masuk | Aksi keluar pada layout utama mengakhiri sesi perangkat saat ini. Halaman terlindungi mengarahkan pengguna tanpa sesi ke Login. | ⬜ BELUM DIUJI |
| E01-F04 · Ganti password | Semua role yang sedang masuk | Ganti Password → Verifikasi OTP → Password Baru, mulai di `/change-password`. Halaman berada di rute terlindungi. | ⬜ BELUM DIUJI |
| E01-F05 · Lupa password | Pemilik akun yang belum masuk | Login → Lupa Password → Verifikasi OTP → Password Baru, mulai di `/forgot-password`. | ⬜ BELUM DIUJI |
| E01-F06 · Verifikasi OTP | Pengguna yang memulai E01-F04 atau E01-F05 | Kedua alur memakai halaman verifikasi. Kode terdiri dari 6 karakter huruf besar/angka (PRD semula menulis 8), masa berlaku 5 menit, maksimal 5 percobaan, jeda kirim ulang 60 detik dan maksimal 5 pengiriman ulang per jam. | ⬜ BELUM DIUJI |
| E01-F07 · Manajemen sesi | Semua role | Saat halaman terlindungi dibuka kembali, FE memeriksa status autentikasi. Sesi tidak valid mengharuskan login kembali. Saat aplikasi dibuka atau tab kembali aktif, nama, foto, dan role disamakan dengan server. | 🟡 SEBAGIAN<br>penyamaan profil lolos, sesi berakhir belum |
| E01-F08 · Dashboard gabungan | Akun dengan beberapa role | Dashboard dan navigasi menampilkan kewenangan gabungan. Contoh PRD ialah Guru Mata Pelajaran sekaligus Wali Kelas yang memakai satu dashboard tanpa memilih role. | ⬜ BELUM DIUJI |

**Sumber.** [PRD Epic 1](<../../../prd/PRD/PRD EPIC/PRD_Epic01_Authentication_Account.md>) · [Rute autentikasi dan password](../src/core/routes/index.tsx) · [Hook autentikasi dan sesi](../src/features/auth/hooks/) · [Komponen OTP](../src/features/password/components/VerifyOtpForm.tsx) · [Navigasi](../src/core/config/navigation.ts).

## E02 · Manajemen akun dan role

Manajemen Akun (`/manajemen-akun`) dilindungi pemeriksaan role Admin pada rute induk, termasuk ketika pengguna membuka URL detail atau ubah secara langsung.

| ID dan fitur | Pelaku dan hak akses | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E02-F01 · Daftar dan pencarian | Admin melihat akun | Manajemen Akun → cari atau filter → buka detail akun terpilih. | 🟡 SEBAGIAN<br>detail lolos, pencarian dan filter belum |
| E02-F02 · Tambah akun staf | Admin membuat akun staf | Manajemen Akun → Tambah. Pendaftaran mandiri siswa memakai E01-F01. | ⬜ BELUM DIUJI |
| E02-F03 · Ubah data akun | Admin memperbarui akun | Detail → Ubah. Koreksi identitas akademik siswa, termasuk NISN, dilakukan lewat E03-F01. | ✅ PASSED |
| E02-F04 · Aktif/nonaktif | Admin mengubah status akun | Dialog status memeriksa perubahan status sejak akun dibuka. Aksi pada akun sendiri dan penonaktifan Admin aktif terakhir diblokir. | ⬜ BELUM DIUJI |
| E02-F05 · Kelola role | Admin menetapkan atau mencabut role staf | Dialog peran meminta konfirmasi pencabutan. Akun harus memiliki sedikitnya satu role. Pilihan role berasal dari server. Guru dengan jadwal aktif tidak dapat dicabut role mengajarnya. Penetapan Siswa Inti berada di Epic 9. | 🟡 SEBAGIAN<br>pilihan role lolos, simpan belum |
| E02-F06 · Hapus akun guru dan Admin | Admin menghapus akun yang memenuhi syarat PRD | Dialog hapus pada Manajemen Akun. Perlindungan akun sendiri dan Admin aktif terakhir berlaku. | ⬜ BELUM DIUJI |
| E02-F07 · Otorisasi berbasis role | Semua role menerima menu dan akses sesuai kewenangan | Navigasi dan penjaga rute memeriksa akses. Rute Manajemen Akun menampilkan pembatasan khusus Admin. | 🟡 SEBAGIAN<br>baru halaman Peringatan Alpha |

**Sumber.** [PRD Epic 2](<../../../prd/PRD/PRD EPIC/PRD_Epic02_User_Role_Management.md>) · [Rute Manajemen Akun](../src/features/accounts/routes.tsx) · [Daftar, detail, dan formulir](../src/features/accounts/pages/) · [Pemeriksaan tindakan akun](../src/features/accounts/hooks/useAccountActions.ts).

## E03 · Data master

| ID dan fitur | Pelaku dan hak akses | Layar FE dan batas data | Status |
|---|---|---|---|
| E03-F01 · Siswa | Admin dan Waka Kurikulum melihat/mengubah. Waka Kesiswaan melihat. | Data Master → Siswa → Detail/Ubah. Data berasal dari registrasi. Perubahan kelas siswa inti harus melepas jabatan dan role terkait menurut PRD. | ✅ PASSED |
| E03-F02 · Guru | Admin dan Waka Kurikulum mengelola | Data Master → Guru → Tambah/Ubah. Profil terkait akun guru. NIP wajib unik dan profil memuat mata pelajaran yang diampu. | 🟡 SEBAGIAN<br>ubah lolos, tambah belum |
| E03-F03 · Kelas | Admin dan Waka Kurikulum mengelola. Waka Kesiswaan melihat. Wali Kelas, Guru Mapel, Siswa dan Siswa Inti hanya melihat sesuai lingkup. | Data Master → Kelas → Detail/Tambah/Ubah. Daftar dan detail Kelas Diajar dibatasi pada ID kelas penugasan guru, tanpa daftar siswa. Wali membuka Siswa Kelas Saya. Untuk siswa, PRD membatasi informasi teman sekelas pada kelas sendiri dan melindungi NISN, email, serta avatar. | 🟡 SEBAGIAN<br>detail dan ubah lolos, tambah dan hapus belum |
| E03-F04 · Mata pelajaran | Admin dan Waka Kurikulum mengelola. Guru Mapel melihat mapel yang diampu. | Data Master → Mata Pelajaran → Tambah/Ubah. Guru membuka Mapel Saya. | 🟡 SEBAGIAN<br>ubah lolos, tambah dan hapus belum |
| E03-F05 · Tahun ajaran | Admin mengelola. Waka Kurikulum hanya melihat. | Data Master → Tahun Ajaran. Rute Tambah/Ubah khusus Admin. Semester bernilai 1 atau 2, tanggal mulai wajib, dan tanggal akhir tidak boleh mendahului tanggal mulai. | 🟡 SEBAGIAN<br>ubah lolos, tambah dan hapus belum |

**Sumber.** [PRD Epic 3](<../../../prd/PRD/PRD EPIC/PRD_Epic03_Master_Data_Management.md>) · [Hak akses per rute master](../src/features/master-data/routes.tsx) · [Layar siswa, guru, kelas, mapel, dan tahun ajaran](../src/features/master-data/pages/).

## E04 · Manajemen jadwal

Siapkan tahun ajaran, kelas, mapel, dan guru dari E03 sebelum mengimpor pola. Jadwal **pelajaran** menjadi dasar konfirmasi guru, ceklis siswa, dan jurnal. Jadwal **kegiatan** memakai absensi terpisah di E08.

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E04-F01 · Unduh templat Excel | Admin | Daftar Jadwal → Impor. Templat pola mingguan memuat hari, jam mulai, jam selesai, kelas, mapel, dan guru. Rute dan tombol impor khusus Admin. | ⬜ BELUM DIUJI |
| E04-F02 · Validasi dan impor | Admin | Impor Jadwal → unggah Excel → periksa validasi → impor. Pola satu semester menghasilkan jadwal bertanggal dengan melewati hari libur aktif. Rute impor khusus Admin. | ⬜ BELUM DIUJI |
| E04-F08 · Kelola pola mingguan (F4.2b) | Admin dan Waka Kurikulum | Pola Mingguan → tambah, ubah, nonaktifkan, atau hapus slot. Perubahan berlaku mulai hari ini ke depan. Hapus meminta konfirmasi dan ikut menghapus jadwal mendatang yang belum terpakai. Nonaktifkan mempertahankan polanya. Riwayat dan jadwal berisi data operasional dilindungi. | 🟡 SEBAGIAN<br>ubah dan hapus lolos, tambah belum |
| E04-F03 · Lihat jadwal | Admin dan kedua Waka melihat lintas sekolah. Guru melihat jadwal mengajarnya. Wali Kelas, Siswa Inti, dan Siswa melihat kelasnya. | Daftar Jadwal, Jadwal Mengajar, atau Jadwal Kelas menurut role. Tanggal libur dan kegiatan memengaruhi aksi yang tersedia. | 🟡 SEBAGIAN<br>jadwal sekolah dan mengajar lolos, Jadwal Kelas belum |
| E04-F04 · Ubah jadwal harian | Admin dan Waka Kurikulum | Daftar Jadwal → Ubah. Penyesuaian insidental menyasar kejadian bertanggal, termasuk penggantian guru. | 🟡 SEBAGIAN<br>muat data dan pesan penolakan lolos, simpan berhasil belum |
| E04-F05 · Hapus jadwal | Admin | Daftar Jadwal → hapus satu jadwal atau hapus massal per tanggal. Periksa jadwal yang sudah memiliki catatan operasional sebelum mengonfirmasi. | ⬜ BELUM DIUJI |
| E04-F06 · Kelola kegiatan sekolah | Admin dan Waka Kurikulum mengelola. Role lain melihat sesuai cakupan jadwal. | Daftar Jadwal/Kegiatan Sekolah → konversi slot, tambah kegiatan khusus, ubah, atau batalkan. Waka Kesiswaan hanya melihat. | 🐞 BUG<br>BUG-02 |
| E04-F07 · Kelola hari libur | Admin dan Waka Kurikulum mengelola. Waka Kesiswaan melihat. | Jadwal → Hari Libur. Kalender libur aktif menjadi acuan pembentukan jadwal semester. | 🟡 SEBAGIAN<br>daftar lolos, kelola belum |

**Sumber.** [PRD Epic 4](<../../../prd/PRD/PRD EPIC/PRD_Epic04_Schedule_Management.md>) · [Rute dan role jadwal](../src/features/schedule/routes.tsx) · [Layar impor](../src/features/schedule-import/pages/ImportSchedulePage.tsx) · [Komponen pengelolaan jadwal](../src/features/schedule/components/).

## E05 · Absensi siswa

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E05-F01 · Ceklis pelajaran | Guru Mapel pada jadwal yang diajar | Form Ceklis (`/attendance/checklist/:scheduleId`). Guru mengonfirmasi kehadirannya lewat E06-F02 sebelum mengisi absensi siswa. | ⬜ BELUM DIUJI |
| E05-F02 · Ceklis pengganti | Wali Kelas untuk kelasnya | Form Ceklis yang sama. Jalur ini berlaku ketika guru tidak hadir tanpa pengganti, maksimal tujuh hari ke belakang. | ⬜ BELUM DIUJI |
| E05-F03 · Ubah absensi | Guru untuk ceklis sendiri pada hari yang sama, Wali untuk kelasnya, Admin dan Waka Kurikulum untuk koreksi lintas sekolah | Form Ceklis atau daftar Absensi Siswa sesuai cakupan. Waka Kesiswaan hanya melihat. Hak koreksi sekolah memperhitungkan gabungan role. | ⬜ BELUM DIUJI |
| E05-F04 · Lihat dan filter | Admin dan kedua Waka lintas sekolah, Guru pada jadwalnya, Wali untuk kelasnya, siswa termasuk Siswa Inti untuk dirinya | Absensi Siswa, Absensi Kelas, atau Riwayat Absensi. URL riwayat pribadi memakai penjaga rute siswa. | 🟡 SEBAGIAN<br>baru layar dengan data kosong |
| E05-F05 · Rekap dan ekspor | Admin dan kedua Waka lintas sekolah, Guru untuk jadwalnya, Wali untuk kelasnya | Rekap Absensi (`/attendance/recap`) per minggu/bulan. Hak melihat riwayat pribadi siswa tidak mencakup ekspor rekap kelas. | 🟡 SEBAGIAN<br>baru layar dengan data kosong |
| E05-F06 · Ajukan izin/sakit | Siswa dan Siswa Inti untuk dirinya | Izin/Sakit → formulir dan bukti → Status Pengajuan. | 🟡 SEBAGIAN<br>daftar pengajuan lolos, kirim belum |
| E05-F07 · Setujui/tolak | Wali Kelas untuk siswa kelasnya | Tinjau Izin → periksa pengajuan dan bukti → setujui atau tolak. Keputusan juga menjadi masukan E08-F03. | 🐞 BUG<br>BUG-01 |
| E05-F08 · Surat pulang tatib/dispensasi | Siswa Inti mengunggah untuk kelasnya dan melihat unggahannya. Guru dan Wali melihat sesuai kelas. Admin dan kedua Waka melihat lintas sekolah. | Unggah Surat dan daftar Surat. Rute dan formulir unggah mengenali Siswa Inti di urutan role mana pun. | 🐞 BUG<br>BUG-01 |
| E05-F09 · Ringkasan izin/sakit sekelas | Siswa, Siswa Inti, dan Wali Kelas | Ringkasan kelas hari ini pada dashboard. PRD membatasi isi ringkasan agar alasan dan bukti pribadi tidak terlihat oleh teman sekelas. | 🐞 BUG<br>BUG-01 |
| E05-F10 · Alpha harian dan peringatan | Sistem menghitung. Wali Kelas menerima dan melihat daftar kelasnya. Admin dan kedua Waka melihat lintas sekolah. | Peringatan Alpha (`/peringatan-alpha`) dan Notifikasi. Halaman menampilkan jumlah siswa pada ambang 3, 5, dan 9 hari untuk tahun ajaran aktif. Pilih ambang untuk menyaring daftar siswa. PRD menetapkan satu peringatan pada masing-masing ambang 3, 5, dan 9 hari per siswa per tahun ajaran. Kegiatan sekolah dikecualikan. | 🐞 BUG<br>BUG-01, halaman FE lolos |

**Sumber.** [PRD Epic 5](<../../../prd/PRD/PRD EPIC/PRD_Epic05_Student_Attendance.md>) · [Rute ceklis, rekap, izin, dan surat](../src/features/student-attendance/routes.tsx) · [Layanan absensi siswa](../src/features/student-attendance/services/studentAttendanceService.ts) · [Peringatan Alpha](../src/features/student-attendance/pages/AlphaWarningsPage.tsx).

## E06 · Kehadiran guru

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E06-F01 · Buat QR dan kode cadangan | Siswa Inti kelas terkait sebagai pelaku utama, Wali Kelas sebagai alternatif | Generate QR/Konfirmasi Kehadiran. PRD menetapkan pembuatan dari ponsel di kelas untuk jadwal pelajaran. | ⬜ BELUM DIUJI |
| E06-F02 · Konfirmasi kehadiran | Guru Mapel pada jadwal yang menjadi tanggung jawabnya | Scan QR pada ponsel. Jika kamera tidak dapat digunakan, buka Kode Cadangan. Konfirmasi mendahului ceklis siswa. | ⬜ BELUM DIUJI |
| E06-F03 · Catat tidak hadir otomatis | Sistem mencatat. Admin dan Waka Kurikulum melihat hasil, Guru melihat hasil pribadi. | Hasil muncul pada Kehadiran Guru atau Riwayat. Proses otomatis tidak memiliki formulir input. | ⬜ BELUM DIUJI |
| E06-F04 · Filter, anotasi, input manual dan koreksi | Admin dan Waka Kurikulum mengelola lintas sekolah. Guru hanya melihat miliknya. | Kehadiran Guru untuk pengelola, Riwayat untuk guru. PRD membedakan anotasi keterangan, pengisian catatan kosong, dan koreksi status. | 🟡 SEBAGIAN<br>daftar lolos, input dan koreksi belum |
| E06-F05 · Rekap dan ekspor | Admin dan Waka Kurikulum lintas sekolah, Guru untuk dirinya | Kehadiran Guru atau Riwayat → Unduh Rekap. FE menampilkan pesan jika unduhan gagal. | 🟡 SEBAGIAN<br>riwayat lolos, unduh belum |

**Sumber.** [PRD Epic 6](<../../../prd/PRD/PRD EPIC/PRD_Epic06_Teacher_Attendance.md>) · [Rute kehadiran guru](../src/features/teacher-attendance/routes.tsx) · [Layar konfirmasi, pemindaian, dan riwayat](../src/features/teacher-attendance/pages/).

## E07 · Jurnal mengajar

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E07-F01 · Isi/ubah jurnal | Guru terjadwal atau guru pengganti aktif | Jurnal Mengajar → pilih jadwal pelajaran → isi/ubah pada hari yang sama. Jadwal kegiatan tidak mewajibkan jurnal. | ⬜ BELUM DIUJI |
| E07-F02 · Riwayat dan unduh | Guru melihat jurnal sendiri dan jadwalnya yang digantikan | Jurnal Mengajar → Detail → Unduh PDF per entri atau Export Rekap Excel per periode. Jurnal yang diisi pengganti hanya dapat dibaca oleh guru asal. | 🟡 SEBAGIAN<br>detail dan PDF lolos sebagai Admin, Excel belum |
| E07-F03 · Rekap seluruh guru | Admin dan Waka Kurikulum | Rekap Jurnal → filter dan ekspor lintas sekolah. | 🟡 SEBAGIAN<br>rekap lolos, ekspor belum |
| E07-F04 · Isi manual dan koreksi | Khusus Admin | Kelola Jurnal → isi manual jurnal kosong atau koreksi jurnal terisi. Rute kelola memeriksa role Admin. | 🟡 SEBAGIAN<br>daftar lolos, isi dan koreksi belum |
| E07-F05 · Pengingat jurnal kosong | Sistem memicu, guru penanggung jawab aktif menerima | Notifikasi jurnal mengarahkan perhatian guru pada pelajaran yang jurnalnya belum terisi. Pemicu otomatis tidak memiliki layar tersendiri. | ⬜ BELUM DIUJI |

**Sumber.** [PRD Epic 7](<../../../prd/PRD/PRD EPIC/PRD_Epic07_Teaching_Journal.md>) · [Rute jurnal per role](../src/features/reporting/routes.tsx) · [Layar jurnal](../src/features/reporting/Journals.tsx) · [Dialog jurnal dan unduhan](../src/features/reporting/JournalModals.tsx).

## E08 · Absensi kegiatan sekolah

PRD menetapkan satu ceklis per kegiatan per kelas. FE sudah menampilkan agenda, kelas peserta, dan progres pada dashboard. Wali membuka tab Absensi Kegiatan dan Rekap Absensi untuk kelasnya. Staf juga memiliki tab Daftar Kegiatan.

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E08-F01 · Kegiatan kelas dan peserta | Admin dan kedua Waka melihat lintas sekolah. Wali melihat kelasnya. | Pilih tanggal, kegiatan dan kelas untuk memuat daftar peserta. | 🐞 BUG<br>BUG-03, hanya demo |
| E08-F02 · Isi/ubah ceklis kegiatan | Wali Kelas untuk kelasnya | Wali menyimpan status peserta kelasnya. Konflik versi memuat ulang daftar peserta. | ⬜ BELUM DIUJI |
| E08-F03 · Sinkron izin/sakit | Sistem mengikuti keputusan E05-F07 | Tabel peserta menampilkan hasil izin/sakit dan status awal dari API. | ⬜ BELUM DIUJI |
| E08-F04 · Filter, koreksi, dan isi baris kosong | Admin dan Waka Kurikulum mengoreksi/mengisi. Waka Kesiswaan hanya melihat dan memfilter. Wali melihat riwayat kelasnya. | Filter peserta menurut nama dan status. Admin dan Waka Kurikulum dapat mengisi baris kosong atau mengoreksi status dengan alasan. | ⬜ BELUM DIUJI |
| E08-F05 · Rekap dan ekspor | Admin dan kedua Waka untuk sekolah, Wali untuk kelasnya | Kegiatan Sekolah → Rekap Absensi → filter tanggal, kelas, kegiatan, status, dan sumber → Unduh Excel. Berkas berisi satu baris per peserta. Tanpa pilihan tanggal, rekap memakai bulan berjalan. Rekap Terpadu dan Rekap Kelas tetap menyediakan kategori kegiatan. | ✅ PASSED |

**Sumber.** [PRD Epic 8](<../../../prd/PRD/PRD EPIC/PRD_Epic08_School_Activity_Attendance.md>) · [Tab Kegiatan Sekolah](../src/features/schedule/pages/SchoolActivityPage.tsx) · [Rekap Absensi](../src/features/schedule/components/ActivityRecap.tsx) · [Dashboard kelas](../src/features/dashboard/components/ClassDashboard.tsx) · [Kategori laporan kegiatan](../src/features/reporting/Reports.tsx).

## E09 · Manajemen wali dan anggota kelas

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E09-F01 · Penugasan wali | Admin | Manajemen Wali Kelas → pilih kelas → tetapkan, ganti, atau lepas wali. Penugasan menghubungkan akun staf dengan kelas aktif. | ⬜ BELUM DIUJI |
| E09-F02 · Pantau kelas | Admin dan kedua Waka | Manajemen Wali Kelas → lihat daftar wali dan keanggotaan kelas. Kedua Waka hanya memantau. Tabel memuat jumlah anggota dan Siswa Inti terisi per tahun ajaran. | ✅ PASSED |
| E09-F03 · Undang siswa | Wali Kelas untuk kelasnya | Kelas Saya → cari siswa aktif yang belum memiliki kelas → undang. Siswa langsung bergabung ke kelas tujuan. | ✅ PASSED |
| E09-F04 · Kelola Siswa Inti | Wali Kelas untuk anggota kelasnya | Kelas Saya → Siswa Inti → tetapkan, ganti, atau cabut jabatan. Ketua, Wakil Ketua, Sekretaris 1, dan Sekretaris 2 masing-masing maksimal satu pemegang. | 🟡 SEBAGIAN<br>tetapkan lolos, cabut belum |
| E09-F05 · Lihat anggota | Wali Kelas, Siswa Inti, dan Siswa di kelas terkait | Kelas Saya → daftar anggota dan pengurus. Wali dapat mencari melalui NISN. Siswa mencari teman sekelas melalui nama. | 🟡 SEBAGIAN<br>daftar lolos, pencarian belum |

**Sumber.** [PRD Epic 9](<../../../prd/PRD/PRD EPIC/PRD_Epic09_Homeroom_Management.md>) · [Rute manajemen dan kelas pribadi](../src/features/homeroom/routes.tsx) · [Layar kelas](../src/features/homeroom/views/Classroom.tsx).

## E10 · Migrasi semester dan tahun ajaran

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E10-F01 · Next Semester / Naik Kelas | Waka Kurikulum | Migrasi Tahun Ajaran → pratinjau dampak → konfirmasi. Dari semester 1, pindah ke semester 2. Dari semester 2, buka tahun baru, naikkan kelas, lepas penugasan lama, dan nonaktifkan lulusan. PRD meminta konfirmasi ekstra jika eksekusi terakhir kurang dari 30 hari. | ⬜ BELUM DIUJI |
| E10-F02 · Nonaktifkan akun tanpa kelas | Sistem | Proses otomatis setelah siswa tanpa kelas selama 30 hari berturut-turut. Admin memeriksa status melalui Manajemen Akun (E02-F04). | ⬜ BELUM DIUJI |
| E10-F03 · Arsipkan akun lulusan | Sistem | Setelah lulusan nonaktif 30 hari, PRD menetapkan pengarsipan otomatis. Tidak ada langkah pengarsipan manual pada layar migrasi. | ⬜ BELUM DIUJI |
| E10-F04 · Riwayat migrasi | Admin dan Waka Kurikulum | Admin membuka Riwayat Migrasi dalam mode baca. Waka juga melihat riwayat dari Migrasi Tahun Ajaran. | ⬜ BELUM DIUJI |
| E10-F05 · Koreksi pascamigrasi | Admin | Gunakan Data Master Siswa/Kelas (E03-F01/E03-F03) dan status akun (E02-F04) untuk kasus seperti tidak naik kelas, tidak lulus, atau pindah. | ⬜ BELUM DIUJI |

**Sumber.** [PRD Epic 10](<../../../prd/PRD/PRD EPIC/PRD_Epic10_Academic_Year_Migration.md>) · [Pemilihan layar migrasi per role](../src/features/migration/routes.tsx) · [Layar eksekusi](../src/features/migration/MigrationPage.tsx).

## E11 · Rekap terpadu dan ekspor

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E11-F01 · Rekap lintas sekolah | Admin dan Waka Kurikulum melihat empat domain. Waka Kesiswaan melihat dua. | Rekap Terpadu → pilih periode dan domain. Waka Kesiswaan melihat absensi siswa dan kegiatan sekolah. Kehadiran guru dan jurnal tersedia untuk dua role lainnya. | ⬜ BELUM DIUJI |
| E11-F02 · Ekspor dan riwayat | Admin dan kedua Waka sesuai domain. Guru dan Wali melihat serta mengunduh pekerjaan ekspor miliknya. | Layar rekap → ekspor → riwayat/unduh. Status ekspor yang masih diproses diperbarui otomatis selama riwayat terbuka. Ekspor sekolah khusus desktop. Hasil ekspor pribadi Guru atau kelas Wali dapat diakses di ponsel dan desktop. | 🟡 SEBAGIAN<br>pemantauan status lolos, pengajuan dan unduh belum |
| E11-F03 · Rekap milik saya | Guru Mapel | Rekap (`/rekap`) → lihat dan ekspor data sesuai lingkup mengajarnya. | ⬜ BELUM DIUJI |
| E11-F04 · Rekap kelas saya | Wali Kelas | Rekap Kelas (`/rekap-kelas`) → lihat dan ekspor absensi pelajaran dan kegiatan untuk kelasnya. | ⬜ BELUM DIUJI |

**Sumber.** [PRD Epic 11](<../../../prd/PRD/PRD EPIC/PRD_Epic11_Attendance_Journal_Reporting.md>) · [Rute rekap](../src/features/reporting/routes.tsx) · [Pemilihan domain dan layar laporan](../src/features/reporting/Reports.tsx).

## E12 · Notifikasi

Pusat Notifikasi menampilkan pesan untuk pemilik akun. Pemetaan tipe di FE menunjukkan jenis pesan yang dikenali. Penelusuran ini tidak menguji pengirimannya.

| ID dan fitur | Penerima menurut PRD | Layar FE dan pemicu | Status |
|---|---|---|---|
| E12-F01 · Pusat Notifikasi | Semua role | Lonceng → daftar notifikasi → tandai dibaca. Status baca milik pengguna yang sedang masuk. | 🟡 SEBAGIAN<br>daftar dan tandai semua lolos, tandai satu belum |
| E12-F02 · Pengingat jurnal | Guru penanggung jawab, termasuk pengganti aktif | Pusat Notifikasi → pengingat jurnal pelajaran yang belum diisi (E07-F05). | ⬜ BELUM DIUJI |
| E12-F03 · Peringatan Alpha | Wali Kelas | Pusat Notifikasi → peringatan siswa kelasnya pada ambang 3, 5, atau 9 hari (E05-F10). | ⬜ BELUM DIUJI |
| E12-F04 · Kegiatan dan pembatalan | Wali, Siswa Inti, dan Siswa kelas terdampak | Pusat Notifikasi → pemberitahuan jadwal dikonversi menjadi kegiatan atau kegiatan dibatalkan. | ⬜ BELUM DIUJI |
| E12-F05 · Keanggotaan dan jabatan | Siswa atau Siswa Inti yang terdampak | Pusat Notifikasi → undangan kelas, penetapan, atau pencabutan Siswa Inti (E09-F03/E09-F04). | ⬜ BELUM DIUJI |
| E12-F06 · Hasil ekspor | Admin, kedua Waka, Guru, atau Wali yang meminta ekspor | Pusat Notifikasi → ekspor selesai atau gagal. Lingkup perangkat mengikuti jenis pekerjaan ekspor (E11-F02). | ⬜ BELUM DIUJI |
| E12-F07 · Hasil izin/sakit | Siswa atau Siswa Inti pemilik pengajuan | Pusat Notifikasi → keputusan disetujui atau ditolak oleh Wali Kelas (E05-F07). | ⬜ BELUM DIUJI |

**Sumber.** [PRD Epic 12](<../../../prd/PRD/PRD EPIC/PRD_Epic12_Notification.md>) · [Daftar notifikasi](../src/features/notifications/views/NotificationsView.tsx) · [Pemetaan tipe pesan dan status baca](../src/features/notifications/services/notificationService.ts).

## E13 · Log aktivitas

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E13-F01 · Catat aktivitas | Sistem | PRD menetapkan pencatatan otomatis dari tindakan pada fitur sumber. Tidak ada formulir untuk membuat entri log. | ⬜ BELUM DIUJI |
| E13-F02 · Lihat dan filter | Admin, web/desktop | Log Aktivitas → filter pelaku, jenis, atau tanggal → detail. Sesi biasa mengambil riwayat API, sesi demo memakai data contoh. | 🟡 SEBAGIAN<br>daftar, jenis, dan detail lolos, filter pelaku dan tanggal belum |

**Sumber.** [PRD Epic 13](<../../../prd/PRD/PRD EPIC/PRD_Epic13_Activity_Log.md>) · [Komponen Log Aktivitas](../src/features/activity-log/pages/ActivityLogPage.tsx).

## E14 · Dashboard

Semua role masuk melalui Dashboard. FE memilih komponen berbeda untuk token demo dan sesi biasa. Pada sesi biasa, layar mengambil ringkasan, daftar kegiatan, jadwal untuk role personal, serta rekap pribadi untuk siswa.

| ID dan fitur | Pelaku dan hak akses PRD | Layar FE dan batas tindakan | Status |
|---|---|---|---|
| E14-F01 · Dashboard siswa | Siswa, diwarisi Siswa Inti | Dashboard → jadwal, kegiatan, ringkasan kehadiran pribadi, dan pintasan siswa. | 🟡 SEBAGIAN<br>jadwal dan ringkasan lolos, kegiatan belum |
| E14-F02 · Dashboard pengurus | Siswa Inti | Dashboard → informasi siswa dan pintasan pengurus, termasuk unggah surat untuk kelasnya. | ⬜ BELUM DIUJI |
| E14-F03 · Dashboard wali | Wali Kelas | Dashboard → kelas perwalian, jadwal/kegiatan dan pintasan kelas. ⚠ Kartu progres kegiatan yang dirinci di E08 ditemukan pada tampilan demo. | 🐞 BUG<br>BUG-03, hanya demo |
| E14-F04 · Dashboard guru | Guru Mapel | Dashboard → jadwal mengajar dan pintasan guru. Cakupan mengikuti tanggung jawab mengajar. | ⬜ BELUM DIUJI |
| E14-F05 · Dashboard staf | Admin dan Waka Kurikulum mendapat tiga kartu. Waka Kesiswaan mendapat dua. | Dashboard desktop. Waka Kesiswaan hanya mendapat kartu Alpha dan kegiatan menurut PRD. | ⬜ BELUM DIUJI |
| E14-F06 · Dashboard gabungan | Akun dengan beberapa role | Dashboard menggabungkan akses berdasarkan role aktif. PRD menampilkan bagian staf dan personal di desktop, serta hanya bagian role yang mendukung ponsel pada perangkat seluler. | ⬜ BELUM DIUJI |

**Sumber.** [PRD Epic 14](<../../../prd/PRD/PRD EPIC/PRD_Epic14_Dashboard.md>) · [Pemilihan dashboard demo/sesi biasa](../src/features/dashboard/pages/DashboardPage.tsx) · [Ringkasan sesi biasa](../src/features/dashboard/components/DashboardSummary.tsx).

## Matriks role × epic

Matriks merangkum hak menurut PRD untuk **satu role aktif**. Baca dua tabel sejajar menurut baris role. Tanda **—** berarti tidak ada aksi langsung dalam epic. Pemeriksaan role E02-F07 berlaku untuk semua pengguna.

| Role | E01 Akun | E02 Pengguna | E03 Master | E04 Jadwal | E05 Absensi siswa | E06 Kehadiran guru | E07 Jurnal |
|---|---|---|---|---|---|---|---|
| Admin | Sendiri | Kelola | Kelola | Kelola + impor/hapus | Koreksi, rekap | Kelola, rekap | Kelola, rekap |
| Waka Kurikulum | Sendiri | — | Kelola, tahun ajaran baca | Kelola operasional | Koreksi, rekap | Kelola, rekap | Baca, rekap |
| Waka Kesiswaan | Sendiri | — | Baca siswa/kelas | Baca sekolah | Baca, rekap | — | — |
| Guru Mapel | Sendiri | — | Baca kelas/mapel diajar | Baca mengajar | Ceklis, rekap sendiri | Konfirmasi, rekap sendiri | Isi, rekap sendiri |
| Wali Kelas | Sendiri | — | Baca kelasnya | Baca kelasnya | Ceklis pengganti, koreksi, tinjau izin, rekap | Buat QR | — |
| Siswa Inti | Sendiri | — | Baca kelasnya | Baca kelasnya | Pribadi, ringkasan kelas, unggah surat | Buat QR | — |
| Siswa | Daftar, sendiri | — | Baca kelasnya | Baca kelasnya | Pribadi, ringkasan kelas | — | — |

| Role | E08 Kegiatan | E09 Perwalian | E10 Migrasi | E11 Rekap | E12 Notifikasi | E13 Log | E14 Dashboard |
|---|---|---|---|---|---|---|---|
| Admin | Koreksi, rekap | Tugaskan, pantau | Riwayat, koreksi | Sekolah, 4 domain | Pribadi | Baca, filter | Staf |
| Waka Kurikulum | Koreksi, rekap | Pantau | Jalankan, riwayat | Sekolah, 4 domain | Pribadi | — | Staf |
| Waka Kesiswaan | Baca, rekap | Pantau | — | Sekolah, 2 domain | Pribadi | — | Staf terbatas |
| Guru Mapel | — | — | — | Milik sendiri | Pribadi | — | Guru |
| Wali Kelas | Ceklis, rekap kelas | Kelola anggota/pengurus | — | Kelasnya | Pribadi | — | Wali |
| Siswa Inti | — | Baca kelasnya | — | — | Pribadi | — | Siswa + pengurus |
| Siswa | — | Baca kelasnya | — | — | Pribadi | — | Siswa |

## Area rawan bug

| ID terkait | Temuan FE dan titik pemeriksaan manual |
|---|---|
| E01-F02, E02-F04, E03-F01 | Login memiliki jalur akun demo. Aksi akun dan penyimpanan master membedakan token demo dari token biasa. Saat menguji perubahan dari role lain, catat jenis sesi dan buka ulang data dari akun kedua. |
| E01-F08, E02-F07 | Pemeriksaan perangkat memakai `roles.every(...)`. Akun dengan kombinasi role desktop dan role seluler bisa melewati pemberitahuan khusus desktop. Periksa akses langsung ke layar kelola pada perangkat seluler. |
| E02-F04–E02-F06 | Dialog memeriksa akun sendiri, Admin terakhir, dan status lama. Buka akun yang sama pada dua sesi Admin lalu periksa pesan saat sesi kedua mengirim perubahan status lama. |
| E03-F03, E03-F05 | Daftar dan formulir memiliki penjaga rute berbeda. Periksa URL Ubah Tahun Ajaran sebagai Waka Kurikulum dan detail Kelas Diajar sebagai Guru Mapel. |
| E04-F01, E04-F02 | Periksa akses rute dan tombol impor sebagai Waka Kurikulum. |
| E08-F01, E08-F02 | Dashboard kelas memakai angka tetap 30 sebagai penyebut progres dan batas status selesai. Periksa tampilan untuk kelas berisi kurang atau lebih dari 30 peserta. |
| E05-F07–E05-F10 | BUG-01. Dengan akun Wali Kelas tanpa kelas, buka Tinjau Izin, daftar Surat, dan Peringatan Alpha, lalu periksa jawaban API-nya. Datanya seharusnya kosong. |
| E04-F08 | Hapus pola ikut menghapus jadwal mendatang yang belum terpakai. Periksa bahwa jadwal yang sudah memiliki catatan tetap ada. |

**Bukti FE.** [Login demo](../src/features/auth/hooks/useLogin.ts) · [Pemeriksaan perangkat](../src/features/auth/utils/deviceInfo.ts) · [Data master](../src/features/master-data/data/store.ts).

## Hasil pemeriksaan FE

| ID fitur | Ketentuan PRD | Hasil telusur FE |
|---|---|---|
| E01-F04 | Sesi aktif untuk ganti password. | Semua tahap memakai ProtectedRoute di development dan produksi. |
| E04-F01/F02/F05 | Impor dan hapus khusus Admin. | Rute impor, tombol impor, hapus satu dan hapus massal pada Daftar Jadwal khusus Admin. Hapus slot pola (E04-F08) tersedia untuk Admin dan Waka Kurikulum. |
| E08-F01–F04 | Ceklis, filter dan koreksi sesuai role. | [Absensi Kegiatan](../src/features/schedule/components/ActivityAttendance.tsx) menggunakan API peserta, ceklis Wali, serta koreksi staf. |
| E13-F02 | Log aktivitas khusus Admin. | [Pemuat log](../src/features/activity-log/data/loadActivityLogs.ts) membaca halaman API untuk sesi biasa. |
| E14-F03/E08-F01 | Progres absensi kegiatan mengikuti peserta kelas terkait. | ⚠ Pada dashboard demo, jumlah terisi dibandingkan dengan angka tetap 30 untuk menentukan progres dan status selesai. [Kartu kegiatan kelas](../src/features/dashboard/components/ClassDashboard.tsx) |

## Pertanyaan Terbuka

Tidak ada. Pertanyaan E08-F05 terjawab: tab Rekap Absensi pada Kegiatan Sekolah mengunduh laporan Excel per peserta.
