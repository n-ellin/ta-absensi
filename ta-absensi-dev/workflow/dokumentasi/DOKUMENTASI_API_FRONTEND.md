# Dokumentasi API yang Dipakai Frontend

Dibuat 22 Desember 2026. Berisi 133 endpoint backend yang dipanggil frontend, dikelompokkan per fitur, lalu bentuk responsnya. Dokumentasi seluruh endpoint ada di `e-absensi-backend/DOKUMENTASI_API_BACKEND.md`.

## Status pengujian

| Status | Arti |
|---|---|
| ✅ PASSED | Skenario otomatis memeriksa hasilnya dan lolos |
| 🟡 SEBAGIAN | Baru sebagian alur yang diperiksa, atau datanya dimuat tanpa error tetapi hasilnya belum diperiksa |
| 🐞 BUG | Ada kesalahan yang ditemukan di kode. Belum direproduksi di server |
| ⬜ BELUM DIUJI | Belum ada pengujian yang menjalankannya |

Pengujian otomatis memakai **API tiruan** di Chrome (23 Desember 2026). PASSED berarti sisi frontend benar, bukan bukti bahwa backend asli sudah lolos. Uji manual di TESTING-PLAN.md belum dijalankan.

| Jumlah | ✅ PASSED | 🟡 SEBAGIAN | 🐞 BUG | ⬜ BELUM DIUJI |
|---|---:|---:|---:|---:|
| 30 fitur | 2 | 20 | 4 | 4 |
| 133 endpoint | 41 | 10 | 5 | 77 |

Fitur berstatus PASSED jika semua endpoint-nya PASSED, dan BUG jika salah satunya BUG. Endpoint yang dipakai beberapa fitur dinilai per fitur; pada hitungan dan lampiran A dipakai BUG bila ada, selain itu hasil terbaik.

### Bug yang ditemukan

| ID | Masalah | Endpoint | Fitur | Letak |
|---|---|---|---|---|
| BUG-01 | Akun yang masih ber-role Wali Kelas tetapi tidak memegang kelas dapat menerima data **seluruh sekolah**, termasuk alasan dan bukti izin. Pembatas kelas yang kosong diabaikan. | `GET /leave-requests`, `GET /classes/my/leave-summary`, `GET /permission-letters`, `GET /attendances/alpha-warnings` | E05-F07, E05-F08, E05-F09, E05-F10 | Backend: `services/student_attendance_service.go` |
| BUG-02 | Kolom status absensi pada Daftar Kegiatan selalu “Belum ada”, walaupun ceklis sudah diisi. Backend belum mengirim status ini. | `GET /school-activities` | E04-F06 | Frontend: `features/schedule/services/activityService.ts` |
| BUG-03 | Progres kegiatan pada dashboard demo selalu dibagi 30, bukan jumlah peserta. Sesi biasa tidak terdampak. | – (hanya data demo) | E08-F01, E14-F03 | Frontend: `features/dashboard/components/ClassDashboard.tsx` |

## Menghubungkan ke backend

