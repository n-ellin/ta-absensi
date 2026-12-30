# Section 10 · Migrasi Tahun Ajaran

- Mode: `full`. Subsection 10.1 s.d. 10.7, 44 frame. FE `localhost:5173`, backend uji `localhost:8081`. Hanya web 1440 (PRD Epic 10 baris 51: tidak ada versi HP).
- Figma dibaca lewat `localfig` (page "website"): gambar semua frame kecuali lima kartu "Tidak punya akses" yang hanya dibaca teksnya; ukuran 12 frame utama.
- Semua permintaan tulis dan export dicegat sejak awal. Pencegat dicoba dulu dengan `POST /academic-year-migration/run` langsung dari halaman: dibalas 418 tiruan, tidak sampai ke server. Keadaan berjalan, selesai, dan gagal memakai respons tiruan sesuai `dto/academic_year_migration.go`.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 10.1 admin | Complete | Match | Working | - |
| 10.2 waka kesiswaan | Complete | Ditunda (No. 15) | Working | - |
| 10.3 guru mata pelajaran | Complete | Ditunda (No. 15) | Working | - |
| 10.4 siswa inti | Complete | Ditunda (No. 15) | Working | - |
| 10.5 siswa | Complete | Ditunda (No. 15) | Working | - |
| 10.6 waka kurikulum | Complete | Match | Working | - |
| 10.7 wali kelas | Complete | Ditunda (No. 15) | Working | - |

## B. Temuan

