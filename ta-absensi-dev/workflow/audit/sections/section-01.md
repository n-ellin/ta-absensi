# Section 01: Authentication & Account

- Mode: `full`. Viewport: 1440 lalu 390 (halaman yang sama). FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig`: 122 frame, semuanya terbaca. Yang dirender di FE: 51 state di 1440 dan 41 di 390 (menu profil hanya sebelum perbaikan, karena tidak diubah).
- Semua endpoint masuk/daftar/lupa/ganti kata sandi di-mock, jadi tidak ada password atau data akun yang berubah.
- Keputusan user: komponen dan token di `src/components/` dan `src/styles/` adalah acuan. Beda ukuran, warna, dan ikon komponen terhadap Figma **bukan temuan** (label 13px, tinggi input 49, ikon mata, radius/berat teks tombol, stepper, kotak OTP). Pengecualian: Alert `danger` (bagian F).
- Catatan proses: pengukuran "FE before" diambil sebelum kode fitur diubah, tetapi file laporan ini baru ditulis setelah perbaikan.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 01.1 Login | Complete | Minor | Working (submit di-mock) | 01-04 |
| 01.2 Registrasi - Form | Complete | Minor | Working (submit di-mock) | 01-04, 01-06 |
| 01.3 Registrasi - Google | Complete | Minor | Working (di-mock; login Google asli Not verified) | 01-04, 01-09 |
| 01.4 Lupa Kata Sandi | Incomplete | Minor | Broken: respons kode salah/kedaluwarsa (01-21) | 01-21, 01-22 |
| 01.5 Ganti Kata Sandi | Incomplete | Minor | Broken: respons kode salah/kedaluwarsa (01-21) | 01-21, 01-28, 01-29 |
| 01.6 Logout & Sesi Berakhir | Incomplete | Major | Not verified (klik Keluar tidak dijalankan) | 01-30 s.d. 01-33 |
| 01.7 Navigasi Gabungan & Badge Role | Incomplete | Major | Working (dropdown terbuka) | 01-31 |

## B. Temuan

Nilai dalam px. "D" = 1440, "M" = 390.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 01-01 | Login M, 3223:77571 dkk. | Subjudul "Masuk ke akun Anda..." | Tidak ada | Tampil | Medium | `LoginForm.tsx:44` | Fixed | Tidak tampil; judul ke label 16 |
| 01-02 | Login loading, 3223:77358 | Subjudul, "Lupa Kata Sandi?", "Siswa baru?" | Disembunyikan | Tampil | Medium | `LoginForm.tsx:44,83,115` | Fixed | Disembunyikan |
| 01-03 | Login format salah, 3223:77394 | Urutan catatan staf | Setelah "Siswa baru?" | Sebelum | Low | `LoginForm.tsx:123` | Fixed | Setelah |
| 01-04 | Login/Daftar/Google | Jarak judul ke subjudul; ukuran subjudul Daftar | 16; 13 | 6; 15 | Low | `src/components/layout/AuthLayout.css` | Open (file acuan, tidak boleh diubah) | - |
| 01-05 | Daftar loading, 3223:78147, 78701 | Bantuan NISN, daftar kekuatan sandi, "Sudah punya akun?" | Disembunyikan | Tampil | Medium | `RegisterForm.tsx:76,97,120` | Fixed | Disembunyikan |
| 01-06 | Daftar M, 3223:78547 | Jarak ke tombol Daftar | 16 | 40 | Low | `AuthLayout.css` | Open (file acuan) | - |
| 01-07 | Google galat D, 3223:79072, 79104, 79168 | Tautan "Gunakan akun Google lain" | Ada | Tidak ada | High | `CompleteGoogleProfileForm.tsx:92` | Fixed | Ada |
| 01-08 | Google kedaluwarsa M, 3223:79274 | Aksi | Tautan "Gunakan akun Google lain" | Tombol "Kembali" | Medium | `CompleteGoogleProfileForm.tsx:83` | Fixed | Tautan; D tetap tombol "Kembali" |
| 01-09 | Google M galat, 3223:79352, 79389 | Tombol kirim | Nonaktif saat NISN salah | Aktif | Low | hook form | Open (logika, pertanyaan 5) | - |
| 01-10 | Lupa tahap 1, 3223:79580, 79638, 81531 | Posisi alert | Di atas field Surel | Di bawah field | High | `ForgotPasswordForm.tsx:72` | Fixed | Di atas |
| 01-11 | Sama | Jarak alert ke label | D 32, M 16 | Alert "sent" 0; M alert ke tombol 0 | Medium | `PasswordLayout.css:27,61` | Fixed | D 32, M 16 |
| 01-12 | Lupa tahap 1 | Tautan "Kembali ke Login" | Teks 12/Medium | Tombol outline 506x48 | Medium | `ForgotPasswordForm.tsx:109` | Fixed | Teks 12/500, y 817 (Figma 815,5) |
| 01-13 | Lupa tahap 1 M, 3223:81448, 81531 | Letak "Kembali"; deskripsi saat ada alert | Di bawah logo; disembunyikan | Di atas logo; tampil | Medium | `PasswordLayout.tsx:25`, `.css:100` | Fixed | y 139 (Figma 138,4); disembunyikan |
| 01-14 | Lupa M | Perataan judul dan deskripsi | Kiri | Tengah | Medium | `PasswordLayout.css:99` | Fixed | Kiri |
| 01-15 | Lupa tahap 1 | Ikon kepala; teks galat | Amplop centang; "Surel wajib diisi" | Kunci; "Alamat surel wajib diisi" | Low | `ForgotPasswordForm.tsx:66`, `forgotPasswordSchema.ts:7` | Fixed | Sama dengan Figma |
| 01-16 | OTP, 3223:80620, 82147 | Baris masa berlaku dan sisa percobaan | Satu baris, ada ikon jam | Bertumpuk, tanpa ikon | Medium | `VerifyOtpForm.tsx:123`, `PasswordLayout.css:45` | Fixed | Satu baris, D y 622 (Figma 624,5) |
| 01-17 | OTP M, 3223:81742, 82193, 82288 | Pesan galat | Alert danger di bawah info | Teks kecil | Medium | `VerifyOtpForm.tsx:152` | Fixed | Alert danger |
| 01-18 | OTP M, 3223:82193 | Kirim ulang | Tombol "Kirim Ulang Verifikasi" | Tautan teks | Medium | `VerifyOtpForm.tsx:167` | Fixed | Tombol outline 327x49 |
| 01-19 | OTP | Panah di "Verifikasi" (D); tombol "Kembali" (M) | Ada; tidak ada | Tidak ada; ada | Low | `VerifyOtpForm.tsx:180,185` | Fixed | Sama dengan Figma |
| 01-20 | Sandi baru, 3223:80126 | Jarak daftar kekuatan ke "Konfirmasi" | D 11, M 16 | 0 | Medium | `ResetPasswordForm.tsx:63` | Partial | 16 di D dan M (D selisih 5) |
| 01-21 | OTP salah/kedaluwarsa, 3223:79918, 81111, 82621 | Kotak merah, sisa percobaan berkurang, "Sisa percobaan: N kali", tombol kirim ulang | Ada | Hanya pesan server; sisa tetap 3 dari 3 | High | service `verifyPasswordResetOtp`, `useVerifyOtp.ts` | Open (logika) | - |
| 01-22 | OTP M, 3223:82334, 82288 | Setelah kirim ulang/kuota habis: tombol "Verifikasi" dan deskripsi | Tidak ada; tombol kirim ulang nonaktif | Ada; tombol aktif | Low | `VerifyOtpForm.tsx` | Open (pertanyaan 5) | - |
| 01-23 | Lupa selesai, 3223:83128 | Teks; tinggi kartu | "Kata sandi berhasil diatur ulang"; mengikuti isi (±331) | "...diperbarui"; 575 | Medium | `ResetPasswordSuccess.tsx`, `PasswordLayout.css:19` | Fixed | Teks sama; 331 |
| 01-24 | Ganti, 3223:82378, 83244 | Perataan judul/deskripsi | Kiri | Tengah | Medium | `PasswordLayout.css:26` | Fixed | Kiri |
| 01-25 | Ganti tahap 1 | Catatan sesi; ikon gembok surel | Alert warning berikon; ada | Kotak lokal `.session-note`; tidak ada | Medium | `ForgotPasswordForm.tsx:83,88` | Fixed | Komponen `Alert` warning; gembok lewat prop `locked` |
| 01-26 | Ganti kuota habis, 3223:82438, 83283 | Deskripsi dan catatan sesi | Disembunyikan | Tampil | Medium | `ForgotPasswordForm.tsx:88`, `.css:22` | Fixed | Disembunyikan |
| 01-27 | Ganti OTP dan selesai, 3223:82554, 82621, 83198 | Tombol "Kembali"; galat; pesan sukses | Tidak ada; Alert danger; Alert success rata kiri | Ada; teks kecil; `<p class="alert">` lokal rata tengah | Medium | `VerifyOtpForm.tsx:100,185`, `ResetPasswordPage.tsx:41` | Fixed | Sama dengan Figma |
| 01-28 | Ganti kuota habis | Tombol kirim | Nonaktif | Aktif | Medium | hook | Open (logika, pertanyaan 5) | - |
| 01-29 | Ganti M, 3223:83244 | Header | Panah kembali + judul | Menu hamburger, lonceng, avatar | Medium | `MainLayout` | Open (file acuan) | - |
| 01-30 | E1-119, 122, 126 | Dialog konfirmasi keluar | Ada | Tidak ada | High | `MainLayout` | Open (file acuan) | - |
| 01-31 | Menu profil, 3223:83810, 84271, 85022 | Email, badge role, item "Profil"; M bottom sheet | Ada | Tidak ada; role berupa teks; M dropdown | Medium | `MainLayout` | Open (file acuan) | - |
| 01-32 | Keluar gagal | Toast "Gagal keluar, periksa koneksi Anda..." | Ada | Tidak ada; `useLogout` sengaja tetap menghapus sesi lokal | Medium | `useLogout` | Open (logika auth) | - |
| 01-33 | E1-118, 124, 128 | Sesi berakhir | Modal | Banner info di `/login` (E1-08 juga banner) | Medium | `MainLayout` | Open (Figma tidak konsisten) | - |

Tidak dihitung sebagai temuan:
- "6 digit" di Figma dan "8 karakter" di FE: panjang kode mengikuti backend.
- Label stepper "Kirim Kode Verifikasi" dan "Kirim Verifikasi": Figma memakai keduanya.

Belum diperiksa: pemberitahuan khusus web (E1-20/21), klik Keluar, login Google asli.

## C. Perubahan kode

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

## D. Kepatuhan

| Rule (sop-react / reusable component) | File | Pass / Fail | Note |
|---|---|---|---|
| Page hanya menyusun tampilan | `ResetPasswordPage.tsx` | Pass | Hanya mengganti markup dengan `Alert` |
| Component tanpa fetch/validasi manual | Semua komponen di tabel C | Pass | Handler dan API tidak berubah |
| Validasi lewat schema | `forgotPasswordSchema.ts` | Pass | Hanya teks |
| Pakai komponen yang ada | `ForgotPasswordForm`, `ResetPasswordPage` | Pass | Dua duplikat lokal dihapus |
| `useEffect`/`useRef` di komponen | `VerifyOtpForm.tsx` | Fail (lama) | Fokus tombol kirim ulang sudah di komponen; diff menambah satu ref |
| Tidak menimpa komponen dari CSS fitur | `PasswordLayout.css` | Fail (lama) | Aturan lama tidak ditambah; satu override input terkunci dihapus |
| Kode mati | `ForgotPasswordForm.css` | Lama | Tidak diimpor di mana pun; belum dihapus |

## E. Regresi

| Cek | Hasil | Baru | Lama |
|---|---|---|---|
| Build (`vite build`, output ke folder sementara) | Lulus | 0 | - |
| Type-check | 35 error | 0 | 35 |
| Lint | 75 warning | 0 | 75 |
| Console | Hanya 4xx dari respons mock; tidak ada page error pada uji navigasi | 0 | - |
| Scroll horizontal | 0 di semua state yang dirender ulang | 0 | - |
| Navigasi | Lupa, Kembali ke Login, Daftar, Kembali tahap 2 benar di 1440 dan 390 | - | - |

Verifikasi memakai satu putaran perbaikan.

## F. Alert danger (tugas terpisah)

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

## G. Terlempar ke /login (401) saat muat ulang

Kesimpulan: kelemahan nyata di aplikasi, dan skrip uji yang berpindah halaman terlalu cepat memicunya. Logika auth tidak diubah.

| Percobaan | Hasil |
|---|---|
| 8 muat ulang berurutan, menunggu selesai | 8x 200, tetap masuk |
| Akun sama di 3 browser bersamaan | Semua 200; bukan penyebab |
| Muat ulang sebelum respons refresh tersimpan | Refresh berikutnya 401, ke `/login` |
| Dua tab di browser yang sama dimuat ulang bersamaan | 2 dari 3 putaran: satu tab 401, ke `/login` |

- Penyebab: `useSessionBootstrap.ts` me-refresh token di setiap muat halaman, dan backend langsung membatalkan token lama tanpa masa tenggang. Jika muat halaman terputus, token baru hilang.
- `catch {}` di `useSessionBootstrap.ts:34` mengeluarkan user untuk galat apa pun, termasuk jaringan dan 429 (dari membaca kode, tidak direproduksi).
- Saran: masa tenggang token lama di backend, kunci refresh antar tab, dan keluar hanya saat 401.

## Pertanyaan untuk user

1. 01-04, 01-06: apakah jarak di `AuthLayout.css` tetap seperti kode, atau ikut Figma?
2. 01-29, 01-30, 01-31: bolehkah `MainLayout` diubah untuk dialog keluar, isi menu profil, dan header HP?
3. 01-33: sesi berakhir memakai modal atau banner di login?
4. 01-21: bolehkah logika OTP diubah agar kode `OTP_INVALID`/`OTP_EXPIRED` dari backend dikenali?
5. 01-09, 01-22, 01-28: apakah tombol perlu dinonaktifkan seperti Figma?
6. 01-32: tampilkan toast gagal keluar, atau tetap menghapus sesi lokal?
7. Bagian G: apakah kelemahan refresh token mau diperbaiki?