| Variabel `.env` | Isi | Keterangan |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080/api/v1` | Sesuaikan dengan alamat backend, termasuk `/api/v1` |
| `VITE_USE_DUMMY` | `false` | `true` membuat halaman jadwal, pola, libur, kegiatan, dan import memakai data contoh. Nilai di `.env.example` masih `true` |
| `VITE_USE_DUMMY_ATTENDANCE` | `false` | `true` membuat absensi siswa, izin, dan surat memakai data contoh |
| `VITE_OTP_LENGTH` | `8` | Harus sama dengan `OTP_LENGTH` backend |

Akun demo (token `dummy-token-*`) selalu memakai data contoh.

Semua data contoh ada di `src/core/dummy/`. Kalau mode demo tidak dibutuhkan lagi, hapus folder itu saja: aplikasi selalu memakai backend dan saklar di atas tidak berpengaruh. Kode lain mengambil data contoh lewat `src/core/dummyData.ts`, bukan langsung dari foldernya.

## Penanganan respons

- Semua permintaan lewat `src/core/api/api.ts`, yang memasang `Authorization: Bearer <token>`.
- Respons sukses: `{ success, code, message, data }`. Daftar: `data.items` + `data.meta { page, limit, total, total_pages }`; khusus notifikasi `data.pagination { page, per_page, total }`.
- **401 `AUTH_TOKEN_EXPIRED`** → token diperbarui sekali dan permintaan diulang. Gagal → login.
- **409 `STALE_DATA`** → data sudah diubah orang lain; muat ulang sebelum menyimpan lagi.
- **422 / `VALIDATION_ERROR`** → pesan dari `message` atau `errors[]` ditampilkan.

## Daftar fitur

1. [Login & Registrasi](#1-login--registrasi) — 🟡 SEBAGIAN
2. [Lupa & Ganti Password](#2-lupa--ganti-password) — ⬜ BELUM DIUJI
3. [Dashboard](#3-dashboard) — 🟡 SEBAGIAN
4. [Notifikasi](#4-notifikasi) — 🟡 SEBAGIAN
5. [Manajemen Akun](#5-manajemen-akun) — 🟡 SEBAGIAN
6. [Data Master: Siswa](#6-data-master-siswa) — 🟡 SEBAGIAN
7. [Data Master: Guru](#7-data-master-guru) — 🟡 SEBAGIAN
8. [Data Master: Kelas](#8-data-master-kelas) — 🟡 SEBAGIAN
9. [Data Master: Mata Pelajaran](#9-data-master-mata-pelajaran) — 🟡 SEBAGIAN
10. [Data Master: Tahun Ajaran](#10-data-master-tahun-ajaran) — 🟡 SEBAGIAN
11. [Manajemen Wali Kelas](#11-manajemen-wali-kelas) — 🟡 SEBAGIAN
12. [Kelas Saya](#12-kelas-saya) — 🟡 SEBAGIAN
13. [Daftar Jadwal](#13-daftar-jadwal) — 🟡 SEBAGIAN
14. [Pola Jadwal Mingguan](#14-pola-jadwal-mingguan) — 🟡 SEBAGIAN
15. [Import Jadwal](#15-import-jadwal) — ⬜ BELUM DIUJI
16. [Hari Libur](#16-hari-libur) — 🟡 SEBAGIAN
17. [Kegiatan Sekolah & Absensinya](#17-kegiatan-sekolah--absensinya) — 🐞 BUG
18. [Jadwal Mengajar & Jadwal Kelas](#18-jadwal-mengajar--jadwal-kelas) — ✅ PASSED
19. [Kehadiran Guru (Admin)](#19-kehadiran-guru-admin) — 🟡 SEBAGIAN
20. [Konfirmasi Kehadiran Guru](#20-konfirmasi-kehadiran-guru) — 🟡 SEBAGIAN
21. [Generate QR](#21-generate-qr) — ⬜ BELUM DIUJI
22. [Ceklis & Daftar Absensi Siswa](#22-ceklis--daftar-absensi-siswa) — 🟡 SEBAGIAN
23. [Peringatan Alpha](#23-peringatan-alpha) — 🐞 BUG
24. [Riwayat Absensi & Izin Siswa](#24-riwayat-absensi--izin-siswa) — 🟡 SEBAGIAN
25. [Tinjau Izin](#25-tinjau-izin) — 🐞 BUG
26. [Surat Pulang & Dispensasi](#26-surat-pulang--dispensasi) — 🐞 BUG
27. [Jurnal Mengajar](#27-jurnal-mengajar) — 🟡 SEBAGIAN
28. [Rekap Terpadu](#28-rekap-terpadu) — 🟡 SEBAGIAN
29. [Migrasi Tahun Ajaran](#29-migrasi-tahun-ajaran) — ⬜ BELUM DIUJI
30. [Log Aktivitas](#30-log-aktivitas) — ✅ PASSED

Lampiran: [A. Bentuk respons](#a-bentuk-respons) · [B. Kebutuhan frontend yang belum ada di backend](#b-kebutuhan-frontend-yang-belum-ada-di-backend) · [C. Endpoint backend yang belum dipakai](#c-endpoint-backend-yang-belum-dipakai)

---

## 1. Login & Registrasi

Pengguna masuk dengan email/username atau akun Google. Siswa mendaftar sendiri dengan NISN. Token disimpan di `authStore`; bila access token habis, `core/api/api.ts` memperbaruinya otomatis sekali lalu mengulang permintaan. Bila gagal, pengguna diarahkan ke login.

- **Status:** 🟡 SEBAGIAN (1 dari 7 endpoint PASSED)
- **Halaman:** `/login`, `/register`, `/register/google`
- **Role:** Publik
- **Kode:** `features/auth`, `core/api/api.ts`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `POST /auth/register` | Tombol Daftar | name, email, nisn, password, confirm_password | message, errors[] | [A1](#a1) | ⬜ BELUM DIUJI |
| `POST /auth/login` | Tombol Masuk | identifier, password | user, access_token, refresh_token, expires_in | [A2](#a2) | ⬜ BELUM DIUJI |
| `POST /auth/google` | Masuk dengan Google dan lengkapi pendaftaran Google | id_token, nisn (saat daftar), name | sama dengan login; pada 404 dipakai email & name untuk mengisi form | [A3](#a3) | ⬜ BELUM DIUJI |
| `POST /auth/refresh` | Otomatis saat 401 `AUTH_TOKEN_EXPIRED` dan saat aplikasi dibuka kembali | refresh_token | user, access_token, refresh_token, expires_in | [A4](#a4) | ⬜ BELUM DIUJI |
| `GET /auth/me` | Menyamakan nama, foto, dan peran saat aplikasi dibuka atau tab kembali aktif (`useProfileSync`) | – | id, name, email, avatar_url, roles | [A5](#a5) | ✅ PASSED |
| `POST /auth/logout` | Menu Keluar | refresh_token | – | [A6](#a6) | ⬜ BELUM DIUJI |
| `POST /auth/logout-all` | Keluar dari semua perangkat | – | – | [A7](#a7) | ⬜ BELUM DIUJI |

---

## 2. Lupa & Ganti Password

Tiga langkah: minta OTP, verifikasi OTP, lalu simpan password baru. `reset_token` hanya disimpan di memori. Panjang OTP di frontend diatur `VITE_OTP_LENGTH` (default 8) dan harus sama dengan `OTP_LENGTH` backend.

- **Status:** ⬜ BELUM DIUJI (0 dari 6 endpoint PASSED)
- **Halaman:** `/forgot-password`, `/forgot-password/verify`, `/forgot-password/new-password`, `/change-password` (+ `/verify`, `/new-password`)
- **Role:** Publik (lupa) / semua yang login (ganti)
- **Kode:** `features/password`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `POST /auth/forgot-password` | Kirim OTP; kirim ulang memakai alias `/resend` | email | pada 429: retry_after_seconds untuk hitung mundur | [A8](#a8) | ⬜ BELUM DIUJI |
| `POST /auth/forgot-password/verify-otp` | Verifikasi OTP | email, code | reset_token | [A9](#a9) | ⬜ BELUM DIUJI |
| `POST /auth/forgot-password/reset` | Simpan password baru | reset_token, new_password, confirm_password | – | [A10](#a10) | ⬜ BELUM DIUJI |
| `POST /auth/change-password/request` | Kirim OTP saat login; kirim ulang memakai alias `/resend` | – | retry_after_seconds (429) | [A11](#a11) | ⬜ BELUM DIUJI |
| `POST /auth/change-password/verify-otp` | Verifikasi OTP | code | reset_token | [A12](#a12) | ⬜ BELUM DIUJI |
| `POST /auth/change-password/confirm` | Simpan password baru | reset_token, new_password, confirm_password | – | [A13](#a13) | ⬜ BELUM DIUJI |

---

## 3. Dashboard

Beranda sesuai role: banner hari libur, kartu angka untuk staf, jadwal hari ini untuk guru/wali/siswa, kegiatan hari ini, dan ringkasan absensi bulan ini untuk siswa.

- **Status:** 🟡 SEBAGIAN (2 dari 4 endpoint PASSED)
- **Halaman:** `/dashboard`
- **Role:** Semua role
- **Kode:** `features/dashboard/components/DashboardSummary.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /dashboard/summary` | Kartu ringkasan & banner libur | – | active_roles, today_holiday, staff_summary.* | [A131](#a131) | 🟡 SEBAGIAN |
| `GET /schedules` | Jadwal hari ini | date_from, date_to (hari ini), limit=5 | items[].start_time, end_time, subject.name, class.name, activity_name | [A54](#a54) | ✅ PASSED |
| `GET /school-activities` | Kegiatan hari ini | date_from, date_to (hari ini), limit=5 | items[].name, start_time, end_time | [A72](#a72) | 🟡 SEBAGIAN |
| `GET /attendances` | Ringkasan absensi siswa | preset=this_month, limit=1 | summary | [A96](#a96) | ✅ PASSED |

---

## 4. Notifikasi

Lonceng menampilkan 4 notifikasi terbaru dan jumlah belum dibaca. Halaman notifikasi memakai paginasi server (7 per halaman) dan filter “belum dibaca”.

- **Status:** 🟡 SEBAGIAN (3 dari 4 endpoint PASSED)
- **Halaman:** Lonceng di header dan `/notifikasi`
- **Role:** Semua role
- **Kode:** `features/notifications`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /notifications` | Isi lonceng dan halaman | page, per_page, unread_only | items[].id, type, title, message, is_read, created_at; pagination.total | [A127](#a127) | ✅ PASSED |
| `GET /notifications/unread-count` | Badge lonceng | – | unread_count | [A128](#a128) | ✅ PASSED |
| `PATCH /notifications/:id/read` | Klik satu notifikasi | – | – | [A129](#a129) | ⬜ BELUM DIUJI |
| `PATCH /notifications/read-all` | Tandai semua dibaca | – | – | [A130](#a130) | ✅ PASSED |

---

## 5. Manajemen Akun

Mengelola akun staf: tambah, ubah, ganti role, aktif/nonaktif, hapus. Daftar dimuat seluruhnya (100 per permintaan, termasuk arsip), lalu dicari dan difilter di browser.

- **Status:** 🟡 SEBAGIAN (3 dari 8 endpoint PASSED)
- **Halaman:** Halaman akun (daftar, tambah, detail, ubah)
- **Role:** Admin
- **Kode:** `features/accounts`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /users` | Tabel akun dan daftar pelaku pada Log Aktivitas | page, limit=100, include_archived | id, name, email, roles[].name, is_active, is_archived, deactivation_reason, updated_at | [A15](#a15) | 🟡 SEBAGIAN |
| `GET /roles` | Pilihan peran pada Tambah Akun dan Kelola Peran | – | roles[].name, label, assignable, description | [A14](#a14) | ✅ PASSED |
| `POST /users` | Tambah akun | name, email, roles | akun baru | [A17](#a17) | ⬜ BELUM DIUJI |
| `GET /users/:id` | Dimuat saat halaman detail atau ubah dibuka | – | id, name, email, nisn, roles, is_active, archived, deactivation_reason, deactivated_at, updated_at | [A16](#a16) | ✅ PASSED |
| `PATCH /users/:id` | Ubah nama/email | name, email, updated_at | akun terbaru | [A18](#a18) | ✅ PASSED |
| `PATCH /users/:id/status` | Aktif/nonaktifkan | is_active, deactivation_reason | akun terbaru | [A19](#a19) | ⬜ BELUM DIUJI |
| `PUT /users/:id/roles` | Ganti role | roles | akun terbaru | [A20](#a20) | ⬜ BELUM DIUJI |
| `DELETE /users/:id` | Hapus akun | – | – | [A21](#a21) | ⬜ BELUM DIUJI |

---

## 6. Data Master: Siswa

Tabel siswa dengan pencarian, filter kelas/status/tanpa kelas, dan paginasi server. Admin dan Waka Kurikulum dapat mengubah data.

- **Status:** 🟡 SEBAGIAN (2 dari 3 endpoint PASSED)
- **Halaman:** `/data-master/siswa`, `/:id`, `/:id/ubah`, `/kelas-saya/siswa`
- **Role:** Admin, Waka Kurikulum, Waka Kesiswaan (lihat); Wali Kelas untuk siswa kelasnya
- **Kode:** `features/master-data`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /students` | Tabel siswa | page, limit, q, class_id, unassigned, status | id, user_id, name, nisn, class, is_active, siswa_inti_position, updated_at | [A51](#a51) | 🟡 SEBAGIAN |
| `GET /students/:id` | Dimuat saat halaman detail atau ubah dibuka | – | id, name, nisn, email, class_id, siswa_inti_position, is_active, updated_at | [A52](#a52) | ✅ PASSED |
| `PATCH /students/:id` | Simpan perubahan | data siswa + updated_at | – | [A53](#a53) | ✅ PASSED |

---

## 7. Data Master: Guru

Tabel guru dengan filter mapel/status. Guru baru dibuat dari akun ber-role guru yang belum punya profil.

- **Status:** 🟡 SEBAGIAN (2 dari 5 endpoint PASSED)
- **Halaman:** `/data-master/guru`, `/tambah`, `/:id/ubah`
- **Role:** Admin, Waka Kurikulum
- **Kode:** `features/master-data`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /teachers` | Tabel guru & pilihan guru | page, limit, q, subject_id, status | id, user_id, name, nip, email, subjects[].id, is_active, updated_at | [A46](#a46) | 🟡 SEBAGIAN |
| `GET /teachers/candidates` | Pilihan akun saat tambah guru | – | items[].user_id, name, email | [A47](#a47) | 🟡 SEBAGIAN |
| `POST /teachers` | Tambah guru | data guru | – | [A49](#a49) | ⬜ BELUM DIUJI |
| `GET /teachers/:id` | Dimuat saat form ubah dibuka | – | id, name, email, nip, subjects, is_active, updated_at | [A48](#a48) | ✅ PASSED |
| `PATCH /teachers/:id` | Ubah guru | data guru + updated_at | – | [A50](#a50) | ✅ PASSED |

---

## 8. Data Master: Kelas

Tabel kelas dengan filter tingkat, tahun ajaran, dan status. “Kelas Diajar” dihitung dari jadwal milik guru.

- **Status:** 🟡 SEBAGIAN (2 dari 6 endpoint PASSED)
- **Halaman:** `/data-master/kelas`, `/tambah`, `/:id`, `/:id/ubah`, `/kelas-diajar`
- **Role:** Admin, Waka Kurikulum (ubah); Waka Kesiswaan (lihat); Guru Mapel (kelas diajar)
- **Kode:** `features/master-data`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /classes` | Tabel & pilihan kelas | page, limit, q, grade_level, academic_year_id, status | id, name, grade_level, academic_year, wali_kelas, is_active, updated_at | [A32](#a32) | 🟡 SEBAGIAN |
| `POST /classes` | Tambah kelas | data kelas | – | [A34](#a34) | ⬜ BELUM DIUJI |
| `GET /classes/:id` | Dimuat saat halaman detail (termasuk Kelas yang Diajar) atau ubah dibuka | – | id, name, grade_level, academic_year, wali_kelas, is_active, updated_at | [A33](#a33) | ✅ PASSED |
| `PATCH /classes/:id` | Ubah kelas | data kelas + updated_at | – | [A35](#a35) | ✅ PASSED |
| `DELETE /classes/:id` | Hapus kelas | – | – | [A36](#a36) | ⬜ BELUM DIUJI |
| `GET /schedules` | Menentukan kelas yang diajar guru | page, limit=100 | items[].class_id | [A54](#a54) | 🟡 SEBAGIAN |

---

## 9. Data Master: Mata Pelajaran

CRUD mata pelajaran dengan pencarian dan paginasi server.

- **Status:** 🟡 SEBAGIAN (2 dari 5 endpoint PASSED)
- **Halaman:** `/data-master/mata-pelajaran`, `/tambah`, `/:id/ubah`, `/mapel-saya`
- **Role:** Admin, Waka Kurikulum; Guru Mapel (mapel saya)
- **Kode:** `features/master-data`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /subjects` | Tabel & pilihan mapel | page, limit, q, status | id, code, name, is_active, updated_at | [A27](#a27) | 🟡 SEBAGIAN |
| `POST /subjects` | Tambah | data mapel | – | [A29](#a29) | ⬜ BELUM DIUJI |
| `GET /subjects/:id` | Dimuat saat form ubah dibuka | – | id, code, name, is_active, updated_at | [A28](#a28) | ✅ PASSED |
| `PATCH /subjects/:id` | Ubah/nonaktifkan | data mapel + updated_at | – | [A30](#a30) | ✅ PASSED |
| `DELETE /subjects/:id` | Hapus | – | – | [A31](#a31) | ⬜ BELUM DIUJI |

---

## 10. Data Master: Tahun Ajaran

Daftar tahun ajaran; hanya Admin yang dapat menambah atau mengubah.

- **Status:** 🟡 SEBAGIAN (2 dari 5 endpoint PASSED)
- **Halaman:** `/data-master/tahun-ajaran`, `/tambah`, `/:id/ubah`
- **Role:** Admin (ubah); Waka Kurikulum (lihat)
- **Kode:** `features/master-data`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /academic-years` | Tabel & pilihan tahun ajaran | page, limit, q, status | id, name, semester, start_date, end_date, is_active, updated_at | [A22](#a22) | 🟡 SEBAGIAN |
| `POST /academic-years` | Tambah | data tahun ajaran | – | [A24](#a24) | ⬜ BELUM DIUJI |
| `GET /academic-years/:id` | Dimuat saat form ubah dibuka | – | id, name, semester, start_date, end_date, is_active, updated_at | [A23](#a23) | ✅ PASSED |
| `PATCH /academic-years/:id` | Ubah | data tahun ajaran + updated_at | – | [A25](#a25) | ✅ PASSED |
| `DELETE /academic-years/:id` | Hapus | – | – | [A26](#a26) | ⬜ BELUM DIUJI |

---

## 11. Manajemen Wali Kelas

Menetapkan atau mencabut wali kelas. Setelah menyimpan, data kelas dimuat ulang agar `updated_at` tidak basi.

- **Status:** 🟡 SEBAGIAN (1 dari 3 endpoint PASSED)
- **Halaman:** `/manajemen-wali-kelas`
- **Role:** Admin (ubah); Waka Kurikulum, Waka Kesiswaan (lihat)
- **Kode:** `features/homeroom`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /classes` | Pilihan tahun ajaran dan `updated_at` untuk penugasan | page, limit=100 | id, name, academic_year, wali_kelas, updated_at | [A32](#a32) | 🟡 SEBAGIAN |
| `GET /classes/wali-kelas` | Tabel pemantauan: wali kelas, jumlah anggota, dan Siswa Inti terisi | academic_year_id | items[].class_id, class_name, is_active, wali_kelas.name, student_count, siswa_inti_count | [A37](#a37) | ✅ PASSED |
| `PATCH /classes/:id/wali-kelas` | Tetapkan/cabut | wali_kelas_user_id (atau null), updated_at | – | [A38](#a38) | ⬜ BELUM DIUJI |

---

## 12. Kelas Saya

Menampilkan anggota dan pengurus kelas pengguna. Wali Kelas dapat mengundang siswa tanpa kelas dan mengatur Siswa Inti.

- **Status:** 🟡 SEBAGIAN (4 dari 5 endpoint PASSED)
- **Halaman:** `/kelas`, `/kelas-saya`
- **Role:** Wali Kelas, Siswa Inti, Siswa
- **Kode:** `features/homeroom`, `features/master-data`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /classes/:id/members` | Daftar anggota (siswa/siswa inti) | – | members[].student_id, name, nisn, email, is_active, siswa_inti_position | [A39](#a39) | ✅ PASSED |
| `GET /classes/:id/eligible-students` | Pencarian calon anggota | q | items[].id, name, nisn, is_active | [A40](#a40) | ✅ PASSED |
| `POST /classes/:id/members` | Undang siswa | student_id | – | [A41](#a41) | ✅ PASSED |
| `PUT /classes/:id/siswa-inti/:position` | Tetapkan pengurus | student_id | – | [A42](#a42) | ✅ PASSED |
| `DELETE /classes/:id/siswa-inti/:position` | Kosongkan posisi | – | – | [A43](#a43) | ⬜ BELUM DIUJI |

---

## 13. Daftar Jadwal

Tabel jadwal harian dengan filter tanggal, kelas, mapel, dan tipe. Admin dapat mengubah, menghapus (satuan/per tanggal), menambah kegiatan, dan mengonversi slot jadi kegiatan. Kotak pencarian hanya menyaring halaman yang sedang tampil.

- **Status:** 🟡 SEBAGIAN (2 dari 10 endpoint PASSED)
- **Halaman:** `/jadwal/daftar`
- **Role:** Admin, Waka Kurikulum, Waka Kesiswaan
- **Kode:** `features/schedule/services/scheduleService.ts`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /schedules` | Tabel jadwal | page, limit, date_from, date_to, class_id, subject_id, type | items[], meta.total | [A54](#a54) | ✅ PASSED |
| `GET /schedules/:id` | Dimuat saat tombol Ubah ditekan | – | date, start_time, end_time, class, subject, teacher, updated_at | [A55](#a55) | ✅ PASSED |
| `PATCH /schedules/:id` | Ubah slot | date, start_time, end_time, class_id, subject_id, teacher_id, updated_at | – | [A56](#a56) | 🟡 SEBAGIAN |
| `DELETE /schedules/:id` | Hapus slot terpilih (satu permintaan per slot) | – | – | [A57](#a57) | ⬜ BELUM DIUJI |
| `DELETE /schedules/bulk-by-date` | Hapus per tanggal | date, class_id | deleted_count | [A58](#a58) | ⬜ BELUM DIUJI |
| `POST /school-activities` | Tambah kegiatan | date, name, start_time, end_time, class_ids, all_active_classes | – | [A74](#a74) | ⬜ BELUM DIUJI |
| `POST /school-activities/from-schedules` | Jadikan kegiatan | schedule_ids, name | – | [A75](#a75) | ⬜ BELUM DIUJI |
| `GET /classes` | Pilihan filter | limit=100 | id, name | [A32](#a32) | 🟡 SEBAGIAN |
| `GET /subjects` | Pilihan filter | limit=100 | id, name, code | [A27](#a27) | 🟡 SEBAGIAN |
| `GET /teachers` | Pilihan guru | limit=100 | id, name, email | [A46](#a46) | 🟡 SEBAGIAN |

---

## 14. Pola Jadwal Mingguan

Mengelola pola jadwal per hari yang menjadi sumber jadwal harian. Filter mapel dilakukan di browser.

- **Status:** 🟡 SEBAGIAN (4 dari 5 endpoint PASSED)
- **Halaman:** `/jadwal/pola-mingguan`
- **Role:** Admin, Waka Kurikulum
- **Kode:** `features/schedule/services/patternService.ts`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /schedule-templates` | Tabel pola | limit=100, day_of_week, class_id, teacher_id, is_active | items[] | [A59](#a59) | ✅ PASSED |
| `POST /schedule-templates` | Tambah slot | day_of_week, start_time, end_time, class_id, subject_id, teacher_id, effective_from_date | – | [A61](#a61) | ⬜ BELUM DIUJI |
| `GET /schedule-templates/:id` | Dimuat saat tombol Ubah ditekan | – | day_of_week, start_time, end_time, class, subject, teacher, is_active, updated_at | [A60](#a60) | ✅ PASSED |
| `PATCH /schedule-templates/:id` | Ubah atau aktif/nonaktifkan slot | field yang berubah atau is_active, updated_at | – | [A62](#a62) | ✅ PASSED |
| `DELETE /schedule-templates/:id` | Tombol Hapus (dengan konfirmasi); jadwal mendatang yang belum terpakai ikut terhapus | – | – | [A63](#a63) | ✅ PASSED |

---

## 15. Import Jadwal

Unggah Excel, periksa hasil validasi (valid/dilewati/error), lalu simpan.

- **Status:** ⬜ BELUM DIUJI (0 dari 3 endpoint PASSED)
- **Halaman:** `/jadwal/daftar/import`
- **Role:** Admin
- **Kode:** `features/schedule-import`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /schedule-templates/template` | Unduh template | – | file | [A64](#a64) | ⬜ BELUM DIUJI |
| `POST /schedule-templates/import/preview` | Validasi file | file | import_token, valid_rows, skipped_rows, error_rows | [A65](#a65) | ⬜ BELUM DIUJI |
| `POST /schedule-templates/import/confirm` | Simpan | import_token | – | [A66](#a66) | ⬜ BELUM DIUJI |

---

## 16. Hari Libur

Mengelola libur sekolah dan menyinkronkan libur nasional.

- **Status:** 🟡 SEBAGIAN (1 dari 5 endpoint PASSED)
- **Halaman:** `/jadwal/hari-libur`
- **Role:** Admin, Waka Kurikulum (ubah); Waka Kesiswaan (lihat)
- **Kode:** `features/schedule/services/holidayService.ts`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /school-holidays` | Tabel libur | limit=100, year, month, source, is_active | items[].id, date, name, source, is_active, updated_at | [A67](#a67) | ✅ PASSED |
| `POST /school-holidays` | Tambah | date, name, source=sekolah, is_active=true | – | [A68](#a68) | ⬜ BELUM DIUJI |
| `PATCH /school-holidays/:id` | Ubah nama atau aktif/nonaktif | name atau is_active, updated_at | – | [A69](#a69) | ⬜ BELUM DIUJI |
| `DELETE /school-holidays/:id` | Hapus | – | – | [A70](#a70) | ⬜ BELUM DIUJI |
| `POST /school-holidays/sync-national` | Tombol sinkron | year | – | [A71](#a71) | ⬜ BELUM DIUJI |

---

## 17. Kegiatan Sekolah & Absensinya

Agenda kegiatan sekolah. Wali Kelas mengisi ceklis peserta kelasnya; Admin/Waka Kurikulum mengoreksi dengan alasan. Bila data berubah (409), daftar dimuat ulang. Tab Rekap Absensi menampilkan semua catatan dengan filter dan paginasi server (20 per halaman) serta unduhan Excel; tanpa tanggal, server memakai bulan berjalan.

- **Status:** 🐞 BUG (3 dari 12 endpoint PASSED)
- **Halaman:** `/kegiatan-sekolah`
- **Role:** Admin, Waka Kurikulum, Waka Kesiswaan, Wali Kelas
- **Kode:** `features/schedule/services/activityService.ts`, `components/ActivityAttendance.tsx`, `components/ActivityRecap.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /school-activities` | Daftar agenda & pilihan kegiatan | page, limit=100, date_from, date_to, class_id | id, date, name, start_time, end_time, classes[], updated_at | [A72](#a72) | 🐞 BUG ([BUG-02](#status-pengujian)) |
| `POST /school-activities` | Tambah | date, name, start_time, end_time, class_ids, all_active_classes | – | [A74](#a74) | ⬜ BELUM DIUJI |
| `GET /school-activities/:id` | Dimuat saat tombol Edit ditekan | – | name, start_time, end_time, updated_at | [A73](#a73) | ✅ PASSED |
| `PATCH /school-activities/:id` | Ubah | name, start_time, end_time, updated_at | – | [A76](#a76) | 🟡 SEBAGIAN |
| `DELETE /school-activities/:id` | Batalkan | – | – | [A77](#a77) | ⬜ BELUM DIUJI |
| `GET /classes/my/school-activities` | Pilihan kegiatan untuk Wali Kelas | start_date, end_date | activities[] | [A44](#a44) | ⬜ BELUM DIUJI |
| `GET /school-activities/:id/classes/:class_id/participants` | Daftar peserta | – | participants[] | [A78](#a78) | ⬜ BELUM DIUJI |
| `POST /school-activities/:id/classes/:class_id/attendances` | Simpan ceklis (Wali Kelas) | items[].student_id, status, note, updated_at | – | [A79](#a79) | ⬜ BELUM DIUJI |
| `POST /activity-attendances/correct` | Koreksi siswa yang belum tercatat | school_activity_id, class_id, student_id, status, note, correction_reason | – | [A82](#a82) | ⬜ BELUM DIUJI |
| `PATCH /activity-attendances/:id/correct` | Koreksi data yang ada | status, note, correction_reason, updated_at | – | [A83](#a83) | ⬜ BELUM DIUJI |
| `GET /activity-attendances` | Tab Rekap Absensi | start_date, end_date, class_id, activity_name, status, source, page, limit=20 | items[].student, class, school_activity, status, source_label, note, correction_reason; date_from, date_to, meta | [A80](#a80) | ✅ PASSED |
| `GET /activity-attendances/export` | Tombol Unduh Excel pada rekap | filter yang sama tanpa paginasi | file | [A81](#a81) | ✅ PASSED |

---

## 18. Jadwal Mengajar & Jadwal Kelas

Kalender mingguan Senin–Sabtu; hari libur ditandai. Backend membatasi jadwal sesuai role.

- **Status:** ✅ PASSED (1 dari 1 endpoint PASSED)
- **Halaman:** `/jadwal-mengajar`, `/jadwal-kelas`
- **Role:** Guru Mapel; Wali Kelas, Siswa Inti, Siswa
- **Kode:** `features/schedule/services/teachingService.ts`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /schedules` | Isi kalender | date_from, date_to (6 hari), limit=100 | items[], holidays[].date, name | [A54](#a54) | ✅ PASSED |

---

## 19. Kehadiran Guru (Admin)

Rekap kehadiran guru digabung dengan jadwal, sehingga slot tanpa catatan muncul sebagai “Belum Tercatat”. Filter guru, kelas, status, dan tanggal dikirim ke server; karena digabung, paginasi dilakukan di browser.

- **Status:** 🟡 SEBAGIAN (2 dari 9 endpoint PASSED)
- **Halaman:** `/kehadiran-guru`
- **Role:** Admin, Waka Kurikulum
- **Kode:** `features/teacher-attendance/pages/AdminAttendancePage.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /teacher-attendance` | Data kehadiran | page, limit=100, date_from, date_to, teacher_id, class_id, status | items[], date_from, date_to, meta.total_pages | [A87](#a87) | ✅ PASSED |
| `GET /schedules` | Slot yang belum tercatat | type=pelajaran, limit=100, page, date_from, date_to, teacher_id, class_id | items[], meta.total_pages | [A54](#a54) | ✅ PASSED |
| `GET /teacher-attendance/:id` | Panel detail | – | seluruh detail | [A88](#a88) | ⬜ BELUM DIUJI |
| `PATCH /teacher-attendance/:id/keterangan` | Simpan keterangan | keterangan, updated_at | updated_at | [A90](#a90) | ⬜ BELUM DIUJI |
| `PATCH /teacher-attendance/:id/correct` | Koreksi status | status, correction_reason, confirmed_teacher_id, updated_at | – | [A91](#a91) | ⬜ BELUM DIUJI |
| `POST /teacher-attendance/manual` | Catat slot yang belum tercatat | schedule_id, status, correction_reason, confirmed_teacher_id | – | [A89](#a89) | ⬜ BELUM DIUJI |
| `GET /teacher-attendance/export` | Unduh Excel | date_from, date_to, teacher_id, class_id, status | file | [A92](#a92) | ⬜ BELUM DIUJI |
| `GET /teachers` | Pilihan guru | page, limit=100 | id, name | [A46](#a46) | 🟡 SEBAGIAN |
| `GET /classes` | Pilihan kelas | page, limit=100 | id, name | [A32](#a32) | 🟡 SEBAGIAN |

---

## 20. Konfirmasi Kehadiran Guru

Guru memindai QR atau memasukkan kode cadangan, lalu melihat riwayatnya dengan paginasi server (10 per halaman).

- **Status:** 🟡 SEBAGIAN (1 dari 3 endpoint PASSED)
- **Halaman:** `/kehadiran`, `/kehadiran-guru/scan`, `/kehadiran-guru/kode-cadangan`, `/kehadiran-guru/riwayat`
- **Role:** Guru Mapel
- **Kode:** `features/teacher-attendance`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `POST /teacher-attendance/confirm` | Scan QR / kode cadangan | qr_token atau backup_code | status berhasil | [A86](#a86) | ⬜ BELUM DIUJI |
| `GET /teacher-attendance` | Riwayat | page, limit=10, filter tanggal | items[], meta.total, meta.total_pages | [A87](#a87) | ✅ PASSED |
| `GET /teacher-attendance/export` | Unduh riwayat | filter tanggal | file | [A92](#a92) | ⬜ BELUM DIUJI |

---

## 21. Generate QR

Menampilkan jadwal yang sedang berlangsung dan membuat QR/kode cadangan (berlaku 30 detik).

- **Status:** ⬜ BELUM DIUJI (0 dari 2 endpoint PASSED)
- **Halaman:** `/generate-qr`, `/kehadiran-guru/konfirmasi`
- **Role:** Wali Kelas, Siswa Inti
- **Kode:** `features/teacher-attendance/pages/ConfirmPage.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /teacher-attendance/qr/active-schedule` | Info jadwal aktif | – | schedule, status, confirmed_teacher.name | [A84](#a84) | ⬜ BELUM DIUJI |
| `POST /teacher-attendance/qr/generate` | Buat QR | schedule_id | qr_token, backup_code, expires_at, schedule | [A85](#a85) | ⬜ BELUM DIUJI |

---

## 22. Ceklis & Daftar Absensi Siswa

Guru mengisi ceklis per jadwal; Wali Kelas memakai mode fallback. Daftar dan rekap memakai filter kelas/tanggal dan paginasi server, serta dapat diekspor.

- **Status:** 🟡 SEBAGIAN (0 dari 8 endpoint PASSED)
- **Halaman:** `/attendance/checklist/:scheduleId`, `/absensi-kelas`, `/absensi-siswa`, `/attendance`, `/attendance/recap`
- **Role:** Guru Mapel, Wali Kelas (ceklis); Admin, Waka, Guru, Wali (daftar & rekap)
- **Kode:** `features/student-attendance`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /schedules/:id/attendance-form` | Form ceklis | – | data jadwal, daftar siswa & status awal | [A93](#a93) | ⬜ BELUM DIUJI |
| `POST /schedules/:id/attendances` | Simpan ceklis guru | daftar siswa + status | hasil simpan | [A94](#a94) | ⬜ BELUM DIUJI |
| `POST /schedules/:id/attendances/fallback` | Simpan ceklis Wali Kelas | daftar siswa + status | hasil simpan | [A95](#a95) | ⬜ BELUM DIUJI |
| `GET /attendances` | Tabel absensi | page, limit, class_id, tanggal, status | items[], summary, meta.total | [A96](#a96) | 🟡 SEBAGIAN |
| `PATCH /attendances/:id` | Ubah status | status, catatan, updated_at | baris terbaru | [A100](#a100) | ⬜ BELUM DIUJI |
| `GET /attendances/recap` | Rekap per siswa | page, limit, class_id, tanggal | items[], meta.total | [A97](#a97) | 🟡 SEBAGIAN |
| `GET /attendances/export` | Unduh Excel | class_id, tanggal | file | [A98](#a98) | ⬜ BELUM DIUJI |
| `GET /classes` | Pilihan kelas | limit=100 | id, name | [A32](#a32) | 🟡 SEBAGIAN |

---

## 23. Peringatan Alpha

Daftar siswa yang jumlah hari alpha-nya mencapai 3, 5, atau 9 hari pada tahun ajaran aktif. Penggaris hari di atas tabel menampilkan jumlah siswa per ambang sekaligus menjadi filter. Backend juga mengizinkan siswa melihat peringatannya sendiri, tetapi belum ada tampilannya.

- **Status:** 🐞 BUG (0 dari 2 endpoint PASSED)
- **Halaman:** `/peringatan-alpha`
- **Role:** Admin, Waka Kurikulum, Waka Kesiswaan; Wali Kelas (kelasnya)
- **Kode:** `features/student-attendance/pages/AlphaWarningsPage.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /attendances/alpha-warnings` | Tabel siswa dan jumlah per ambang (limit=1, dibaca dari meta.total) | threshold, academic_year_id, class_id, page, limit=20 | items[].student, threshold, triggered_at; meta.total, meta.total_pages | [A99](#a99) | 🐞 BUG ([BUG-01](#status-pengujian)) |
| `GET /classes` | Nama kelas dan pilihan kelas | page, limit=100 | id, name, academic_year | [A32](#a32) | 🟡 SEBAGIAN |

---

## 24. Riwayat Absensi & Izin Siswa

Siswa melihat absensinya, mengajukan izin/sakit dengan bukti (sebelum 09.00 WIB), dan memantau statusnya. Tautan bukti dibuka dari `/uploads/...` di server API.

- **Status:** 🟡 SEBAGIAN (1 dari 3 endpoint PASSED)
- **Halaman:** `/my-attendance`, `/riwayat-absensi`, `/leave-requests/new`, `/izin-sakit`, `/leave-requests/status`
- **Role:** Siswa, Siswa Inti
- **Kode:** `features/student-attendance`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /attendances` | Riwayat absensi sendiri | page, limit, tanggal | items[], summary, meta.total | [A96](#a96) | 🟡 SEBAGIAN |
| `POST /leave-requests` | Kirim pengajuan | type, date, reason, evidence_file | pengajuan baru | [A101](#a101) | ⬜ BELUM DIUJI |
| `GET /leave-requests` | Status pengajuan (paginasi server) | page, limit | items[].type, date, status, evidence_file_url; meta.total | [A102](#a102) | ✅ PASSED |

---

## 25. Tinjau Izin

Menyetujui atau menolak pengajuan siswa di kelasnya dan melihat ringkasan hari ini.

- **Status:** 🐞 BUG (0 dari 4 endpoint PASSED)
- **Halaman:** `/leave-requests/review`, `/tinjau-izin`
- **Role:** Wali Kelas
- **Kode:** `features/student-attendance/pages/LeaveRequestReviewPage.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /leave-requests` | Daftar pengajuan | page, limit, status | items[], meta.total | [A102](#a102) | 🐞 BUG ([BUG-01](#status-pengujian)) |
| `GET /classes/my/leave-summary` | Ringkasan hari ini | date | ringkasan kelas | [A45](#a45) | 🐞 BUG ([BUG-01](#status-pengujian)) |
| `PATCH /leave-requests/:id/approve` | Setujui | – | status terbaru | [A103](#a103) | ⬜ BELUM DIUJI |
| `PATCH /leave-requests/:id/reject` | Tolak | – | status terbaru | [A104](#a104) | ⬜ BELUM DIUJI |

---

## 26. Surat Pulang & Dispensasi

Siswa Inti mengunggah surat untuk teman sekelas yang dipilih dari daftar anggota.

- **Status:** 🐞 BUG (1 dari 3 endpoint PASSED)
- **Halaman:** `/permission-letters`, `/unggah-surat`
- **Role:** Siswa Inti (unggah); staf, guru, wali (lihat)
- **Kode:** `features/student-attendance/pages/PermissionLetterPage.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /permission-letters` | Daftar surat | page, limit, filter | items[], meta.total | [A106](#a106) | 🐞 BUG ([BUG-01](#status-pengujian)) |
| `POST /permission-letters` | Unggah | student_id, type, letter_date, evidence_file, note | surat baru | [A105](#a105) | ⬜ BELUM DIUJI |
| `GET /classes/:id/members` | Pilihan siswa | – | members[].student_id, name | [A39](#a39) | ✅ PASSED |

---

## 27. Jurnal Mengajar

Guru mengisi jurnal di hari yang sama. Admin mengisi manual atau mengoreksi dengan alasan. Filter dan paginasi (10 per halaman) dikerjakan server; rekap per guru memuat semua halaman lalu mengelompokkannya di browser.

- **Status:** 🟡 SEBAGIAN (2 dari 7 endpoint PASSED)
- **Halaman:** `/jurnal-mengajar`, `/kelola-jurnal`, `/rekap-jurnal`
- **Role:** Guru Mapel; Admin; Waka Kurikulum & Admin (rekap)
- **Kode:** `features/reporting/Journals.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /journals` | Daftar & rekap | date_from, date_to, is_filled, teacher_id, class_id, subject_id, page, limit | items[], meta.total, meta.total_pages | [A107](#a107) | ✅ PASSED |
| `POST /schedules/:id/journal` | Guru mengisi | materi, deskripsi_kegiatan | – | [A108](#a108) | ⬜ BELUM DIUJI |
| `PATCH /journals/:id` | Guru mengubah | materi, deskripsi_kegiatan, updated_at | – | [A109](#a109) | ⬜ BELUM DIUJI |
| `POST /schedules/:id/journal/admin-fill` | Admin mengisi manual | materi, deskripsi_kegiatan, correction_reason | – | [A110](#a110) | ⬜ BELUM DIUJI |
| `PATCH /journals/:id/correct` | Admin mengoreksi | materi, deskripsi_kegiatan, correction_reason, updated_at | – | [A111](#a111) | ⬜ BELUM DIUJI |
| `GET /journals/export` | Unduh Excel | filter yang sama tanpa paginasi | file | [A112](#a112) | ⬜ BELUM DIUJI |
| `GET /journals/:id/pdf` | Unduh PDF satu jurnal | – | file | [A113](#a113) | ✅ PASSED |

---

## 28. Rekap Terpadu

Rekap angka per domain untuk rentang tanggal maksimal 1 tahun, export Excel, dan riwayat export. Export besar diproses di latar belakang lalu diunduh dari riwayat.

- **Status:** 🟡 SEBAGIAN (2 dari 9 endpoint PASSED)
- **Halaman:** `/rekap-terpadu`, `/rekap`, `/rekap-kelas`
- **Role:** Admin & Waka; Guru Mapel; Wali Kelas
- **Kode:** `features/reporting/Reports.tsx`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /reports/summary` | Rekap sekolah | start_date, end_date, class_id, subject_id, student_id | tiap domain | [A118](#a118) | ⬜ BELUM DIUJI |
| `GET /reports/my-summary` | Rekap guru | sama | student_attendance, my_journals | [A120](#a120) | ⬜ BELUM DIUJI |
| `GET /reports/class-summary` | Rekap kelas | sama | lesson_attendance, activity_attendance | [A122](#a122) | ⬜ BELUM DIUJI |
| `POST /reports/export` | Export rekap sekolah | start_date, end_date, class_id, student_id, subject_id | file atau job | [A119](#a119) | ⬜ BELUM DIUJI |
| `POST /reports/my-summary/export` | Export rekap guru | sama | file atau job | [A121](#a121) | ⬜ BELUM DIUJI |
| `POST /reports/class-summary/export` | Export rekap kelas | sama | file atau job | [A123](#a123) | ⬜ BELUM DIUJI |
| `GET /reports/export` | Riwayat export | – | items[].id, status, created_at, is_expired, platform_scope | [A124](#a124) | ✅ PASSED |
| `GET /reports/export/:job_id` | Memantau export yang masih diproses setiap 4 detik selama riwayat terbuka | – | status, download_url, is_expired | [A125](#a125) | ✅ PASSED |
| `GET /reports/export/:job_id/download` | Unduh hasil | – | file | [A126](#a126) | ⬜ BELUM DIUJI |

---

## 29. Migrasi Tahun Ajaran

Menampilkan dampak migrasi, meminta nama kelas/tahun bila perlu, menjalankan migrasi, dan menampilkan riwayat.

- **Status:** ⬜ BELUM DIUJI (0 dari 4 endpoint PASSED)
- **Halaman:** `/migrasi-tahun-ajaran`, `/riwayat-migrasi`, `/migrasi`
- **Role:** Waka Kurikulum (jalankan); Admin (riwayat)
- **Kode:** `features/migration`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /academic-year-migration/preview` | Pratinjau | – | migration_type, impact, class_mappings, cooldown_warning, requires_manual_year_name | [A114](#a114) | ⬜ BELUM DIUJI |
| `POST /academic-year-migration/run` | Jalankan | new_academic_year_name, class_name_overrides, confirm_cooldown_override | hasil migrasi | [A115](#a115) | ⬜ BELUM DIUJI |
| `GET /academic-year-migration/history` | Riwayat | page, limit | items[], meta | [A116](#a116) | ⬜ BELUM DIUJI |
| `GET /academic-year-migration/history/:id` | Detail riwayat | – | detail | [A117](#a117) | ⬜ BELUM DIUJI |

---

## 30. Log Aktivitas

Audit perubahan data. Filter kategori dikirim sebagai `epic_source` dengan paginasi server (10 per halaman). Filter pelaku/tanggal belum ada di backend, jadi frontend memuat log 100 per halaman lalu menyaringnya di browser.

- **Status:** ✅ PASSED (3 dari 3 endpoint PASSED)
- **Halaman:** `/log-aktivitas`
- **Role:** Admin
- **Kode:** `features/activity-log`

| Endpoint | Dipakai untuk | Yang dikirim | Field respons yang dipakai | Respons | Status |
|---|---|---|---|---|---|
| `GET /activity-logs` | Tabel log | epic_source, page, limit | items[].created_at, event_code, epic_source, actor_*, target_description, payload; meta.total | [A132](#a132) | ✅ PASSED |
| `GET /activity-logs/:id` | Panel detail log | – | created_at, event_code, epic_source, actor_*, target_description, payload | [A133](#a133) | ✅ PASSED |
| `GET /users` | Pilihan pelaku | page, limit=100, include_archived | id, name | [A15](#a15) | ✅ PASSED |

---

## A. Bentuk respons

Nilai pada contoh hanya ilustrasi; yang penting nama dan tipe field-nya.

<a id="a1"></a>

### A1. POST /auth/register

Siswa membuat akun sendiri dengan NISN. Role awal `siswa`, belum punya kelas.

Status: ⬜ BELUM DIUJI

Dipakai di: Login & Registrasi

**Respons sukses:** **201** `AUTH_REGISTER_SUCCESS`

```json
{
  "success": true,
  "code": "AUTH_REGISTER_SUCCESS",
  "message": "Registrasi berhasil",
  "data": {
    "id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "username": "...",
    "nisn": "0012345678",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "roles": [
      "guru_mapel"
    ]
  }
}
```

Bisa tidak ada bila kosong: `username`, `nisn`, `avatar_url`

<a id="a2"></a>

### A2. POST /auth/login

Masuk dengan email atau username + password; menghasilkan access token dan refresh token.

Status: ⬜ BELUM DIUJI

Dipakai di: Login & Registrasi

**Respons sukses:** **200** `AUTH_LOGIN_SUCCESS`

```json
{
  "success": true,
  "code": "AUTH_LOGIN_SUCCESS",
  "message": "Login berhasil",
  "data": {
    "user": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "username": "...",
      "nisn": "0012345678",
      "avatar_url": "/uploads/leave_requests/contoh.pdf",
      "is_active": true,
      "roles": [
        "guru_mapel"
      ]
    },
    "access_token": "...",
    "refresh_token": "...",
    "token_type": "Bearer",
    "expires_in": 1
  }
}
```

Bisa tidak ada bila kosong: `user.username`, `user.nisn`, `user.avatar_url`

<a id="a3"></a>

### A3. POST /auth/google

Masuk memakai Google ID token. Jika email belum terdaftar dan `nisn` diisi, akun siswa langsung dibuat.

Status: ⬜ BELUM DIUJI

Dipakai di: Login & Registrasi

**Respons sukses:** **200** `AUTH_GOOGLE_SUCCESS`

```json
{
  "success": true,
  "code": "AUTH_GOOGLE_SUCCESS",
  "message": "Login Google berhasil",
  "data": {
    "user": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "username": "...",
      "nisn": "0012345678",
      "avatar_url": "/uploads/leave_requests/contoh.pdf",
      "is_active": true,
      "roles": [
        "guru_mapel"
      ]
    },
    "access_token": "...",
    "refresh_token": "...",
    "token_type": "Bearer",
    "expires_in": 1
  }
}
```

Bisa tidak ada bila kosong: `user.username`, `user.nisn`, `user.avatar_url`

<a id="a4"></a>

### A4. POST /auth/refresh

Menukar refresh token dengan pasangan token baru saat access token kedaluwarsa.

Status: ⬜ BELUM DIUJI

Dipakai di: Login & Registrasi

**Respons sukses:** **200** `AUTH_REFRESH_SUCCESS`

```json
{
  "success": true,
  "code": "AUTH_REFRESH_SUCCESS",
  "message": "Token berhasil diperbarui",
  "data": {
    "user": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "username": "...",
      "nisn": "0012345678",
      "avatar_url": "/uploads/leave_requests/contoh.pdf",
      "is_active": true,
      "roles": [
        "guru_mapel"
      ]
    },
    "access_token": "...",
    "refresh_token": "...",
    "token_type": "Bearer",
    "expires_in": 1
  }
}
```

Bisa tidak ada bila kosong: `user.username`, `user.nisn`, `user.avatar_url`

<a id="a5"></a>

### A5. GET /auth/me

Mengambil profil, role, dan ringkasan siswa dari pengguna yang sedang login.

Status: ✅ PASSED

Dipakai di: Login & Registrasi

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Profil pengguna berhasil dimuat",
  "data": {
    "id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "username": "...",
    "nisn": "0012345678",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "roles": [
      "guru_mapel"
    ],
    "student": {
      "nisn": "0012345678",
      "class_id": 1,
      "siswa_inti_position": "..."
    }
  }
}
```

Bisa bernilai `null`: `student.class_id`, `student.siswa_inti_position`

Bisa tidak ada bila kosong: `username`, `nisn`, `avatar_url`, `student`

<a id="a6"></a>

### A6. POST /auth/logout

Mencabut sesi milik refresh token yang dikirim.

Status: ⬜ BELUM DIUJI

Dipakai di: Login & Registrasi

**Respons sukses:** **200** `AUTH_LOGOUT_SUCCESS`

```json
{
  "success": true,
  "code": "AUTH_LOGOUT_SUCCESS",
  "message": "Logout berhasil"
}
```

<a id="a7"></a>

### A7. POST /auth/logout-all

Mencabut seluruh sesi pengguna.

Status: ⬜ BELUM DIUJI

Dipakai di: Login & Registrasi

**Respons sukses:** **200** `AUTH_LOGOUT_SUCCESS`

```json
{
  "success": true,
  "code": "AUTH_LOGOUT_SUCCESS",
  "message": "Semua sesi berhasil dihentikan",
  "data": {
    "revoked_sessions": 3
  }
}
```

<a id="a8"></a>

### A8. POST /auth/forgot-password

Mengirim kode OTP reset ke email. Endpoint yang sama dipakai untuk kirim ulang.

Status: ⬜ BELUM DIUJI

Dipakai di: Lupa & Ganti Password

**Respons sukses:** **200** `OTP_REQUESTED`

```json
{
  "success": true,
  "code": "OTP_REQUESTED",
  "message": "Jika email terdaftar, kode OTP telah dikirim",
  "data": {
    "attempts_remaining": 1,
    "expires_at": "2026-07-14T07:05:00+07:00",
    "resend_after_seconds": 1
  }
}
```

<a id="a9"></a>

### A9. POST /auth/forgot-password/verify-otp

Memeriksa OTP dan memberi `reset_token` sekali pakai.

Status: ⬜ BELUM DIUJI

Dipakai di: Lupa & Ganti Password

**Respons sukses:** **200** `OTP_VERIFIED`

```json
{
  "success": true,
  "code": "OTP_VERIFIED",
  "message": "Kode OTP valid. Silakan buat kata sandi baru.",
  "data": {
    "reset_token": "...",
    "expires_at": "2026-07-14T07:05:00+07:00",
    "attempts_remaining": 1
  }
}
```

<a id="a10"></a>

### A10. POST /auth/forgot-password/reset

Menyimpan password baru memakai `reset_token`; semua sesi dihentikan.

Status: ⬜ BELUM DIUJI

Dipakai di: Lupa & Ganti Password

**Respons sukses:** **200** `AUTH_PASSWORD_CHANGED`

```json
{
  "success": true,
  "code": "AUTH_PASSWORD_CHANGED",
  "message": "Password berhasil direset. Semua sesi dihentikan, silakan login ulang."
}
```

<a id="a11"></a>

### A11. POST /auth/change-password/request

Mengirim OTP ke email pengguna yang sedang login. Tanpa body.

Status: ⬜ BELUM DIUJI

Dipakai di: Lupa & Ganti Password

**Respons sukses:** **200** `OTP_REQUESTED`

```json
{
  "success": true,
  "code": "OTP_REQUESTED",
  "message": "Kode OTP telah dikirim ke email Anda",
  "data": {
    "attempts_remaining": 1,
    "expires_at": "2026-07-14T07:05:00+07:00",
    "resend_after_seconds": 1
  }
}
```

<a id="a12"></a>

### A12. POST /auth/change-password/verify-otp

Memeriksa OTP dan memberi `reset_token`.

Status: ⬜ BELUM DIUJI

Dipakai di: Lupa & Ganti Password

**Respons sukses:** **200** `OTP_VERIFIED`

```json
{
  "success": true,
  "code": "OTP_VERIFIED",
  "message": "Kode OTP valid. Silakan buat kata sandi baru.",
  "data": {
    "reset_token": "...",
    "expires_at": "2026-07-14T07:05:00+07:00",
    "attempts_remaining": 1
  }
}
```

<a id="a13"></a>

### A13. POST /auth/change-password/confirm

Menyimpan password baru; sesi di perangkat lain dihentikan.

Status: ⬜ BELUM DIUJI

Dipakai di: Lupa & Ganti Password

**Respons sukses:** **200** `AUTH_PASSWORD_CHANGED`

```json
{
  "success": true,
  "code": "AUTH_PASSWORD_CHANGED",
  "message": "Password berhasil diubah. Sesi pada perangkat lain telah dihentikan."
}
```

<a id="a14"></a>

### A14. GET /roles

Master role untuk pilihan saat memberi role ke akun.

Status: ✅ PASSED

Dipakai di: Manajemen Akun

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar role berhasil diambil",
  "data": {
    "roles": [
      {
        "id": 1,
        "name": "Nama",
        "label": "...",
        "category": "...",
        "assignable": true,
        "description": "..."
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `roles[].description`

<a id="a15"></a>

### A15. GET /users

Tabel akun dengan pencarian, filter, dan paginasi.

Status: ✅ PASSED

Dipakai di: Manajemen Akun, Log Aktivitas

**Respons sukses:** **200** `USER_LIST`

```json
{
  "success": true,
  "code": "USER_LIST",
  "message": "Daftar akun berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nisn": "0012345678",
        "avatar_url": "/uploads/leave_requests/contoh.pdf",
        "is_active": true,
        "inactive_reason": "...",
        "deactivation_reason": "...",
        "deactivated_at": "2026-07-14T07:05:00+07:00",
        "archived": true,
        "archived_at": "2026-07-14T07:05:00+07:00",
        "created_at": "2026-07-14T07:05:00+07:00",
        "updated_at": "2026-07-14T07:05:00+07:00",
        "roles": [
          {
            "id": 1,
            "name": "Nama",
            "label": "...",
            "category": "...",
            "assignable": true,
            "description": "..."
          }
        ]
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].nisn`, `items[].avatar_url`, `items[].inactive_reason`, `items[].deactivation_reason`, `items[].deactivated_at`, `items[].archived_at`

<a id="a16"></a>

### A16. GET /users/:id

Detail satu akun beserta role-nya.

Status: ✅ PASSED

Dipakai di: Manajemen Akun

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail akun berhasil diambil",
  "data": {
    "id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "nisn": "0012345678",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "inactive_reason": "...",
    "deactivation_reason": "...",
    "deactivated_at": "2026-07-14T07:05:00+07:00",
    "archived": true,
    "archived_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "roles": [
      {
        "id": 1,
        "name": "Nama",
        "label": "...",
        "category": "...",
        "assignable": true,
        "description": "..."
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `nisn`, `avatar_url`, `inactive_reason`, `deactivation_reason`, `deactivated_at`, `archived_at`, `roles[].description`

<a id="a17"></a>

### A17. POST /users

Admin membuat akun staf baru dan memberi role.

Status: ⬜ BELUM DIUJI

Dipakai di: Manajemen Akun

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Akun berhasil dibuat",
  "data": {
    "id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "nisn": "0012345678",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "inactive_reason": "...",
    "deactivation_reason": "...",
    "deactivated_at": "2026-07-14T07:05:00+07:00",
    "archived": true,
    "archived_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "roles": [
      {
        "id": 1,
        "name": "Nama",
        "label": "...",
        "category": "...",
        "assignable": true,
        "description": "..."
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `nisn`, `avatar_url`, `inactive_reason`, `deactivation_reason`, `deactivated_at`, `archived_at`, `roles[].description`

<a id="a18"></a>

### A18. PATCH /users/:id

Mengubah nama/email akun staf.

Status: ✅ PASSED

Dipakai di: Manajemen Akun

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Akun berhasil diperbarui",
  "data": {
    "id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "nisn": "0012345678",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "inactive_reason": "...",
    "deactivation_reason": "...",
    "deactivated_at": "2026-07-14T07:05:00+07:00",
    "archived": true,
    "archived_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "roles": [
      {
        "id": 1,
        "name": "Nama",
        "label": "...",
        "category": "...",
        "assignable": true,
        "description": "..."
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `nisn`, `avatar_url`, `inactive_reason`, `deactivation_reason`, `deactivated_at`, `archived_at`, `roles[].description`

<a id="a19"></a>

### A19. PATCH /users/:id/status

Mengubah status akun; sertakan alasan saat menonaktifkan.

Status: ⬜ BELUM DIUJI

Dipakai di: Manajemen Akun

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Status akun berhasil diperbarui",
  "data": {
    "id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "nisn": "0012345678",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "inactive_reason": "...",
    "deactivation_reason": "...",
    "deactivated_at": "2026-07-14T07:05:00+07:00",
    "archived": true,
    "archived_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "roles": [
      {
        "id": 1,
        "name": "Nama",
        "label": "...",
        "category": "...",
        "assignable": true,
        "description": "..."
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `nisn`, `avatar_url`, `inactive_reason`, `deactivation_reason`, `deactivated_at`, `archived_at`, `roles[].description`

<a id="a20"></a>

### A20. PUT /users/:id/roles

Mengganti seluruh role yang bisa diberikan. Role terkunci tetap dipertahankan.

Status: ⬜ BELUM DIUJI

Dipakai di: Manajemen Akun

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Role akun berhasil diperbarui",
  "data": {
    "id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "nisn": "0012345678",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "inactive_reason": "...",
    "deactivation_reason": "...",
    "deactivated_at": "2026-07-14T07:05:00+07:00",
    "archived": true,
    "archived_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "roles": [
      {
        "id": 1,
        "name": "Nama",
        "label": "...",
        "category": "...",
        "assignable": true,
        "description": "..."
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `nisn`, `avatar_url`, `inactive_reason`, `deactivation_reason`, `deactivated_at`, `archived_at`, `roles[].description`

<a id="a21"></a>

### A21. DELETE /users/:id

Menghapus akun staf yang belum punya riwayat data.

Status: ⬜ BELUM DIUJI

Dipakai di: Manajemen Akun

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Akun berhasil dihapus"
}
```

<a id="a22"></a>

### A22. GET /academic-years

Tabel dan pilihan tahun ajaran.

Status: 🟡 SEBAGIAN

Dipakai di: Data Master: Tahun Ajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar tahun ajaran berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "name": "Nama",
        "semester": 1,
        "start_date": "2026-07-14",
        "end_date": "2026-07-14",
        "is_active": true,
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].end_date`

<a id="a23"></a>

### A23. GET /academic-years/:id

Detail satu tahun ajaran.

Status: ✅ PASSED

Dipakai di: Data Master: Tahun Ajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail tahun ajaran berhasil diambil",
  "data": {
    "id": 1,
    "name": "Nama",
    "semester": 1,
    "start_date": "2026-07-14",
    "end_date": "2026-07-14",
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `end_date`

<a id="a24"></a>

### A24. POST /academic-years

Membuat tahun ajaran baru secara manual.

Status: ⬜ BELUM DIUJI

Dipakai di: Data Master: Tahun Ajaran

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Tahun ajaran berhasil dibuat",
  "data": {
    "id": 1,
    "name": "Nama",
    "semester": 1,
    "start_date": "2026-07-14",
    "end_date": "2026-07-14",
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `end_date`

<a id="a25"></a>

### A25. PATCH /academic-years/:id

Mengubah nama, tanggal, semester, atau status aktif.

Status: ✅ PASSED

Dipakai di: Data Master: Tahun Ajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Tahun ajaran berhasil diperbarui",
  "data": {
    "id": 1,
    "name": "Nama",
    "semester": 1,
    "start_date": "2026-07-14",
    "end_date": "2026-07-14",
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `end_date`

<a id="a26"></a>

### A26. DELETE /academic-years/:id

Menghapus tahun ajaran yang belum dipakai kelas.

Status: ⬜ BELUM DIUJI

Dipakai di: Data Master: Tahun Ajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Tahun ajaran berhasil dihapus"
}
```

<a id="a27"></a>

### A27. GET /subjects

Tabel dan pilihan mapel.

Status: 🟡 SEBAGIAN

Dipakai di: Data Master: Mata Pelajaran, Daftar Jadwal

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar mata pelajaran berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true,
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

<a id="a28"></a>

### A28. GET /subjects/:id

Detail satu mapel.

Status: ✅ PASSED

Dipakai di: Data Master: Mata Pelajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail mata pelajaran berhasil diambil",
  "data": {
    "id": 1,
    "code": "MTK",
    "name": "Nama",
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

<a id="a29"></a>

### A29. POST /subjects

Membuat mapel baru.

Status: ⬜ BELUM DIUJI

Dipakai di: Data Master: Mata Pelajaran

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Mata pelajaran berhasil dibuat",
  "data": {
    "id": 1,
    "code": "MTK",
    "name": "Nama",
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

<a id="a30"></a>

### A30. PATCH /subjects/:id

Mengubah atau menonaktifkan mapel.

Status: ✅ PASSED

Dipakai di: Data Master: Mata Pelajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Mata pelajaran berhasil diperbarui",
  "data": {
    "id": 1,
    "code": "MTK",
    "name": "Nama",
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

<a id="a31"></a>

### A31. DELETE /subjects/:id

Menghapus mapel yang belum digunakan.

Status: ⬜ BELUM DIUJI

Dipakai di: Data Master: Mata Pelajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Mata pelajaran berhasil dihapus"
}
```

<a id="a32"></a>

### A32. GET /classes

Daftar kelas sesuai cakupan role pemanggil.

Status: 🟡 SEBAGIAN

Dipakai di: Data Master: Kelas, Manajemen Wali Kelas, Daftar Jadwal, Kehadiran Guru (Admin), Ceklis & Daftar Absensi Siswa, Peringatan Alpha

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar kelas berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "academic_year_id": 1,
        "academic_year": {
          "id": 1,
          "name": "Nama",
          "semester": 1,
          "is_active": true
        },
        "wali_kelas_user_id": 1,
        "wali_kelas": {
          "id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id"
        },
        "is_active": true,
        "student_count": 1,
        "students": [
          {
            "id": 1,
            "user_id": 1,
            "name": "Nama",
            "email": "nama@sekolah.sch.id",
            "nisn": "0012345678",
            "siswa_inti_position": "...",
            "is_active": true
          }
        ],
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].wali_kelas_user_id`

Bisa tidak ada bila kosong: `items[].academic_year`, `items[].wali_kelas`, `items[].students`

<a id="a33"></a>

### A33. GET /classes/:id

Detail kelas beserta wali kelas dan siswa.

Status: ✅ PASSED

Dipakai di: Data Master: Kelas

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail kelas berhasil diambil",
  "data": {
    "id": 1,
    "name": "Nama",
    "grade_level": 10,
    "academic_year_id": 1,
    "academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1,
      "is_active": true
    },
    "wali_kelas_user_id": 1,
    "wali_kelas": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "is_active": true,
    "student_count": 1,
    "students": [
      {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nisn": "0012345678",
        "siswa_inti_position": "...",
        "is_active": true
      }
    ],
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `wali_kelas_user_id`

Bisa tidak ada bila kosong: `academic_year`, `wali_kelas`, `students`, `students[].email`, `students[].nisn`, `students[].siswa_inti_position`

<a id="a34"></a>

### A34. POST /classes

Membuat kelas pada suatu tahun ajaran.

Status: ⬜ BELUM DIUJI

Dipakai di: Data Master: Kelas

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Kelas berhasil dibuat",
  "data": {
    "id": 1,
    "name": "Nama",
    "grade_level": 10,
    "academic_year_id": 1,
    "academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1,
      "is_active": true
    },
    "wali_kelas_user_id": 1,
    "wali_kelas": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "is_active": true,
    "student_count": 1,
    "students": [
      {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nisn": "0012345678",
        "siswa_inti_position": "...",
        "is_active": true
      }
    ],
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `wali_kelas_user_id`

Bisa tidak ada bila kosong: `academic_year`, `wali_kelas`, `students`, `students[].email`, `students[].nisn`, `students[].siswa_inti_position`

<a id="a35"></a>

### A35. PATCH /classes/:id

Mengubah atau menonaktifkan kelas.

Status: ✅ PASSED

Dipakai di: Data Master: Kelas

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Kelas berhasil diperbarui",
  "data": {
    "id": 1,
    "name": "Nama",
    "grade_level": 10,
    "academic_year_id": 1,
    "academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1,
      "is_active": true
    },
    "wali_kelas_user_id": 1,
    "wali_kelas": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "is_active": true,
    "student_count": 1,
    "students": [
      {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nisn": "0012345678",
        "siswa_inti_position": "...",
        "is_active": true
      }
    ],
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `wali_kelas_user_id`

Bisa tidak ada bila kosong: `academic_year`, `wali_kelas`, `students`, `students[].email`, `students[].nisn`, `students[].siswa_inti_position`

<a id="a36"></a>

### A36. DELETE /classes/:id

Menghapus kelas tanpa siswa dan jadwal.

Status: ⬜ BELUM DIUJI

Dipakai di: Data Master: Kelas

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Kelas berhasil dihapus"
}
```

<a id="a37"></a>

### A37. GET /classes/wali-kelas

Daftar kelas beserta wali kelas dan kelengkapan Siswa Inti.

Status: ✅ PASSED

Dipakai di: Manajemen Wali Kelas

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar monitoring Wali Kelas berhasil diambil",
  "data": {
    "items": [
      {
        "class_id": 1,
        "class_name": "...",
        "grade_level": 10,
        "academic_year_id": 1,
        "is_active": true,
        "wali_kelas_user_id": 1,
        "wali_kelas": {
          "id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id"
        },
        "student_count": 1,
        "siswa_inti_count": 1,
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ]
  }
}
```

Bisa bernilai `null`: `wali_kelas_user_id`, `wali_kelas`

<a id="a38"></a>

### A38. PATCH /classes/:id/wali-kelas

Admin menetapkan wali kelas; kirim `wali_kelas_user_id: null` untuk mencabut.

Status: ⬜ BELUM DIUJI

Dipakai di: Manajemen Wali Kelas

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Wali Kelas berhasil diperbarui",
  "data": {
    "id": 1,
    "name": "Nama",
    "grade_level": 10,
    "academic_year_id": 1,
    "academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1,
      "is_active": true
    },
    "wali_kelas_user_id": 1,
    "wali_kelas": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "is_active": true,
    "student_count": 1,
    "students": [
      {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nisn": "0012345678",
        "siswa_inti_position": "...",
        "is_active": true
      }
    ],
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `wali_kelas_user_id`

Bisa tidak ada bila kosong: `academic_year`, `wali_kelas`, `students`, `students[].email`, `students[].nisn`, `students[].siswa_inti_position`

<a id="a39"></a>

### A39. GET /classes/:id/members

Daftar anggota kelas dan posisi Siswa Inti.

Status: ✅ PASSED

Dipakai di: Kelas Saya, Surat Pulang & Dispensasi

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar anggota kelas berhasil diambil",
  "data": {
    "class_id": 1,
    "class_name": "...",
    "wali_kelas": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "members": [
      {
        "student_id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nisn": "0012345678",
        "siswa_inti_position": "...",
        "is_active": true
      }
    ]
  }
}
```

Bisa bernilai `null`: `wali_kelas`, `members[].siswa_inti_position`

<a id="a40"></a>

### A40. GET /classes/:id/eligible-students

Mencari siswa aktif yang belum punya kelas. Hanya Wali Kelas dari kelas itu.

Status: ✅ PASSED

Dipakai di: Kelas Saya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar siswa tanpa kelas berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "nisn": "0012345678",
        "class_id": 1,
        "is_active": true
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `class_id`

<a id="a41"></a>

### A41. POST /classes/:id/members

Wali Kelas memasukkan siswa ke kelasnya.

Status: ✅ PASSED

Dipakai di: Kelas Saya

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Siswa berhasil ditambahkan ke kelas",
  "data": {
    "student_id": 1,
    "user_id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "nisn": "0012345678",
    "siswa_inti_position": "...",
    "is_active": true
  }
}
```

Bisa bernilai `null`: `siswa_inti_position`

<a id="a42"></a>

### A42. PUT /classes/:id/siswa-inti/:position

Menetapkan siswa pada posisi pengurus kelas.

Status: ✅ PASSED

Dipakai di: Kelas Saya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Jabatan Siswa Inti berhasil diperbarui",
  "data": {
    "class_id": 1,
    "class_name": "...",
    "wali_kelas": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "members": [
      {
        "student_id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nisn": "0012345678",
        "siswa_inti_position": "...",
        "is_active": true
      }
    ]
  }
}
```

Bisa bernilai `null`: `wali_kelas`, `members[].siswa_inti_position`

<a id="a43"></a>

### A43. DELETE /classes/:id/siswa-inti/:position

Mengosongkan posisi pengurus kelas.

Status: ⬜ BELUM DIUJI

Dipakai di: Kelas Saya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Jabatan Siswa Inti berhasil dicabut",
  "data": {
    "class_id": 1,
    "class_name": "...",
    "wali_kelas": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "members": [
      {
        "student_id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nisn": "0012345678",
        "siswa_inti_position": "...",
        "is_active": true
      }
    ]
  }
}
```

Bisa bernilai `null`: `wali_kelas`, `members[].siswa_inti_position`

<a id="a44"></a>

### A44. GET /classes/my/school-activities

Kegiatan sekolah yang diikuti kelas Wali Kelas beserta progres pengisian absensi.

Status: ⬜ BELUM DIUJI

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar kegiatan sekolah kelas berhasil dimuat",
  "data": {
    "class_id": 1,
    "class_name": "...",
    "activities": [
      {
        "school_activity_id": 1,
        "class_id": 1,
        "class_name": "...",
        "name": "Nama",
        "date": "2026-07-14",
        "start_time": "07:00",
        "end_time": "08:30",
        "is_holiday_activity": true,
        "total_students": 1,
        "filled_count": 1,
        "progress_status": "..."
      }
    ]
  }
}
```

<a id="a45"></a>

### A45. GET /classes/my/leave-summary

Ringkasan siswa sekelas yang izin/sakit pada suatu hari.

Status: 🐞 BUG

Dipakai di: Tinjau Izin

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Status izin/sakit kelas hari ini berhasil diambil",
  "data": {
    "date": "2026-07-14",
    "total_items": 1,
    "total_draft": 1,
    "total_izin": 1,
    "total_sakit": 1,
    "items": [
      {
        "id": 1,
        "student_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "type": "sakit",
        "date": "2026-07-14",
        "reason": "...",
        "evidence_file_url": "/uploads/leave_requests/contoh.pdf",
        "status": "disetujui",
        "reviewed_by": 1,
        "reviewed_at": "2026-07-14T07:05:00+07:00",
        "created_at": "2026-07-14T07:05:00+07:00"
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `items[].student`, `items[].class`, `items[].reason`, `items[].evidence_file_url`, `items[].reviewed_by`, `items[].reviewed_at`

<a id="a46"></a>

### A46. GET /teachers

Tabel dan pilihan guru.

Status: 🟡 SEBAGIAN

Dipakai di: Data Master: Guru, Daftar Jadwal, Kehadiran Guru (Admin)

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar guru berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "avatar_url": "/uploads/leave_requests/contoh.pdf",
        "is_active": true,
        "nip": "...",
        "subjects": [
          {
            "id": 1,
            "code": "MTK",
            "name": "Nama",
            "is_active": true
          }
        ],
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].avatar_url`

<a id="a47"></a>

### A47. GET /teachers/candidates

Akun ber-role `guru_mapel` yang belum punya profil guru.

Status: 🟡 SEBAGIAN

Dipakai di: Data Master: Guru

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar kandidat akun guru berhasil diambil",
  "data": {
    "items": [
      {
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "avatar_url": "/uploads/leave_requests/contoh.pdf",
        "is_active": true
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `avatar_url`

<a id="a48"></a>

### A48. GET /teachers/:id

Detail satu guru.

Status: ✅ PASSED

Dipakai di: Data Master: Guru

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail guru berhasil diambil",
  "data": {
    "id": 1,
    "user_id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "nip": "...",
    "subjects": [
      {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      }
    ],
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `avatar_url`

<a id="a49"></a>

### A49. POST /teachers

Membuat profil guru dari akun yang ada.

Status: ⬜ BELUM DIUJI

Dipakai di: Data Master: Guru

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Data guru berhasil dibuat",
  "data": {
    "id": 1,
    "user_id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "nip": "...",
    "subjects": [
      {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      }
    ],
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `avatar_url`

<a id="a50"></a>

### A50. PATCH /teachers/:id

Mengubah NIP, mapel, atau data guru.

Status: ✅ PASSED

Dipakai di: Data Master: Guru

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Data guru berhasil diperbarui",
  "data": {
    "id": 1,
    "user_id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "is_active": true,
    "nip": "...",
    "subjects": [
      {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      }
    ],
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `avatar_url`

<a id="a51"></a>

### A51. GET /students

Tabel siswa dengan pencarian dan filter.

Status: 🟡 SEBAGIAN

Dipakai di: Data Master: Siswa

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar siswa berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "avatar_url": "/uploads/leave_requests/contoh.pdf",
        "nisn": "0012345678",
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "academic_year_id": 1,
          "is_active": true
        },
        "siswa_inti_position": "...",
        "class_unassigned_at": "2026-07-14T07:05:00+07:00",
        "is_active": true,
        "inactive_reason": "...",
        "deactivated_at": "2026-07-14T07:05:00+07:00",
        "archived_at": "2026-07-14T07:05:00+07:00",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].class_id`, `items[].siswa_inti_position`, `items[].class_unassigned_at`

Bisa tidak ada bila kosong: `items[].avatar_url`, `items[].class`, `items[].inactive_reason`, `items[].deactivated_at`, `items[].archived_at`

<a id="a52"></a>

### A52. GET /students/:id

Detail satu siswa.

Status: ✅ PASSED

Dipakai di: Data Master: Siswa

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail siswa berhasil diambil",
  "data": {
    "id": 1,
    "user_id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "nisn": "0012345678",
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "academic_year_id": 1,
      "is_active": true
    },
    "siswa_inti_position": "...",
    "class_unassigned_at": "2026-07-14T07:05:00+07:00",
    "is_active": true,
    "inactive_reason": "...",
    "deactivated_at": "2026-07-14T07:05:00+07:00",
    "archived_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `class_id`, `siswa_inti_position`, `class_unassigned_at`

Bisa tidak ada bila kosong: `avatar_url`, `class`, `inactive_reason`, `deactivated_at`, `archived_at`

<a id="a53"></a>

### A53. PATCH /students/:id

Mengubah nama, NISN, atau kelas siswa.

Status: ✅ PASSED

Dipakai di: Data Master: Siswa

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Data siswa berhasil diperbarui",
  "data": {
    "id": 1,
    "user_id": 1,
    "name": "Nama",
    "email": "nama@sekolah.sch.id",
    "avatar_url": "/uploads/leave_requests/contoh.pdf",
    "nisn": "0012345678",
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "academic_year_id": 1,
      "is_active": true
    },
    "siswa_inti_position": "...",
    "class_unassigned_at": "2026-07-14T07:05:00+07:00",
    "is_active": true,
    "inactive_reason": "...",
    "deactivated_at": "2026-07-14T07:05:00+07:00",
    "archived_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `class_id`, `siswa_inti_position`, `class_unassigned_at`

Bisa tidak ada bila kosong: `avatar_url`, `class`, `inactive_reason`, `deactivated_at`, `archived_at`

<a id="a54"></a>

### A54. GET /schedules

Jadwal sesuai cakupan role, beserta hari libur pada rentang itu.

Status: ✅ PASSED

Dipakai di: Dashboard, Data Master: Kelas, Daftar Jadwal, Jadwal Mengajar & Jadwal Kelas, Kehadiran Guru (Admin)

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar jadwal berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "date": "2026-07-14",
        "start_time": "07:00",
        "end_time": "08:30",
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "subject_id": 1,
        "subject": {
          "id": 1,
          "code": "MTK",
          "name": "Nama",
          "is_active": true
        },
        "teacher_id": 1,
        "teacher": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id",
          "nip": "...",
          "is_active": true
        },
        "type": "pelajaran",
        "template_id": 1,
        "school_activity_id": 1,
        "school_activity": {
          "id": 1,
          "date": "2026-07-14",
          "name": "Nama",
          "start_time": "07:00",
          "end_time": "08:30"
        },
        "activity_name": "...",
        "created_by": 1,
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "date_from": "2026-07-14",
    "date_to": "2026-07-14",
    "is_holiday": true,
    "holiday": {
      "id": 1,
      "date": "2026-07-14",
      "name": "Nama",
      "source": "..."
    },
    "holidays": [
      {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "source": "..."
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].class`, `items[].subject`, `items[].teacher`, `items[].template_id`, `items[].school_activity_id`, `items[].school_activity`, `items[].activity_name`, `items[].created_by`, `holiday`, `holidays`

<a id="a55"></a>

### A55. GET /schedules/:id

Detail satu slot jadwal.

Status: ✅ PASSED

Dipakai di: Daftar Jadwal

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail jadwal berhasil diambil",
  "data": {
    "id": 1,
    "date": "2026-07-14",
    "start_time": "07:00",
    "end_time": "08:30",
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "subject_id": 1,
    "subject": {
      "id": 1,
      "code": "MTK",
      "name": "Nama",
      "is_active": true
    },
    "teacher_id": 1,
    "teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "type": "pelajaran",
    "template_id": 1,
    "school_activity_id": 1,
    "school_activity": {
      "id": 1,
      "date": "2026-07-14",
      "name": "Nama",
      "start_time": "07:00",
      "end_time": "08:30"
    },
    "activity_name": "...",
    "created_by": 1,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `class`, `subject`, `teacher`, `template_id`, `school_activity_id`, `school_activity`, `activity_name`, `created_by`

<a id="a56"></a>

### A56. PATCH /schedules/:id

Perubahan insidental pada satu slot.

Status: 🟡 SEBAGIAN

Dipakai di: Daftar Jadwal

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Jadwal berhasil diperbarui",
  "data": {
    "id": 1,
    "date": "2026-07-14",
    "start_time": "07:00",
    "end_time": "08:30",
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "subject_id": 1,
    "subject": {
      "id": 1,
      "code": "MTK",
      "name": "Nama",
      "is_active": true
    },
    "teacher_id": 1,
    "teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "type": "pelajaran",
    "template_id": 1,
    "school_activity_id": 1,
    "school_activity": {
      "id": 1,
      "date": "2026-07-14",
      "name": "Nama",
      "start_time": "07:00",
      "end_time": "08:30"
    },
    "activity_name": "...",
    "created_by": 1,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `class`, `subject`, `teacher`, `template_id`, `school_activity_id`, `school_activity`, `activity_name`, `created_by`

<a id="a57"></a>

### A57. DELETE /schedules/:id

Menghapus slot yang belum punya absensi/jurnal.

Status: ⬜ BELUM DIUJI

Dipakai di: Daftar Jadwal

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Jadwal berhasil dihapus"
}
```

<a id="a58"></a>

### A58. DELETE /schedules/bulk-by-date

Menghapus semua jadwal pada satu tanggal; slot yang punya riwayat dilewati.

Status: ⬜ BELUM DIUJI

Dipakai di: Daftar Jadwal

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Jadwal pada tanggal tersebut berhasil diproses",
  "data": {
    "date": "2026-07-14",
    "deleted_count": 1,
    "skipped_count": 1
  }
}
```

<a id="a59"></a>

### A59. GET /schedule-templates

Pola jadwal mingguan dengan filter.

Status: ✅ PASSED

Dipakai di: Pola Jadwal Mingguan

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar pola jadwal berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "academic_year_id": 1,
        "semester": 1,
        "day_of_week": 1,
        "day_name": "Senin",
        "start_time": "07:00",
        "end_time": "08:30",
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "subject_id": 1,
        "subject": {
          "id": 1,
          "code": "MTK",
          "name": "Nama",
          "is_active": true
        },
        "teacher_id": 1,
        "teacher": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id",
          "nip": "...",
          "is_active": true
        },
        "is_active": true,
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].class`, `items[].subject`, `items[].teacher`

<a id="a60"></a>

### A60. GET /schedule-templates/:id

Detail satu pola.

Status: ✅ PASSED

Dipakai di: Pola Jadwal Mingguan

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail pola jadwal berhasil diambil",
  "data": {
    "id": 1,
    "academic_year_id": 1,
    "semester": 1,
    "day_of_week": 1,
    "day_name": "Senin",
    "start_time": "07:00",
    "end_time": "08:30",
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "subject_id": 1,
    "subject": {
      "id": 1,
      "code": "MTK",
      "name": "Nama",
      "is_active": true
    },
    "teacher_id": 1,
    "teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `class`, `subject`, `teacher`

<a id="a61"></a>

### A61. POST /schedule-templates

Membuat slot pola; jadwal harian dibuat mulai `effective_from_date`.

Status: ⬜ BELUM DIUJI

Dipakai di: Pola Jadwal Mingguan

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Pola jadwal berhasil dibuat",
  "data": {
    "id": 1,
    "academic_year_id": 1,
    "semester": 1,
    "day_of_week": 1,
    "day_name": "Senin",
    "start_time": "07:00",
    "end_time": "08:30",
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "subject_id": 1,
    "subject": {
      "id": 1,
      "code": "MTK",
      "name": "Nama",
      "is_active": true
    },
    "teacher_id": 1,
    "teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `class`, `subject`, `teacher`

<a id="a62"></a>

### A62. PATCH /schedule-templates/:id

Mengubah atau menonaktifkan slot pola.

Status: ✅ PASSED

Dipakai di: Pola Jadwal Mingguan

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Pola jadwal berhasil diperbarui",
  "data": {
    "id": 1,
    "academic_year_id": 1,
    "semester": 1,
    "day_of_week": 1,
    "day_name": "Senin",
    "start_time": "07:00",
    "end_time": "08:30",
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "subject_id": 1,
    "subject": {
      "id": 1,
      "code": "MTK",
      "name": "Nama",
      "is_active": true
    },
    "teacher_id": 1,
    "teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "is_active": true,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `class`, `subject`, `teacher`

<a id="a63"></a>

### A63. DELETE /schedule-templates/:id

Menghapus slot pola.

Status: ✅ PASSED

Dipakai di: Pola Jadwal Mingguan

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Pola jadwal berhasil dihapus"
}
```

<a id="a64"></a>

### A64. GET /schedule-templates/template

Berkas kosong sebagai format import.

Status: ⬜ BELUM DIUJI

Dipakai di: Import Jadwal

**Respons sukses:** File `.xlsx` (binary, `Content-Disposition: attachment`), bukan JSON.

<a id="a65"></a>

### A65. POST /schedule-templates/import/preview

Memeriksa isi Excel tanpa menyimpan; menghasilkan `import_token`.

Status: ⬜ BELUM DIUJI

Dipakai di: Import Jadwal

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Validasi preview pola jadwal selesai",
  "data": {
    "import_token": "...",
    "expires_at": "2026-07-14T07:05:00+07:00",
    "academic_year_id": 1,
    "academic_year_name": "...",
    "semester": 1,
    "total_rows": 1,
    "valid_count": 1,
    "skipped_count": 1,
    "error_count": 1,
    "valid_rows": [
      {
        "row_number": 1,
        "day": "Senin",
        "day_of_week": 1,
        "semester": 1,
        "start_time": "07:00",
        "end_time": "08:30",
        "class_name": "...",
        "subject_code": "...",
        "teacher_email": "...",
        "class_id": 1,
        "subject_id": 1,
        "teacher_id": 1,
        "reason": "...",
        "errors": [
          "..."
        ]
      }
    ],
    "skipped_rows": [
      {
        "row_number": 1,
        "day": "Senin",
        "day_of_week": 1,
        "semester": 1,
        "start_time": "07:00",
        "end_time": "08:30",
        "class_name": "...",
        "subject_code": "...",
        "teacher_email": "...",
        "class_id": 1,
        "subject_id": 1,
        "teacher_id": 1,
        "reason": "...",
        "errors": [
          "..."
        ]
      }
    ],
    "error_rows": [
      {
        "row_number": 1,
        "day": "Senin",
        "day_of_week": 1,
        "semester": 1,
        "start_time": "07:00",
        "end_time": "08:30",
        "class_name": "...",
        "subject_code": "...",
        "teacher_email": "...",
        "class_id": 1,
        "subject_id": 1,
        "teacher_id": 1,
        "reason": "...",
        "errors": [
          "..."
        ]
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `valid_rows[].day_of_week`, `valid_rows[].semester`, `valid_rows[].class_id`, `valid_rows[].subject_id`, `valid_rows[].teacher_id`, `valid_rows[].reason`, `valid_rows[].errors`, `skipped_rows[].day_of_week`, `skipped_rows[].semester`, `skipped_rows[].class_id`, `skipped_rows[].subject_id`, `skipped_rows[].teacher_id`, `skipped_rows[].reason`, `skipped_rows[].errors`, `error_rows[].day_of_week`, `error_rows[].semester`, `error_rows[].class_id`, `error_rows[].subject_id`, `error_rows[].teacher_id`, `error_rows[].reason`, `error_rows[].errors`

<a id="a66"></a>

### A66. POST /schedule-templates/import/confirm

Menyimpan baris valid dari preview memakai `import_token`.

Status: ⬜ BELUM DIUJI

Dipakai di: Import Jadwal

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Pola jadwal berhasil diimport",
  "data": {
    "imported_templates": 1,
    "skipped_templates": 1,
    "generated_schedules": 1,
    "effective_from_date": "2026-07-14"
  }
}
```

<a id="a67"></a>

### A67. GET /school-holidays

Daftar libur dengan filter.

Status: ✅ PASSED

Dipakai di: Hari Libur

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar hari libur berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "source": "...",
        "is_active": true,
        "created_by": 1,
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].created_by`

<a id="a68"></a>

### A68. POST /school-holidays

Menambah hari libur sekolah.

Status: ⬜ BELUM DIUJI

Dipakai di: Hari Libur

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Hari libur berhasil ditambahkan",
  "data": {
    "id": 1,
    "date": "2026-07-14",
    "name": "Nama",
    "source": "...",
    "is_active": true,
    "created_by": 1,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `created_by`

<a id="a69"></a>

### A69. PATCH /school-holidays/:id

Mengubah nama/tanggal atau mengaktifkan/menonaktifkan.

Status: ⬜ BELUM DIUJI

Dipakai di: Hari Libur

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Hari libur berhasil diperbarui",
  "data": {
    "id": 1,
    "date": "2026-07-14",
    "name": "Nama",
    "source": "...",
    "is_active": true,
    "created_by": 1,
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `created_by`

<a id="a70"></a>

### A70. DELETE /school-holidays/:id

Menghapus hari libur.

Status: ⬜ BELUM DIUJI

Dipakai di: Hari Libur

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Hari libur berhasil dihapus"
}
```

<a id="a71"></a>

### A71. POST /school-holidays/sync-national

Mengambil kalender libur nasional untuk satu tahun.

Status: ⬜ BELUM DIUJI

Dipakai di: Hari Libur

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Sinkronisasi hari libur nasional selesai",
  "data": {
    "year": 1,
    "fetched_count": 1,
    "created_count": 1,
    "updated_count": 1,
    "schedules_removed": 1
  }
}
```

<a id="a72"></a>

### A72. GET /school-activities

Daftar kegiatan beserta kelas peserta.

Status: 🐞 BUG

Dipakai di: Dashboard, Kegiatan Sekolah & Absensinya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar kegiatan sekolah berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30",
        "created_by": 1,
        "updated_at": "2026-07-14T07:05:00+07:00",
        "class_ids": [
          1
        ],
        "classes": [
          {
            "id": 1,
            "name": "Nama",
            "grade_level": 10,
            "is_active": true
          }
        ]
      }
    ],
    "date_from": "2026-07-14",
    "date_to": "2026-07-14",
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].created_by`

<a id="a73"></a>

### A73. GET /school-activities/:id

Detail satu kegiatan.

Status: ✅ PASSED

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail kegiatan sekolah berhasil diambil",
  "data": {
    "id": 1,
    "date": "2026-07-14",
    "name": "Nama",
    "start_time": "07:00",
    "end_time": "08:30",
    "created_by": 1,
    "updated_at": "2026-07-14T07:05:00+07:00",
    "class_ids": [
      1
    ],
    "classes": [
      {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `created_by`

<a id="a74"></a>

### A74. POST /school-activities

Membuat kegiatan untuk kelas tertentu atau semua kelas aktif; jadwal pelajaran yang bertabrakan dikonversi.

Status: ⬜ BELUM DIUJI

Dipakai di: Daftar Jadwal, Kegiatan Sekolah & Absensinya

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Kegiatan sekolah berhasil dibuat",
  "data": {
    "activity": {
      "id": 1,
      "date": "2026-07-14",
      "name": "Nama",
      "start_time": "07:00",
      "end_time": "08:30",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00",
      "class_ids": [
        1
      ],
      "classes": [
        {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        }
      ]
    },
    "converted_schedules": 1
  }
}
```

Bisa tidak ada bila kosong: `activity.created_by`

<a id="a75"></a>

### A75. POST /school-activities/from-schedules

Mengonversi slot jadwal terpilih menjadi kegiatan sekolah.

Status: ⬜ BELUM DIUJI

Dipakai di: Daftar Jadwal

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Jadwal berhasil dikonversi menjadi kegiatan sekolah",
  "data": {
    "activity": {
      "id": 1,
      "date": "2026-07-14",
      "name": "Nama",
      "start_time": "07:00",
      "end_time": "08:30",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00",
      "class_ids": [
        1
      ],
      "classes": [
        {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        }
      ]
    },
    "converted_schedules": 1
  }
}
```

Bisa tidak ada bila kosong: `activity.created_by`

<a id="a76"></a>

### A76. PATCH /school-activities/:id

Mengubah nama atau jam kegiatan.

Status: 🟡 SEBAGIAN

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Kegiatan sekolah berhasil diperbarui",
  "data": {
    "id": 1,
    "date": "2026-07-14",
    "name": "Nama",
    "start_time": "07:00",
    "end_time": "08:30",
    "created_by": 1,
    "updated_at": "2026-07-14T07:05:00+07:00",
    "class_ids": [
      1
    ],
    "classes": [
      {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `created_by`

<a id="a77"></a>

### A77. DELETE /school-activities/:id

Menghapus kegiatan dan mengembalikan jadwal pelajaran.

Status: ⬜ BELUM DIUJI

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Kegiatan sekolah berhasil dibatalkan",
  "data": {
    "id": 1,
    "reverted_schedules": 1
  }
}
```

<a id="a78"></a>

### A78. GET /school-activities/:id/classes/:class_id/participants

Daftar siswa peserta dan status absensinya; `prefilled_status` berasal dari izin yang disetujui.

Status: ⬜ BELUM DIUJI

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar peserta kegiatan sekolah berhasil dimuat",
  "data": {
    "school_activity_id": 1,
    "name": "Nama",
    "date": "2026-07-14",
    "start_time": "07:00",
    "end_time": "08:30",
    "class_id": 1,
    "class_name": "...",
    "is_snapshot": true,
    "total_students": 1,
    "filled_count": 1,
    "participants": [
      {
        "student_id": 1,
        "nisn": "0012345678",
        "student_name": "...",
        "attendance_id": 1,
        "status": "hadir",
        "source": "...",
        "source_label": "...",
        "leave_request_outcome": "...",
        "prefilled_status": "...",
        "note": "...",
        "correction_reason": "...",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ]
  }
}
```

Bisa bernilai `null`: `participants[].attendance_id`, `participants[].status`, `participants[].source`, `participants[].source_label`, `participants[].leave_request_outcome`, `participants[].note`, `participants[].correction_reason`, `participants[].updated_at`

Bisa tidak ada bila kosong: `participants[].prefilled_status`

<a id="a79"></a>

### A79. POST /school-activities/:id/classes/:class_id/attendances

Wali Kelas menyimpan absensi kegiatan kelasnya.

Status: ⬜ BELUM DIUJI

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **201** `CREATED` untuk pengisian pertama, **200** `SUCCESS` untuk pembaruan

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Absensi kegiatan berhasil disimpan",
  "data": {
    "school_activity_id": 1,
    "class_id": 1,
    "recorded_count": 1,
    "is_update": true,
    "items": [
      {
        "id": 1,
        "school_activity_id": 1,
        "school_activity": {
          "id": 1,
          "name": "Nama",
          "date": "2026-07-14",
          "start_time": "07:00",
          "end_time": "08:30"
        },
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "student_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "status": "hadir",
        "note": "...",
        "source": "...",
        "source_label": "...",
        "recorded_by": 1,
        "correction_reason": "...",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ]
  }
}
```

Bisa bernilai `null`: `items[].note`, `items[].correction_reason`

Bisa tidak ada bila kosong: `items[].school_activity`, `items[].class`, `items[].student`

<a id="a80"></a>

### A80. GET /activity-attendances

Rekap baris absensi kegiatan.

Status: ✅ PASSED

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar absensi kegiatan berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "school_activity_id": 1,
        "school_activity": {
          "id": 1,
          "name": "Nama",
          "date": "2026-07-14",
          "start_time": "07:00",
          "end_time": "08:30"
        },
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "student_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "status": "hadir",
        "note": "...",
        "source": "...",
        "source_label": "...",
        "recorded_by": 1,
        "correction_reason": "...",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "date_from": "2026-07-14",
    "date_to": "2026-07-14",
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].note`, `items[].correction_reason`

Bisa tidak ada bila kosong: `items[].school_activity`, `items[].class`, `items[].student`

<a id="a81"></a>

### A81. GET /activity-attendances/export

Mengunduh rekap absensi kegiatan.

Status: ✅ PASSED

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** File `.xlsx` (binary, `Content-Disposition: attachment`), bukan JSON.

<a id="a82"></a>

### A82. POST /activity-attendances/correct

Admin/Waka Kurikulum mengisi absensi siswa yang belum tercatat.

Status: ⬜ BELUM DIUJI

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Absensi kegiatan berhasil diinput",
  "data": {
    "id": 1,
    "school_activity_id": 1,
    "school_activity": {
      "id": 1,
      "name": "Nama",
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30"
    },
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "student_id": 1,
    "student": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "nisn": "0012345678",
      "class_id": 1,
      "is_active": true
    },
    "status": "hadir",
    "note": "...",
    "source": "...",
    "source_label": "...",
    "recorded_by": 1,
    "correction_reason": "...",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `note`, `correction_reason`

Bisa tidak ada bila kosong: `school_activity`, `class`, `student`, `student.class_id`

<a id="a83"></a>

### A83. PATCH /activity-attendances/:id/correct

Admin/Waka Kurikulum mengubah status dengan alasan.

Status: ⬜ BELUM DIUJI

Dipakai di: Kegiatan Sekolah & Absensinya

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Absensi kegiatan berhasil dikoreksi",
  "data": {
    "id": 1,
    "school_activity_id": 1,
    "school_activity": {
      "id": 1,
      "name": "Nama",
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30"
    },
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "student_id": 1,
    "student": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "nisn": "0012345678",
      "class_id": 1,
      "is_active": true
    },
    "status": "hadir",
    "note": "...",
    "source": "...",
    "source_label": "...",
    "recorded_by": 1,
    "correction_reason": "...",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `note`, `correction_reason`

Bisa tidak ada bila kosong: `school_activity`, `class`, `student`, `student.class_id`

<a id="a84"></a>

### A84. GET /teacher-attendance/qr/active-schedule

Jadwal yang sedang berlangsung di kelas pemanggil; `schedule: null` bila tidak ada.

Status: ⬜ BELUM DIUJI

Dipakai di: Generate QR

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Info jadwal aktif untuk QR berhasil dimuat",
  "data": {
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "teacher_attendance_id": 1,
    "status": "hadir",
    "confirmed_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    }
  }
}
```

Bisa bernilai `null`: `schedule`, `status`

Bisa tidak ada bila kosong: `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`, `teacher_attendance_id`, `confirmed_teacher`

<a id="a85"></a>

### A85. POST /teacher-attendance/qr/generate

Siswa Inti/Wali Kelas membuat QR untuk dipindai guru.

Status: ⬜ BELUM DIUJI

Dipakai di: Generate QR

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "QR Code dan kode cadangan kehadiran guru berhasil dibuat",
  "data": {
    "schedule_id": 1,
    "qr_token": "...",
    "backup_code": "...",
    "expires_at": "2026-07-14T07:05:00+07:00",
    "expires_in_seconds": 1,
    "generated_by_user_id": 1,
    "generated_by_role": "...",
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    }
  }
}
```

Bisa tidak ada bila kosong: `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`

<a id="a86"></a>

### A86. POST /teacher-attendance/confirm

Guru mengirim hasil scan `qr_token` atau `backup_code`. Isi salah satu.

Status: ⬜ BELUM DIUJI

Dipakai di: Konfirmasi Kehadiran Guru

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Kehadiran guru berhasil dikonfirmasi",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "scheduled_teacher_id": 1,
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "status": "hadir",
    "scheduled_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "confirmed_teacher_id": 1,
    "confirmed_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "is_substitute": true,
    "is_self_confirmed": true,
    "confirmation_method": "...",
    "confirmed_at": "2026-07-14T07:05:00+07:00",
    "generated_by_user_id": 1,
    "generated_by_role": "...",
    "generated_by": {
      "id": 1,
      "name": "Nama",
      "role": "..."
    },
    "keterangan": "...",
    "keterangan_updated_by": 1,
    "corrected_by_user_id": 1,
    "correction_reason": "...",
    "attendance_form_unlocked": true,
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `confirmed_teacher_id`, `confirmation_method`, `confirmed_at`, `generated_by_user_id`, `generated_by_role`, `keterangan`, `keterangan_updated_by`

Bisa tidak ada bila kosong: `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`, `scheduled_teacher`, `confirmed_teacher`, `generated_by`, `generated_by.role`, `corrected_by_user_id`, `correction_reason`

<a id="a87"></a>

### A87. GET /teacher-attendance

Daftar kehadiran beserta ringkasan. Guru hanya melihat miliknya.

Status: ✅ PASSED

Dipakai di: Kehadiran Guru (Admin), Konfirmasi Kehadiran Guru

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Rekap kehadiran guru berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "schedule_id": 1,
        "scheduled_teacher_id": 1,
        "schedule": {
          "id": 1,
          "date": "2026-07-14",
          "start_time": "07:00",
          "end_time": "08:30",
          "class_id": 1,
          "class": {
            "id": 1,
            "name": "Nama",
            "grade_level": 10,
            "is_active": true
          },
          "subject_id": 1,
          "subject": {
            "id": 1,
            "code": "MTK",
            "name": "Nama",
            "is_active": true
          },
          "teacher_id": 1,
          "teacher": {
            "id": 1,
            "user_id": 1,
            "name": "Nama",
            "email": "nama@sekolah.sch.id",
            "nip": "...",
            "is_active": true
          },
          "type": "pelajaran",
          "template_id": 1,
          "school_activity_id": 1,
          "school_activity": {
            "id": 1,
            "date": "2026-07-14",
            "name": "Nama",
            "start_time": "07:00",
            "end_time": "08:30"
          },
          "activity_name": "...",
          "created_by": 1,
          "updated_at": "2026-07-14T07:05:00+07:00"
        },
        "status": "hadir",
        "scheduled_teacher": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id",
          "nip": "...",
          "is_active": true
        },
        "confirmed_teacher_id": 1,
        "confirmed_teacher": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id",
          "nip": "...",
          "is_active": true
        },
        "is_substitute": true,
        "is_self_confirmed": true,
        "confirmation_method": "...",
        "confirmed_at": "2026-07-14T07:05:00+07:00",
        "generated_by_user_id": 1,
        "generated_by_role": "...",
        "generated_by": {
          "id": 1,
          "name": "Nama",
          "role": "..."
        },
        "keterangan": "...",
        "keterangan_updated_by": 1,
        "corrected_by_user_id": 1,
        "correction_reason": "...",
        "attendance_form_unlocked": true,
        "created_at": "2026-07-14T07:05:00+07:00",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "summary": {
      "total_sessions": 1,
      "total_hadir": 1,
      "total_guru_pengganti": 1,
      "total_tidak_hadir": 1,
      "attendance_rate_percent": 95.5
    },
    "date_from": "2026-07-14",
    "date_to": "2026-07-14",
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].confirmed_teacher_id`, `items[].confirmation_method`, `items[].confirmed_at`, `items[].generated_by_user_id`, `items[].generated_by_role`, `items[].keterangan`, `items[].keterangan_updated_by`

Bisa tidak ada bila kosong: `items[].schedule`, `items[].scheduled_teacher`, `items[].confirmed_teacher`, `items[].generated_by`, `items[].corrected_by_user_id`, `items[].correction_reason`

<a id="a88"></a>

### A88. GET /teacher-attendance/:id

Detail satu catatan kehadiran.

Status: ⬜ BELUM DIUJI

Dipakai di: Kehadiran Guru (Admin)

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail kehadiran guru berhasil diambil",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "scheduled_teacher_id": 1,
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "status": "hadir",
    "scheduled_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "confirmed_teacher_id": 1,
    "confirmed_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "is_substitute": true,
    "is_self_confirmed": true,
    "confirmation_method": "...",
    "confirmed_at": "2026-07-14T07:05:00+07:00",
    "generated_by_user_id": 1,
    "generated_by_role": "...",
    "generated_by": {
      "id": 1,
      "name": "Nama",
      "role": "..."
    },
    "keterangan": "...",
    "keterangan_updated_by": 1,
    "corrected_by_user_id": 1,
    "correction_reason": "...",
    "attendance_form_unlocked": true,
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `confirmed_teacher_id`, `confirmation_method`, `confirmed_at`, `generated_by_user_id`, `generated_by_role`, `keterangan`, `keterangan_updated_by`

Bisa tidak ada bila kosong: `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`, `scheduled_teacher`, `confirmed_teacher`, `generated_by`, `generated_by.role`, `corrected_by_user_id`, `correction_reason`

<a id="a89"></a>

### A89. POST /teacher-attendance/manual

Admin/Waka mencatat kehadiran untuk jadwal yang belum tercatat.

Status: ⬜ BELUM DIUJI

Dipakai di: Kehadiran Guru (Admin)

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Kehadiran guru berhasil dicatat secara manual",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "scheduled_teacher_id": 1,
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "status": "hadir",
    "scheduled_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "confirmed_teacher_id": 1,
    "confirmed_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "is_substitute": true,
    "is_self_confirmed": true,
    "confirmation_method": "...",
    "confirmed_at": "2026-07-14T07:05:00+07:00",
    "generated_by_user_id": 1,
    "generated_by_role": "...",
    "generated_by": {
      "id": 1,
      "name": "Nama",
      "role": "..."
    },
    "keterangan": "...",
    "keterangan_updated_by": 1,
    "corrected_by_user_id": 1,
    "correction_reason": "...",
    "attendance_form_unlocked": true,
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `confirmed_teacher_id`, `confirmation_method`, `confirmed_at`, `generated_by_user_id`, `generated_by_role`, `keterangan`, `keterangan_updated_by`

Bisa tidak ada bila kosong: `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`, `scheduled_teacher`, `confirmed_teacher`, `generated_by`, `generated_by.role`, `corrected_by_user_id`, `correction_reason`

<a id="a90"></a>

### A90. PATCH /teacher-attendance/:id/keterangan

Menambah catatan pada kehadiran.

Status: ⬜ BELUM DIUJI

Dipakai di: Kehadiran Guru (Admin)

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Keterangan kehadiran guru berhasil diperbarui",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "scheduled_teacher_id": 1,
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "status": "hadir",
    "scheduled_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "confirmed_teacher_id": 1,
    "confirmed_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "is_substitute": true,
    "is_self_confirmed": true,
    "confirmation_method": "...",
    "confirmed_at": "2026-07-14T07:05:00+07:00",
    "generated_by_user_id": 1,
    "generated_by_role": "...",
    "generated_by": {
      "id": 1,
      "name": "Nama",
      "role": "..."
    },
    "keterangan": "...",
    "keterangan_updated_by": 1,
    "corrected_by_user_id": 1,
    "correction_reason": "...",
    "attendance_form_unlocked": true,
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `confirmed_teacher_id`, `confirmation_method`, `confirmed_at`, `generated_by_user_id`, `generated_by_role`, `keterangan`, `keterangan_updated_by`

Bisa tidak ada bila kosong: `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`, `scheduled_teacher`, `confirmed_teacher`, `generated_by`, `generated_by.role`, `corrected_by_user_id`, `correction_reason`

<a id="a91"></a>

### A91. PATCH /teacher-attendance/:id/correct

Mengubah status kehadiran dengan alasan.

Status: ⬜ BELUM DIUJI

Dipakai di: Kehadiran Guru (Admin)

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Status kehadiran guru berhasil dikoreksi",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "scheduled_teacher_id": 1,
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "status": "hadir",
    "scheduled_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "confirmed_teacher_id": 1,
    "confirmed_teacher": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id",
      "nip": "...",
      "is_active": true
    },
    "is_substitute": true,
    "is_self_confirmed": true,
    "confirmation_method": "...",
    "confirmed_at": "2026-07-14T07:05:00+07:00",
    "generated_by_user_id": 1,
    "generated_by_role": "...",
    "generated_by": {
      "id": 1,
      "name": "Nama",
      "role": "..."
    },
    "keterangan": "...",
    "keterangan_updated_by": 1,
    "corrected_by_user_id": 1,
    "correction_reason": "...",
    "attendance_form_unlocked": true,
    "created_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `confirmed_teacher_id`, `confirmation_method`, `confirmed_at`, `generated_by_user_id`, `generated_by_role`, `keterangan`, `keterangan_updated_by`

Bisa tidak ada bila kosong: `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`, `scheduled_teacher`, `confirmed_teacher`, `generated_by`, `generated_by.role`, `corrected_by_user_id`, `correction_reason`

<a id="a92"></a>

### A92. GET /teacher-attendance/export

Mengunduh rekap kehadiran.

Status: ⬜ BELUM DIUJI

Dipakai di: Kehadiran Guru (Admin), Konfirmasi Kehadiran Guru

**Respons sukses:** File `.xlsx` (binary, `Content-Disposition: attachment`), bukan JSON.

<a id="a93"></a>

### A93. GET /schedules/:id/attendance-form

Daftar siswa kelas untuk satu jadwal beserta status awal.

Status: ⬜ BELUM DIUJI

Dipakai di: Ceklis & Daftar Absensi Siswa

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Form ceklis absensi siswa berhasil dimuat",
  "data": {
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "teacher_attendance": {
      "id": 1,
      "schedule_id": 1,
      "scheduled_teacher_id": 1,
      "schedule": {
        "id": 1,
        "date": "2026-07-14",
        "start_time": "07:00",
        "end_time": "08:30",
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "subject_id": 1,
        "subject": {
          "id": 1,
          "code": "MTK",
          "name": "Nama",
          "is_active": true
        },
        "teacher_id": 1,
        "teacher": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id",
          "nip": "...",
          "is_active": true
        },
        "type": "pelajaran",
        "template_id": 1,
        "school_activity_id": 1,
        "school_activity": {
          "id": 1,
          "date": "2026-07-14",
          "name": "Nama",
          "start_time": "07:00",
          "end_time": "08:30"
        },
        "activity_name": "...",
        "created_by": 1,
        "updated_at": "2026-07-14T07:05:00+07:00"
      },
      "status": "hadir",
      "scheduled_teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "confirmed_teacher_id": 1,
      "confirmed_teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "is_substitute": true,
      "is_self_confirmed": true,
      "confirmation_method": "...",
      "confirmed_at": "2026-07-14T07:05:00+07:00",
      "generated_by_user_id": 1,
      "generated_by_role": "...",
      "generated_by": {
        "id": 1,
        "name": "Nama",
        "role": "..."
      },
      "keterangan": "...",
      "keterangan_updated_by": 1,
      "corrected_by_user_id": 1,
      "correction_reason": "...",
      "attendance_form_unlocked": true,
      "created_at": "2026-07-14T07:05:00+07:00",
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "form_mode": "...",
    "is_already_recorded": true,
    "can_submit": true,
    "students": [
      {
        "student_id": 1,
        "user_id": 1,
        "name": "Nama",
        "nisn": "0012345678",
        "attendance_id": 1,
        "status": "hadir",
        "source": "...",
        "note": "...",
        "is_locked_by_leave_request": true,
        "leave_request_id": 1,
        "leave_request_status": "...",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ]
  }
}
```

Bisa bernilai `null`: `teacher_attendance.confirmed_teacher_id`, `teacher_attendance.confirmation_method`, `teacher_attendance.confirmed_at`, `teacher_attendance.generated_by_user_id`, `teacher_attendance.generated_by_role`, `teacher_attendance.keterangan`, `teacher_attendance.keterangan_updated_by`

Bisa tidak ada bila kosong: `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`, `teacher_attendance`, `teacher_attendance.schedule`, `teacher_attendance.scheduled_teacher`, `teacher_attendance.confirmed_teacher`, `teacher_attendance.generated_by`, `teacher_attendance.corrected_by_user_id`, `teacher_attendance.correction_reason`, `students[].attendance_id`, `students[].source`, `students[].note`, `students[].leave_request_id`, `students[].leave_request_status`, `students[].updated_at`

<a id="a94"></a>

### A94. POST /schedules/:id/attendances

Guru menyimpan ceklis setelah kehadirannya dikonfirmasi.

Status: ⬜ BELUM DIUJI

Dipakai di: Ceklis & Daftar Absensi Siswa

**Respons sukses:** **201** `ATTENDANCE_RECORDED`

```json
{
  "success": true,
  "code": "ATTENDANCE_RECORDED",
  "message": "Absensi siswa berhasil disimpan",
  "data": {
    "schedule_id": 1,
    "source": "...",
    "recorded_count": 1,
    "items": [
      {
        "id": 1,
        "schedule_id": 1,
        "schedule": {
          "id": 1,
          "date": "2026-07-14",
          "start_time": "07:00",
          "end_time": "08:30",
          "class_id": 1,
          "class": {
            "id": 1,
            "name": "Nama",
            "grade_level": 10,
            "is_active": true
          },
          "subject_id": 1,
          "subject": {
            "id": 1,
            "code": "MTK",
            "name": "Nama",
            "is_active": true
          },
          "teacher_id": 1,
          "teacher": {
            "id": 1,
            "user_id": 1,
            "name": "Nama",
            "email": "nama@sekolah.sch.id",
            "nip": "...",
            "is_active": true
          },
          "type": "pelajaran",
          "template_id": 1,
          "school_activity_id": 1,
          "school_activity": {
            "id": 1,
            "date": "2026-07-14",
            "name": "Nama",
            "start_time": "07:00",
            "end_time": "08:30"
          },
          "activity_name": "...",
          "created_by": 1,
          "updated_at": "2026-07-14T07:05:00+07:00"
        },
        "student_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "academic_year_id": 1,
        "status": "hadir",
        "source": "...",
        "created_by": 1,
        "updated_by": 1,
        "note": "...",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ]
  }
}
```

Bisa bernilai `null`: `items[].note`

Bisa tidak ada bila kosong: `items[].schedule`, `items[].student`, `items[].class`

<a id="a95"></a>

### A95. POST /schedules/:id/attendances/fallback

Wali Kelas mengisi bila guru tidak mengisi; paling lambat 7 hari kalender.

Status: ⬜ BELUM DIUJI

Dipakai di: Ceklis & Daftar Absensi Siswa

**Respons sukses:** **201** `ATTENDANCE_RECORDED`

```json
{
  "success": true,
  "code": "ATTENDANCE_RECORDED",
  "message": "Absensi siswa fallback berhasil disimpan",
  "data": {
    "schedule_id": 1,
    "source": "...",
    "recorded_count": 1,
    "items": [
      {
        "id": 1,
        "schedule_id": 1,
        "schedule": {
          "id": 1,
          "date": "2026-07-14",
          "start_time": "07:00",
          "end_time": "08:30",
          "class_id": 1,
          "class": {
            "id": 1,
            "name": "Nama",
            "grade_level": 10,
            "is_active": true
          },
          "subject_id": 1,
          "subject": {
            "id": 1,
            "code": "MTK",
            "name": "Nama",
            "is_active": true
          },
          "teacher_id": 1,
          "teacher": {
            "id": 1,
            "user_id": 1,
            "name": "Nama",
            "email": "nama@sekolah.sch.id",
            "nip": "...",
            "is_active": true
          },
          "type": "pelajaran",
          "template_id": 1,
          "school_activity_id": 1,
          "school_activity": {
            "id": 1,
            "date": "2026-07-14",
            "name": "Nama",
            "start_time": "07:00",
            "end_time": "08:30"
          },
          "activity_name": "...",
          "created_by": 1,
          "updated_at": "2026-07-14T07:05:00+07:00"
        },
        "student_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "academic_year_id": 1,
        "status": "hadir",
        "source": "...",
        "created_by": 1,
        "updated_by": 1,
        "note": "...",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ]
  }
}
```

Bisa bernilai `null`: `items[].note`

Bisa tidak ada bila kosong: `items[].schedule`, `items[].student`, `items[].class`

<a id="a96"></a>

### A96. GET /attendances

Daftar absensi sesuai cakupan role beserta `summary`.

Status: ✅ PASSED

Dipakai di: Dashboard, Ceklis & Daftar Absensi Siswa, Riwayat Absensi & Izin Siswa

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar absensi siswa berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "schedule_id": 1,
        "schedule": {
          "id": 1,
          "date": "2026-07-14",
          "start_time": "07:00",
          "end_time": "08:30",
          "class_id": 1,
          "class": {
            "id": 1,
            "name": "Nama",
            "grade_level": 10,
            "is_active": true
          },
          "subject_id": 1,
          "subject": {
            "id": 1,
            "code": "MTK",
            "name": "Nama",
            "is_active": true
          },
          "teacher_id": 1,
          "teacher": {
            "id": 1,
            "user_id": 1,
            "name": "Nama",
            "email": "nama@sekolah.sch.id",
            "nip": "...",
            "is_active": true
          },
          "type": "pelajaran",
          "template_id": 1,
          "school_activity_id": 1,
          "school_activity": {
            "id": 1,
            "date": "2026-07-14",
            "name": "Nama",
            "start_time": "07:00",
            "end_time": "08:30"
          },
          "activity_name": "...",
          "created_by": 1,
          "updated_at": "2026-07-14T07:05:00+07:00"
        },
        "student_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "academic_year_id": 1,
        "status": "hadir",
        "source": "...",
        "created_by": 1,
        "updated_by": 1,
        "note": "...",
        "updated_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "summary": {
      "total": 87,
      "hadir": 1,
      "izin": 1,
      "sakit": 1,
      "alpha": 1,
      "dispensasi": 1
    },
    "date_from": "2026-07-14",
    "date_to": "2026-07-14",
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].note`

Bisa tidak ada bila kosong: `items[].schedule`, `items[].student`, `items[].class`

<a id="a97"></a>

### A97. GET /attendances/recap

Jumlah hadir/izin/sakit/alpha/dispensasi per siswa.

Status: 🟡 SEBAGIAN

Dipakai di: Ceklis & Daftar Absensi Siswa

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Rekap absensi siswa berhasil diambil",
  "data": {
    "items": [
      {
        "student_id": 1,
        "user_id": 1,
        "student_name": "...",
        "nisn": "0012345678",
        "class_id": 1,
        "class_name": "...",
        "hadir_sessions": 1,
        "izin_sessions": 1,
        "sakit_sessions": 1,
        "alpha_sessions": 1,
        "dispensasi_sessions": 1,
        "total_sessions": 1,
        "attendance_rate_percent": 95.5,
        "alpha_days_in_range": 1,
        "total_alpha_days_academic_year": 1,
        "latest_warning_threshold": 1
      }
    ],
    "summary": {
      "total": 87,
      "hadir": 1,
      "izin": 1,
      "sakit": 1,
      "alpha": 1,
      "dispensasi": 1
    },
    "date_from": "2026-07-14",
    "date_to": "2026-07-14",
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].latest_warning_threshold`

<a id="a98"></a>

### A98. GET /attendances/export

Mengunduh rekap absensi.

Status: ⬜ BELUM DIUJI

Dipakai di: Ceklis & Daftar Absensi Siswa

**Respons sukses:** File `.xlsx` (binary, `Content-Disposition: attachment`), bukan JSON.

<a id="a99"></a>

### A99. GET /attendances/alpha-warnings

Siswa yang akumulasi alpha-nya mencapai ambang.

Status: 🐞 BUG

Dipakai di: Peringatan Alpha

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar peringatan dini akumulasi Alpha berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "student_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "academic_year_id": 1,
        "threshold": 1,
        "triggered_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].student`

<a id="a100"></a>

### A100. PATCH /attendances/:id

Mengoreksi absensi yang sudah tercatat.

Status: ⬜ BELUM DIUJI

Dipakai di: Ceklis & Daftar Absensi Siswa

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Status absensi siswa berhasil diperbarui",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    },
    "student_id": 1,
    "student": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "nisn": "0012345678",
      "class_id": 1,
      "is_active": true
    },
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "academic_year_id": 1,
    "status": "hadir",
    "source": "...",
    "created_by": 1,
    "updated_by": 1,
    "note": "...",
    "updated_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `note`

Bisa tidak ada bila kosong: `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`, `student`, `student.class_id`, `class`

<a id="a101"></a>

### A101. POST /leave-requests

Siswa mengajukan untuk dirinya sendiri, hari ini, sebelum pukul 09.00 WIB.

Status: ⬜ BELUM DIUJI

Dipakai di: Riwayat Absensi & Izin Siswa

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Pengajuan izin/sakit berhasil dikirim dan menunggu verifikasi Wali Kelas",
  "data": {
    "id": 1,
    "student_id": 1,
    "student": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "nisn": "0012345678",
      "class_id": 1,
      "is_active": true
    },
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "type": "sakit",
    "date": "2026-07-14",
    "reason": "...",
    "evidence_file_url": "/uploads/leave_requests/contoh.pdf",
    "status": "disetujui",
    "reviewed_by": 1,
    "reviewed_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `student`, `student.class_id`, `class`, `reason`, `evidence_file_url`, `reviewed_by`, `reviewed_at`

<a id="a102"></a>

### A102. GET /leave-requests

Siswa melihat miliknya; Wali Kelas melihat kelasnya.

Status: 🐞 BUG

Dipakai di: Riwayat Absensi & Izin Siswa, Tinjau Izin

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar pengajuan izin/sakit berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "student_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "class_id": 1,
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "type": "sakit",
        "date": "2026-07-14",
        "reason": "...",
        "evidence_file_url": "/uploads/leave_requests/contoh.pdf",
        "status": "disetujui",
        "reviewed_by": 1,
        "reviewed_at": "2026-07-14T07:05:00+07:00",
        "created_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].student`, `items[].class`, `items[].reason`, `items[].evidence_file_url`, `items[].reviewed_by`, `items[].reviewed_at`

<a id="a103"></a>

### A103. PATCH /leave-requests/:id/approve

Wali Kelas menyetujui; absensi terkait terisi otomatis. Tanpa body.

Status: ⬜ BELUM DIUJI

Dipakai di: Tinjau Izin

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Pengajuan izin/sakit berhasil disetujui",
  "data": {
    "id": 1,
    "student_id": 1,
    "student": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "nisn": "0012345678",
      "class_id": 1,
      "is_active": true
    },
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "type": "sakit",
    "date": "2026-07-14",
    "reason": "...",
    "evidence_file_url": "/uploads/leave_requests/contoh.pdf",
    "status": "disetujui",
    "reviewed_by": 1,
    "reviewed_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `student`, `student.class_id`, `class`, `reason`, `evidence_file_url`, `reviewed_by`, `reviewed_at`

<a id="a104"></a>

### A104. PATCH /leave-requests/:id/reject

Wali Kelas menolak. Tanpa body.

Status: ⬜ BELUM DIUJI

Dipakai di: Tinjau Izin

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Pengajuan izin/sakit berhasil ditolak",
  "data": {
    "id": 1,
    "student_id": 1,
    "student": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "nisn": "0012345678",
      "class_id": 1,
      "is_active": true
    },
    "class_id": 1,
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10,
      "is_active": true
    },
    "type": "sakit",
    "date": "2026-07-14",
    "reason": "...",
    "evidence_file_url": "/uploads/leave_requests/contoh.pdf",
    "status": "disetujui",
    "reviewed_by": 1,
    "reviewed_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `student`, `student.class_id`, `class`, `reason`, `evidence_file_url`, `reviewed_by`, `reviewed_at`

<a id="a105"></a>

### A105. POST /permission-letters

Siswa Inti mengunggah surat pulang/dispensasi teman sekelas.

Status: ⬜ BELUM DIUJI

Dipakai di: Surat Pulang & Dispensasi

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Surat izin berhasil diunggah",
  "data": {
    "id": 1,
    "student_id": 1,
    "class_id": 1,
    "student": {
      "id": 1,
      "user_id": 1,
      "name": "Nama",
      "nisn": "0012345678",
      "class_id": 1,
      "is_active": true
    },
    "type": "dispensasi",
    "letter_date": "2026-07-14",
    "uploaded_by": 1,
    "uploader_name": "...",
    "evidence_file_url": "/uploads/leave_requests/contoh.pdf",
    "note": "...",
    "created_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `note`

Bisa tidak ada bila kosong: `student`, `student.class_id`, `uploader_name`

<a id="a106"></a>

### A106. GET /permission-letters

Daftar surat sesuai cakupan role.

Status: 🐞 BUG

Dipakai di: Surat Pulang & Dispensasi

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar surat izin berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "student_id": 1,
        "class_id": 1,
        "student": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "nisn": "0012345678",
          "class_id": 1,
          "is_active": true
        },
        "type": "dispensasi",
        "letter_date": "2026-07-14",
        "uploaded_by": 1,
        "uploader_name": "...",
        "evidence_file_url": "/uploads/leave_requests/contoh.pdf",
        "note": "...",
        "created_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].note`

Bisa tidak ada bila kosong: `items[].student`, `items[].uploader_name`

<a id="a107"></a>

### A107. GET /journals

Satu baris per jadwal, termasuk yang belum diisi (`journal: null`). Guru hanya melihat miliknya.

Status: ✅ PASSED

Dipakai di: Jurnal Mengajar

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar jurnal mengajar berhasil diambil",
  "data": {
    "items": [
      {
        "schedule_id": 1,
        "date": "2026-07-14",
        "start_time": "07:00",
        "end_time": "08:30",
        "type": "...",
        "activity_name": "...",
        "class": {
          "id": 1,
          "name": "Nama",
          "grade_level": 10,
          "is_active": true
        },
        "subject": {
          "id": 1,
          "code": "MTK",
          "name": "Nama",
          "is_active": true
        },
        "teacher": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id",
          "nip": "...",
          "is_active": true
        },
        "substitute_teacher": {
          "id": 1,
          "user_id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id",
          "nip": "...",
          "is_active": true
        },
        "is_substitute": true,
        "is_read_only": true,
        "is_filled": true,
        "status_label": "...",
        "journal": {
          "id": 1,
          "schedule_id": 1,
          "materi": "...",
          "deskripsi_kegiatan": "...",
          "filled_at": "2026-07-14T07:05:00+07:00",
          "updated_at": "2026-07-14T07:05:00+07:00",
          "filled_by_teacher_id": 1,
          "corrected_by_user_id": 1,
          "corrected_at": "2026-07-14T07:05:00+07:00",
          "correction_reason": "...",
          "status_label": "...",
          "schedule": {
            "id": 1,
            "date": "2026-07-14",
            "start_time": "07:00",
            "end_time": "08:30",
            "class_id": 1,
            "class": {
              "id": 1,
              "name": "Nama",
              "grade_level": 10,
              "is_active": true
            },
            "subject_id": 1,
            "subject": {
              "id": 1,
              "code": "MTK",
              "name": "Nama",
              "is_active": true
            },
            "teacher_id": 1,
            "teacher": {
              "id": 1,
              "user_id": 1,
              "name": "Nama",
              "email": "nama@sekolah.sch.id",
              "nip": "...",
              "is_active": true
            },
            "type": "pelajaran",
            "template_id": 1,
            "school_activity_id": 1,
            "school_activity": {
              "id": 1,
              "date": "2026-07-14",
              "name": "Nama",
              "start_time": "07:00",
              "end_time": "08:30"
            },
            "activity_name": "...",
            "created_by": 1,
            "updated_at": "2026-07-14T07:05:00+07:00"
          }
        }
      }
    ],
    "summary": {
      "total_schedules": 1,
      "total_filled": 1,
      "total_unfilled": 1,
      "completion_rate_percent": 95.5
    },
    "date_from": "2026-07-14",
    "date_to": "2026-07-14",
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa bernilai `null`: `items[].activity_name`, `items[].journal`

Bisa tidak ada bila kosong: `items[].class`, `items[].subject`, `items[].teacher`, `items[].substitute_teacher`, `items[].status_label`

<a id="a108"></a>

### A108. POST /schedules/:id/journal

Guru mengisi jurnal pada hari yang sama dengan jadwal.

Status: ⬜ BELUM DIUJI

Dipakai di: Jurnal Mengajar

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Jurnal mengajar berhasil disimpan",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "materi": "...",
    "deskripsi_kegiatan": "...",
    "filled_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "filled_by_teacher_id": 1,
    "corrected_by_user_id": 1,
    "corrected_at": "2026-07-14T07:05:00+07:00",
    "correction_reason": "...",
    "status_label": "...",
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    }
  }
}
```

Bisa bernilai `null`: `filled_by_teacher_id`, `corrected_by_user_id`, `corrected_at`, `correction_reason`

Bisa tidak ada bila kosong: `status_label`, `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`

<a id="a109"></a>

### A109. PATCH /journals/:id

Guru mengubah jurnalnya di hari yang sama.

Status: ⬜ BELUM DIUJI

Dipakai di: Jurnal Mengajar

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Jurnal mengajar berhasil diperbarui",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "materi": "...",
    "deskripsi_kegiatan": "...",
    "filled_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "filled_by_teacher_id": 1,
    "corrected_by_user_id": 1,
    "corrected_at": "2026-07-14T07:05:00+07:00",
    "correction_reason": "...",
    "status_label": "...",
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    }
  }
}
```

Bisa bernilai `null`: `filled_by_teacher_id`, `corrected_by_user_id`, `corrected_at`, `correction_reason`

Bisa tidak ada bila kosong: `status_label`, `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`

<a id="a110"></a>

### A110. POST /schedules/:id/journal/admin-fill

Admin mengisi jurnal yang terlewat, wajib dengan alasan.

Status: ⬜ BELUM DIUJI

Dipakai di: Jurnal Mengajar

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Jurnal mengajar berhasil diisi manual oleh Admin",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "materi": "...",
    "deskripsi_kegiatan": "...",
    "filled_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "filled_by_teacher_id": 1,
    "corrected_by_user_id": 1,
    "corrected_at": "2026-07-14T07:05:00+07:00",
    "correction_reason": "...",
    "status_label": "...",
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    }
  }
}
```

Bisa bernilai `null`: `filled_by_teacher_id`, `corrected_by_user_id`, `corrected_at`, `correction_reason`

Bisa tidak ada bila kosong: `status_label`, `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`

<a id="a111"></a>

### A111. PATCH /journals/:id/correct

Admin mengoreksi isi jurnal dengan alasan.

Status: ⬜ BELUM DIUJI

Dipakai di: Jurnal Mengajar

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Jurnal mengajar berhasil dikoreksi oleh Admin",
  "data": {
    "id": 1,
    "schedule_id": 1,
    "materi": "...",
    "deskripsi_kegiatan": "...",
    "filled_at": "2026-07-14T07:05:00+07:00",
    "updated_at": "2026-07-14T07:05:00+07:00",
    "filled_by_teacher_id": 1,
    "corrected_by_user_id": 1,
    "corrected_at": "2026-07-14T07:05:00+07:00",
    "correction_reason": "...",
    "status_label": "...",
    "schedule": {
      "id": 1,
      "date": "2026-07-14",
      "start_time": "07:00",
      "end_time": "08:30",
      "class_id": 1,
      "class": {
        "id": 1,
        "name": "Nama",
        "grade_level": 10,
        "is_active": true
      },
      "subject_id": 1,
      "subject": {
        "id": 1,
        "code": "MTK",
        "name": "Nama",
        "is_active": true
      },
      "teacher_id": 1,
      "teacher": {
        "id": 1,
        "user_id": 1,
        "name": "Nama",
        "email": "nama@sekolah.sch.id",
        "nip": "...",
        "is_active": true
      },
      "type": "pelajaran",
      "template_id": 1,
      "school_activity_id": 1,
      "school_activity": {
        "id": 1,
        "date": "2026-07-14",
        "name": "Nama",
        "start_time": "07:00",
        "end_time": "08:30"
      },
      "activity_name": "...",
      "created_by": 1,
      "updated_at": "2026-07-14T07:05:00+07:00"
    }
  }
}
```

Bisa bernilai `null`: `filled_by_teacher_id`, `corrected_by_user_id`, `corrected_at`, `correction_reason`

Bisa tidak ada bila kosong: `status_label`, `schedule`, `schedule.class`, `schedule.subject`, `schedule.teacher`, `schedule.template_id`, `schedule.school_activity_id`, `schedule.school_activity`, `schedule.activity_name`, `schedule.created_by`

<a id="a112"></a>

### A112. GET /journals/export

Mengunduh rekap jurnal.

Status: ⬜ BELUM DIUJI

Dipakai di: Jurnal Mengajar

**Respons sukses:** File `.xlsx` (binary, `Content-Disposition: attachment`), bukan JSON.

<a id="a113"></a>

### A113. GET /journals/:id/pdf

Satu jurnal dalam bentuk PDF.

Status: ✅ PASSED

Dipakai di: Jurnal Mengajar

**Respons sukses:** File PDF (binary), bukan JSON.

<a id="a114"></a>

### A114. GET /academic-year-migration/preview

Menghitung dampak migrasi tanpa mengubah data.

Status: ⬜ BELUM DIUJI

Dipakai di: Migrasi Tahun Ajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Preview migrasi tahun ajaran berhasil diambil",
  "data": {
    "migration_type": "...",
    "from_academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1
    },
    "to_semester": 1,
    "target_academic_year_name": "...",
    "requires_manual_year_name": true,
    "cooldown_warning": true,
    "last_migration_at": "2026-07-14T07:05:00+07:00",
    "days_since_last_migration": 1,
    "impact": {
      "promoted_students_count": 1,
      "graduated_students_count": 1,
      "created_classes_count": 1,
      "deactivated_old_classes_count": 1,
      "revoked_wali_kelas_roles_count": 1,
      "reset_siswa_inti_count": 1,
      "unaffected_classless_count": 1
    },
    "class_mappings": [
      {
        "old_class_id": 1,
        "old_class_name": "...",
        "grade_level": 10,
        "new_class_name": "...",
        "status": "auto",
        "student_count": 1
      }
    ]
  }
}
```

Bisa tidak ada bila kosong: `target_academic_year_name`, `last_migration_at`, `days_since_last_migration`

<a id="a115"></a>

### A115. POST /academic-year-migration/run

Menjalankan migrasi. Kirim `confirm_cooldown_override: true` bila migrasi terakhir kurang dari 30 hari.

Status: ⬜ BELUM DIUJI

Dipakai di: Migrasi Tahun Ajaran

**Respons sukses:** **201** `CREATED`

```json
{
  "success": true,
  "code": "CREATED",
  "message": "Migrasi tahun ajaran berhasil dijalankan",
  "data": {
    "id": 1,
    "type": "next_semester",
    "from_academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1
    },
    "to_academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1
    },
    "from_semester": 1,
    "to_semester": 1,
    "promoted_students_count": 1,
    "graduated_students_count": 1,
    "created_classes_count": 1,
    "executed_by": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "executed_at": "2026-07-14T07:05:00+07:00",
    "notes": {},
    "operational_reminder": "..."
  }
}
```

Bisa tidak ada bila kosong: `to_academic_year`, `notes`, `operational_reminder`

<a id="a116"></a>

### A116. GET /academic-year-migration/history

Daftar migrasi yang pernah dijalankan.

Status: ⬜ BELUM DIUJI

Dipakai di: Migrasi Tahun Ajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Riwayat migrasi tahun ajaran berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "type": "next_semester",
        "from_academic_year": {
          "id": 1,
          "name": "Nama",
          "semester": 1
        },
        "to_academic_year": {
          "id": 1,
          "name": "Nama",
          "semester": 1
        },
        "from_semester": 1,
        "to_semester": 1,
        "promoted_students_count": 1,
        "graduated_students_count": 1,
        "created_classes_count": 1,
        "executed_by": {
          "id": 1,
          "name": "Nama",
          "email": "nama@sekolah.sch.id"
        },
        "executed_at": "2026-07-14T07:05:00+07:00",
        "notes": {},
        "operational_reminder": "..."
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].to_academic_year`, `items[].notes`, `items[].operational_reminder`

<a id="a117"></a>

### A117. GET /academic-year-migration/history/:id

Detail satu migrasi.

Status: ⬜ BELUM DIUJI

Dipakai di: Migrasi Tahun Ajaran

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail riwayat migrasi tahun ajaran berhasil diambil",
  "data": {
    "id": 1,
    "type": "next_semester",
    "from_academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1
    },
    "to_academic_year": {
      "id": 1,
      "name": "Nama",
      "semester": 1
    },
    "from_semester": 1,
    "to_semester": 1,
    "promoted_students_count": 1,
    "graduated_students_count": 1,
    "created_classes_count": 1,
    "executed_by": {
      "id": 1,
      "name": "Nama",
      "email": "nama@sekolah.sch.id"
    },
    "executed_at": "2026-07-14T07:05:00+07:00",
    "notes": {},
    "operational_reminder": "..."
  }
}
```

Bisa tidak ada bila kosong: `to_academic_year`, `notes`, `operational_reminder`

<a id="a118"></a>

### A118. GET /reports/summary

Rekap 4 domain (Admin/Waka Kurikulum) atau 2 domain kesiswaan (Waka Kesiswaan).

Status: ⬜ BELUM DIUJI

Dipakai di: Rekap Terpadu

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Ringkasan laporan berhasil diambil",
  "data": {
    "start_date": "2026-07-14",
    "end_date": "2026-07-14",
    "student_attendance": {
      "total_records": 1,
      "hadir_count": 1,
      "izin_count": 1,
      "sakit_count": 1,
      "alpha_count": 1,
      "dispensasi_count": 1,
      "attendance_percent": 95.5
    },
    "teacher_attendance": {
      "total_schedules": 1,
      "hadir_count": 1,
      "guru_pengganti_count": 1,
      "tidak_hadir_count": 1,
      "self_confirmed_count": 1
    },
    "teaching_journal": {
      "total_required_schedules": 1,
      "total_filled": 1,
      "total_unfilled": 1,
      "completion_percent": 95.5
    },
    "school_activity_attendance": {
      "total_activities": 1,
      "total_records": 1,
      "hadir_count": 1,
      "izin_count": 1,
      "sakit_count": 1,
      "alpha_count": 1,
      "dispensasi_count": 1,
      "attendance_percent": 95.5
    }
  }
}
```

Bisa tidak ada bila kosong: `student_attendance`, `teacher_attendance`, `teaching_journal`, `school_activity_attendance`

<a id="a119"></a>

### A119. POST /reports/export

Mengekspor rekap sekolah.

Status: ⬜ BELUM DIUJI

Dipakai di: Rekap Terpadu

**Respons sukses:** Tiga kemungkinan:
  - **200 file `.xlsx`** bila data ≤ `EXPORT_SYNC_THRESHOLD` (default 5000 baris).
  - **202 JSON** berisi export job (bentuk sama dengan `GET /reports/export/:job_id`) bila data lebih besar; hasilnya diunduh lewat `/reports/export/:job_id/download` dan pengguna diberi notifikasi.
  - **200 JSON** `{ "exported_count": 0 }` bila tidak ada data pada rentang itu.

<a id="a120"></a>

### A120. GET /reports/my-summary

Rekap absensi dan jurnal milik guru yang login.

Status: ⬜ BELUM DIUJI

Dipakai di: Rekap Terpadu

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Rekap mengajar Anda berhasil diambil",
  "data": {
    "start_date": "2026-07-14",
    "end_date": "2026-07-14",
    "student_attendance": {
      "total_records": 1,
      "hadir_count": 1,
      "izin_count": 1,
      "sakit_count": 1,
      "alpha_count": 1,
      "dispensasi_count": 1,
      "attendance_percent": 95.5
    },
    "my_journals": {
      "total_required_schedules": 1,
      "total_filled": 1,
      "total_unfilled": 1,
      "completion_percent": 95.5
    }
  }
}
```

<a id="a121"></a>

### A121. POST /reports/my-summary/export

Mengekspor rekap milik guru.

Status: ⬜ BELUM DIUJI

Dipakai di: Rekap Terpadu

**Respons sukses:** Tiga kemungkinan:
  - **200 file `.xlsx`** bila data ≤ `EXPORT_SYNC_THRESHOLD` (default 5000 baris).
  - **202 JSON** berisi export job (bentuk sama dengan `GET /reports/export/:job_id`) bila data lebih besar; hasilnya diunduh lewat `/reports/export/:job_id/download` dan pengguna diberi notifikasi.
  - **200 JSON** `{ "exported_count": 0 }` bila tidak ada data pada rentang itu.

<a id="a122"></a>

### A122. GET /reports/class-summary

Rekap absensi pelajaran dan kegiatan kelas Wali Kelas.

Status: ⬜ BELUM DIUJI

Dipakai di: Rekap Terpadu

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Rekap kelas Anda berhasil diambil",
  "data": {
    "start_date": "2026-07-14",
    "end_date": "2026-07-14",
    "class": {
      "id": 1,
      "name": "Nama",
      "grade_level": 10
    },
    "lesson_attendance": {
      "total_records": 1,
      "hadir_count": 1,
      "izin_count": 1,
      "sakit_count": 1,
      "alpha_count": 1,
      "dispensasi_count": 1,
      "attendance_percent": 95.5
    },
    "activity_attendance": {
      "total_activities": 1,
      "total_records": 1,
      "hadir_count": 1,
      "izin_count": 1,
      "sakit_count": 1,
      "alpha_count": 1,
      "dispensasi_count": 1,
      "attendance_percent": 95.5
    }
  }
}
```

Bisa bernilai `null`: `class`

Bisa tidak ada bila kosong: `lesson_attendance`, `activity_attendance`

<a id="a123"></a>

### A123. POST /reports/class-summary/export

Mengekspor rekap kelas.

Status: ⬜ BELUM DIUJI

Dipakai di: Rekap Terpadu

**Respons sukses:** Tiga kemungkinan:
  - **200 file `.xlsx`** bila data ≤ `EXPORT_SYNC_THRESHOLD` (default 5000 baris).
  - **202 JSON** berisi export job (bentuk sama dengan `GET /reports/export/:job_id`) bila data lebih besar; hasilnya diunduh lewat `/reports/export/:job_id/download` dan pengguna diberi notifikasi.
  - **200 JSON** `{ "exported_count": 0 }` bila tidak ada data pada rentang itu.

<a id="a124"></a>

### A124. GET /reports/export

Daftar export job milik pengguna.

Status: ✅ PASSED

Dipakai di: Rekap Terpadu

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Riwayat export berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "scope": "...",
        "platform_scope": "...",
        "status": "completed",
        "filters": {},
        "download_url": "/uploads/leave_requests/contoh.pdf",
        "error_message": "...",
        "is_expired": true,
        "expires_at": "2026-07-14T07:05:00+07:00",
        "created_at": "2026-07-14T07:05:00+07:00",
        "completed_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

Bisa tidak ada bila kosong: `items[].download_url`, `items[].error_message`, `items[].expires_at`, `items[].completed_at`

<a id="a125"></a>

### A125. GET /reports/export/:job_id

Memantau satu export job.

Status: ✅ PASSED

Dipakai di: Rekap Terpadu

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail export job berhasil diambil",
  "data": {
    "id": 1,
    "scope": "...",
    "platform_scope": "...",
    "status": "completed",
    "filters": {},
    "download_url": "/uploads/leave_requests/contoh.pdf",
    "error_message": "...",
    "is_expired": true,
    "expires_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00",
    "completed_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa tidak ada bila kosong: `download_url`, `error_message`, `expires_at`, `completed_at`

<a id="a126"></a>

### A126. GET /reports/export/:job_id/download

Mengunduh file job yang selesai. Berkas berlaku 24 jam.

Status: ⬜ BELUM DIUJI

Dipakai di: Rekap Terpadu

**Respons sukses:** **200** file `.xlsx`, atau **202** JSON `{ "status": "processing" }` bila belum selesai.

<a id="a127"></a>

### A127. GET /notifications

Notifikasi milik pengguna, terbaru dulu.

Status: ✅ PASSED

Dipakai di: Notifikasi

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar notifikasi berhasil diambil",
  "data": {
    "items": [
      {
        "id": "...",
        "type": "...",
        "title": "...",
        "message": "Pesan",
        "link_url": "/uploads/leave_requests/contoh.pdf",
        "metadata": {},
        "is_read": true,
        "read_at": "2026-07-14T07:05:00+07:00",
        "created_at": "2026-07-14T07:05:00+07:00"
      }
    ],
    "pagination": {
      "page": 1,
      "per_page": 25,
      "total": 87
    }
  }
}
```

Bisa bernilai `null`: `items[].link_url`, `items[].read_at`

Bisa tidak ada bila kosong: `items[].metadata`

<a id="a128"></a>

### A128. GET /notifications/unread-count

Angka untuk badge lonceng.

Status: ✅ PASSED

Dipakai di: Notifikasi

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Jumlah notifikasi belum dibaca berhasil diambil",
  "data": {
    "unread_count": 1
  }
}
```

<a id="a129"></a>

### A129. PATCH /notifications/:id/read

Menandai satu notifikasi.

Status: ⬜ BELUM DIUJI

Dipakai di: Notifikasi

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Notifikasi ditandai sudah dibaca",
  "data": {
    "id": "...",
    "type": "...",
    "title": "...",
    "message": "Pesan",
    "link_url": "/uploads/leave_requests/contoh.pdf",
    "metadata": {},
    "is_read": true,
    "read_at": "2026-07-14T07:05:00+07:00",
    "created_at": "2026-07-14T07:05:00+07:00"
  }
}
```

Bisa bernilai `null`: `link_url`, `read_at`

Bisa tidak ada bila kosong: `metadata`

<a id="a130"></a>

### A130. PATCH /notifications/read-all

Menandai seluruh notifikasi.

Status: ✅ PASSED

Dipakai di: Notifikasi

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Semua notifikasi ditandai sudah dibaca",
  "data": {
    "updated_count": 5
  }
}
```

<a id="a131"></a>

### A131. GET /dashboard/summary

Role aktif, libur hari ini, dan angka ringkas untuk staf. `staff_summary` hanya untuk Admin/Waka.

Status: 🟡 SEBAGIAN

Dipakai di: Dashboard

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Ringkasan dashboard berhasil diambil",
  "data": {
    "active_roles": [
      "guru_mapel"
    ],
    "today_holiday": {
      "id": 1,
      "date": "2026-07-14",
      "name": "Nama",
      "source": "..."
    },
    "staff_summary": {
      "alpha_students_today": 1,
      "unconfirmed_teachers_today": 1,
      "school_activities_today": 1
    }
  }
}
```

Bisa bernilai `null`: `today_holiday`

Bisa tidak ada bila kosong: `staff_summary`, `staff_summary.alpha_students_today`, `staff_summary.unconfirmed_teachers_today`, `staff_summary.school_activities_today`

<a id="a132"></a>

### A132. GET /activity-logs

Audit perubahan data.

Status: ✅ PASSED

Dipakai di: Log Aktivitas

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Daftar log aktivitas berhasil diambil",
  "data": {
    "items": [
      {
        "id": 1,
        "actor_user_id": 1,
        "created_at": "2026-07-14T07:05:00+07:00",
        "event_code": "...",
        "epic_source": "...",
        "is_system_actor": true,
        "actor_name_snapshot": "...",
        "actor_role_snapshot": "...",
        "target_description": "...",
        "payload": {},
        "idempotency_key": "..."
      }
    ],
    "meta": {
      "page": 1,
      "limit": 25,
      "total": 87,
      "total_pages": 4
    }
  }
}
```

<a id="a133"></a>

### A133. GET /activity-logs/:id

Detail satu log.

Status: ✅ PASSED

Dipakai di: Log Aktivitas

**Respons sukses:** **200** `SUCCESS`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Detail log aktivitas berhasil diambil",
  "data": {
    "id": 1,
    "actor_user_id": 1,
    "created_at": "2026-07-14T07:05:00+07:00",
    "event_code": "...",
    "epic_source": "...",
    "is_system_actor": true,
    "actor_name_snapshot": "...",
    "actor_role_snapshot": "...",
    "target_description": "...",
    "payload": {},
    "idempotency_key": "..."
  }
}
```

Bisa bernilai `null`: `actor_user_id`, `actor_role_snapshot`

Bisa tidak ada bila kosong: `payload`

---

## B. Kebutuhan frontend yang belum ada di backend

Backend tidak diubah. Kolom terakhir menjelaskan cara frontend menutupi kekurangannya saat ini.

| Endpoint | Yang dibutuhkan | Fitur | Kondisi sekarang |
|---|---|---|---|
| `GET /activity-logs` | Filter `actor_user_id`, `date_from`, `date_to` | Log Aktivitas | Frontend memuat 100 log per permintaan lalu menyaring; lambat bila log sudah banyak |
| `GET /teacher-attendance` | Slot jadwal yang belum tercatat ikut dalam daftar dan paginasi | Kehadiran Guru | Digabung dengan `GET /schedules` di browser, paginasi di browser |
| `GET /teacher-attendance` | Filter `is_self_confirmed` | Kehadiran Guru | Disaring di browser |
| `GET /journals` | Rekap terkelompok per guru | Rekap Jurnal | Semua halaman dimuat lalu dikelompokkan di browser |
| `GET /schedules` | Pencarian teks `q` | Daftar Jadwal | Pencarian hanya berlaku pada halaman yang tampil |
| `GET /schedule-templates` | Filter `subject_id` | Pola Mingguan | Disaring di browser dari 100 baris pertama |
| `GET /schedule-templates` | Tanggal mulai berlaku di respons | Pola Mingguan | Form ubah selalu mulai dari tanggal hari ini |
| `GET /school-holidays` | Waktu sinkron nasional terakhir | Hari Libur | Tampil “belum diketahui” sampai sinkron dijalankan pada sesi itu |
| `GET /school-activities` | Status pengisian absensi per kegiatan | Kegiatan Sekolah | Selalu tampil “Belum ada” |
| `GET /subjects`, `GET /academic-years` | Penanda sedang dipakai (`is_in_use`) | Data Master | Tombol hapus tetap aktif; penolakan baru diketahui dari 409 server |
| `GET /users` | `has_history`, `scheduled_count` | Manajemen Akun | Peringatan sebelum hapus/cabut role tidak tampil; server tetap menolak |
| `GET /classes/:id/eligible-students` | Paginasi | Kelas Saya | Dibatasi 100 hasil per pencarian |
| `GET /notifications` | `link_url` yang sesuai rute web | Notifikasi | Nilai seperti `/leave-requests/my` tidak ada di frontend, jadi klik hanya menandai dibaca |

Batas lain: pilihan kelas/mapel/guru pada halaman jadwal dan daftar pola, libur, serta kegiatan mengambil maksimal 100 baris.

## C. Endpoint backend yang belum dipakai

Tidak ada. Semua endpoint utama backend sudah dipakai frontend.