Path relatif ke `src/features/migration/`. Nomor baris adalah posisi sebelum perbaikan.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 10-01 | Konfirmasi Semester 1 3223:368012, 368050 | Klik ganda "Jalankan" | - | `POST /run` terkirim 2 kali (diukur). Server tidak menolak kiriman kedua kalau kotak cooldown dicentang, jadi kiriman kedua menjalankan Kenaikan Kelas | Critical | `MigrationPage.tsx:122, 548` | Verified | 1 `POST` untuk klik ganda (diukur) |
| 10-02 | Gagal server: status 3223:367424, preview 367971, jalankan 369178, riwayat 366811 | Alur | Pesan di halaman + "Coba Lagi" | Pengguna dilempar ke `/error/500`, isian hilang | High | `src/core/api/api.ts:59, 61` | Verified | Pesan dan "Coba Lagi" di halaman; tidak ada pindah ke `/error/500`; isian tetap |
| 10-03 | Gagal menjalankan 3223:369178 | Koneksi putus sebelum server menjawab | "tidak ada data yang berubah" | Kalimat yang sama, padahal migrasi bisa sudah berjalan; "Coba Lagi" langsung mengirim ulang tanpa memeriksa semester, sehingga bisa menjalankan Kenaikan Kelas | Critical | `MigrationPage.tsx:149, 283` | Verified | "Koneksi terputus sebelum server menjawab. Migrasi mungkin sudah berjalan."; "Coba Lagi" memeriksa status dulu dan kembali ke konfirmasi. Kalau semester sudah berubah: pemberitahuan, tanpa kirim ulang |
| 10-04 | Migrasi lain berjalan 3223:367387 | Balasan 409 | "Proses migrasi lain sedang berjalan, coba lagi beberapa saat lagi" + Kembali | Tampil "Migrasi gagal diproses"; layar yang benar hanya ada di mode contoh | High | `MigrationPage.tsx:149, 186` | Verified | Teks sama dengan Figma + Kembali |
| 10-05 | Gagal karena ditolak server | Sebab | - | Sebab tidak ditampilkan (misalnya "Nama tahun ajaran sudah terdaftar") | Medium | `MigrationPage.tsx:149` | Verified | Sebab dari server tampil di bawah judul pesan |
| 10-06 | Memproses 3223:369110, 369144, 367859 | Lapisan | Menutup seluruh layar | Kartu di dalam halaman; menu samping bisa diklik; ada tombol "Simulasi: tutup jendela" untuk pengguna asli | High | `MigrationPage.tsx:209` | Verified | Lapisan seluruh layar, 480; tombol simulasi dihapus |
| 10-07 | Dialog tutup jendela 3223:367893 | Pemicu | Muncul saat jendela ditutup | Hanya lewat tombol simulasi; muat ulang, tutup tab, dan tombol Back browser tidak dicegah | High | `MigrationPage.tsx:229` | Verified | Muat ulang/tutup tab: peringatan bawaan browser. Back dan pindah menu: dialog Figma |
| 10-08 | Tabel pemetaan 3223:368147 | Tingkat Baru | XI, XII | 10, 11 (tingkat lama) | High | `MigrationPage.tsx:396` | Verified | XI, XII |
| 10-09 | Panel detail riwayat 3223:366653, 367555 | Bentuk dan isi | Panel kanan 480; "Kenaikan Kelas, 1 Juli 2027 oleh ..."; 6 angka; kotak Catatan Khusus | Modal di tengah; nama kolom basis data dan JSON mentah ("skipped existing classes: [...]"); Esc tidak menutup | High | `HistorySection.tsx:96, 224` | Verified | Panel kanan 480, teks sama dengan Figma, Esc menutup |
| 10-10 | Baris riwayat 3223:366555, 367468 | Klik baris (PRD baris 384) | - | Detail hanya terbuka dari "Ada Catatan" | Medium | `HistorySection.tsx:178` | Verified | Klik baris atau Enter pada tanggal membuka panel |
| 10-11 | "Ada Catatan" 3223:366555 | Kapan tampil | Hanya baris yang punya catatan khusus | Selalu, karena server selalu mengisi `notes` | Medium | `HistorySection.tsx:77` | Verified | Hanya untuk kelas dilewati, nama manual, atau cooldown dilewati |
| 10-12 | Tabel riwayat 3223:366555 | Teks | "1 Jul 2027, 08.15"; "2026/2027 (Sem 1 → Sem 2)" | "1/7/2027, 08.15.00"; "2026/2027 (Sem 1) → 2026/2027 (Sem 2)" | Low | `HistorySection.tsx:73` | Verified | Sama dengan Figma |
| 10-13 | Halaman riwayat 3223:366555 | Jumlah data | "dari 2 item" | Memakai jumlah baris di halaman itu, bukan total server; salah kalau lebih dari 10 | Medium | `HistorySection.tsx:213` | Verified | Total dari server ("11 sampai 20 dari 23 item") |
| 10-14 | Riwayat waka 3223:367468, 367656, 367691, 367826 | Letak | Halaman sendiri (juga Desain 10 baris 164) | Menumpang di bawah halaman migrasi; waka ditolak di `/riwayat-migrasi` | High | `MigrationPage.tsx:568`, `routes.tsx:34` | Verified | `/migrasi-tahun-ajaran/riwayat` untuk waka; `/riwayat-migrasi` tetap untuk admin. Hak akses tidak berubah |
| 10-15 | Kartu status 3223:367052, 367134 | Isi | Tanggal mulai dan berakhir; "Migrasi terakhir: 1 Juli 2026 — Kenaikan Kelas"; "Belum pernah menjalankan migrasi" | "—"; tanggal tanpa jenis; "Belum pernah dilakukan migrasi" | Medium | `MigrationPage.tsx:434, 443` | Verified | Tanggal dari `GET /academic-years`, jenis dari riwayat. "—" kalau tanggal berakhir memang kosong di data |
| 10-16 | Peringatan cooldown 3223:368050, 368393, 368513 | Teks dan tombol | "... 12 hari yang lalu pada 1 Juli 2026"; Jalankan mati sampai dicentang | Tanpa jumlah hari; tombol selalu aktif | Medium | `MigrationPage.tsx:174`, `PromotionForm.tsx:210` | Verified | Jumlah hari dan tanggal tampil; tombol mati sampai dicentang |
| 10-17 | Hasil Kenaikan Kelas 3223:369260 | Angka dan catatan | Hasil migrasi | Angka perkiraan dari pratinjau, bukan hasil server (contoh: 812, server 810); catatan juga dari pratinjau | High | `MigrationPage.tsx:301, 313` | Verified | Angka hasil server (810). Kelas asal dan jumlah siswa pada catatan masih dari pratinjau, karena server tidak mengirimnya |
| 10-18 | Kartu Kenaikan Kelas 3223:367134 | Tiga butir | "Siswa kelas X dan XI naik ke tingkat berikutnya; siswa kelas XII dinonaktifkan sebagai lulusan." dan dua butir lain | Memakai teks efek dari halaman tinjau | Low | `MigrationPage.tsx:489` | Verified | Tiga butir sama dengan Figma |
| 10-19 | Ukuran 3223:367134, 368147, 369260 | Jarak, huruf | Antar blok 20; kepala kartu 16/20; kaki 12/20, 13; hero radius 16, padding 28, judul 22/600; kartu angka padding 16, angka 24/600, jarak 16; sel tabel 12/16; tanda "Sudah Ada" kuning; baris tombol 16/32 selebar halaman di bawah | 16; 16/22; 12/22, 12,5; 20, 28/30, 20/700; 16/18, 22/700, 12; 14/18; biru; kartu tersendiri | Low | `migration.css`, `PromotionForm.tsx:20` | Verified | Ukuran sama (diukur), kecuali sisi baris tombol 24 mengikuti jarak tepi halaman |
| 10-20 | Kode halaman | Aturan proyek | - | Page memakai `useState`/`useEffect` dan memanggil service langsung; validasi manual di komponen; kotak pesan dan modal lokal padahal ada `ui/Alert` dan `ui/Modal` | Medium | `MigrationPage.tsx`, `PromotionForm.tsx`, `HistorySection.tsx` | Fixed | Page hanya menyusun; logika di `hooks/`, aturan isian di `schemas/`, memakai `ui/Alert` dan `ui/Modal` |

Bukan temuan: judul 24 px dan jarak tepi 24 (kerangka bersama), judul kolom huruf besar (tabel bersama), tinggi tombol 40 (`--control-height`), warna dan bentuk Alert, tampilan memuat dan kosong (`StateBox`, KEPUTUSAN-USER No. 16), kartu akses ditolak (No. 15).

## C. Perubahan kode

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

## D. Kepatuhan

- `src/components/`, `src/styles/`, Figma, PRD, dan backend tidak diubah. Tidak ada dependency baru.
- Siapa yang boleh menjalankan migrasi tidak berubah. Admin, waka kesiswaan, guru, siswa inti, siswa, dan wali kelas ditolak di `/migrasi-tahun-ajaran` dan `/migrasi-tahun-ajaran/riwayat`; selain admin juga ditolak di `/riwayat-migrasi`.
- Perubahan `error:returnTo` di `api.ts`, `ErrorPage.tsx`, dan `features/errors/hooks/` bukan dari section ini.

## E. Regresi

- Dicoba dengan respons tiruan: klik ganda, 409 (dua sebab), 500, koneksi putus, semester berubah diam-diam, pratinjau dan status gagal dimuat, batal saat memuat, muat ulang dan Back saat proses, cooldown, nama kosong dan duplikat, tahun ajaran manual, hasil S1 dan S2, riwayat 2 dan 23 data, detail gagal.
- Mode contoh (tanpa server): transisi semester sampai riwayat berhasil, tanpa permintaan ke server. Sempat terkunci karena data contoh, sudah diperbaiki.
- Lebar 390: tidak meluber ke samping.
- Build lulus. Tipe: 11 galat, semuanya di luar section ini (sebelumnya 13). Lint: 65 peringatan (sebelumnya 69), 1 di `routes.tsx` yang sudah ada sebelumnya.

## F. Belum dicek

- Migrasi sungguhan tidak pernah dijalankan; hasilnya hanya dari respons tiruan. Kalau server membalas 500 setelah migrasi tersimpan, layar tetap menulis "tidak ada data yang berubah"; "Coba Lagi" aman karena memeriksa status dulu.
- Akun rangkap admin + waka kurikulum: tidak ada di data uji.
- "Sudah Ada (Digabung)" hanya dari respons tiruan, karena server tidak pernah mengirimnya.

## G. Catatan PRD (dibahas nanti)

Terlanjur ditemukan, belum dicari menyeluruh. "Desain" = PRD Desain Epic 10, "Epic" = PRD Epic 10.

1. **Edge E2 tidak bisa terjadi** (Epic baris 102, 165). Kelas di tahun ajaran baru hanya bisa dibuat kalau tahun ajarannya sudah ada, padahal migrasi selalu membuat tahun ajaran baru. Nama yang sama ditolak 409, jadi migrasi tidak bisa jalan.
2. **`POST /run` tidak menyebut jenis migrasi.** Server memilih dari semester aktif. Kiriman kedua dengan cooldown dicentang bisa menjalankan Kenaikan Kelas.
3. **"Menutup jendela tidak akan membatalkan proses"** (Desain baris 85) belum tentu benar: transaksi di server ikut koneksi, jadi menutup tab bisa membatalkannya. Pindah halaman di dalam aplikasi tidak memutus koneksi.
4. **Konfirmasi Semester 2**: Desain baris 101, 115, dan 132 menyebut modal, Figma halaman penuh.
5. **Warna tombol Semester 1**: Desain baris 99 netral/biru, Figma terang.
6. **Tahun ajaran baru dibuat tanpa tanggal berakhir**, padahal laporan butuh tanggal itu (Epic 3 baris 609).
7. **"Epic 9" dan "Epic 3" tampil ke pengguna** (Desain baris 119, Figma 3223:369260). Itu istilah tim, bukan nama menu.
8. **"Ada Catatan"**: Desain baris 145 dan Epic baris 333 tidak sama soal nama manual.

## H. Pertanyaan untuk user

Semua dijawab user (24 Des 2026).

1. **"Epic 9" dan "Epic 3" di layar hasil.** Diganti nama menu. "(Epic 10)" di halaman Tahun Ajaran (section 03) ikut diganti karena masalahnya sama. Beda dari Figma.
2. **Koneksi putus.** Tetap "Migrasi mungkin sudah berjalan".
3. **Tautan "Lihat Riwayat Migrasi".** Tetap dipakai.
