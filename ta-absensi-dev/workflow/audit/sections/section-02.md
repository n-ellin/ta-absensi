# Section 02: User & Role Management

- Mode: `full`. Subsection di peta hanya satu (02.1 admin, 3223:68246, 64 frame), jadi status dipecah per kelompok layar (02.1a s.d. 02.1h). FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig`: 64 dari 64 frame, semuanya desktop 1440. **Tidak ada frame 390 di section ini**; HP dinilai sebagai tampilan responsif dari halaman yang sama.
- Dirender di FE sebelum dan sesudah perbaikan: 53 state di 1440 dan 53 di 390, dengan respons tiruan di browser. Fungsi baca diuji ke backend uji; permintaan tulis diblokir, jadi tidak ada data yang berubah.
- Keputusan user: komponen dan token di `src/components/` dan `src/styles/` adalah acuan. Beda warna, font, dan bentuk komponen (tombol, input, dropdown, tabel, toast, topbar, sidebar, judul 24px) **bukan temuan**.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 02.1a Akses ditolak | Incomplete | Major | Not verified | 02-01 |
| 02.1b Tambah akun | Incomplete | Match | Broken: tanpa status menyimpan | 02-06, 02-07 |
| 02.1c Daftar akun | Incomplete | Minor | Working | 02-11, 02-14 |
| 02.1d Ubah akun | Incomplete | Match | Broken: tanpa status menyimpan, konflik data hanya toast umum | 02-06, 02-07 |
| 02.1e Detail akun | Incomplete | Minor | Working | 02-20, 02-24, 02-28 |
| 02.1f Modal aktifkan/nonaktifkan | Incomplete | Match | Broken: galat server jadi teks umum | 02-34, 02-35, 02-45 |
| 02.1g Modal hapus | Incomplete | Match | Broken: penolakan server jadi teks umum | 02-34, 02-35, 02-39, 02-45 |
| 02.1h Panel kelola peran | Incomplete | Match | Broken: penolakan server jadi teks umum | 02-24, 02-34, 02-35, 02-45 |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390).

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 02-01 | E2-01, 3223:68247 | Kartu akses ditolak | Kartu 480x320 di tengah, gembok, "Akses Ditolak", tombol "Kembali ke Dashboard" | Teks di atas tanpa kartu, "Tidak Punya Akses", "Kembali ke Beranda" | High | `src/core/routes/RoleGuard.tsx:5` | Open | Pertanyaan 1 |
| 02-02 | Pilihan peran, 3223:68345, 74306 | Isi baris | Hanya nama peran, tinggi 21 (panel 48) | Ada deskripsi teknis ("web/desktop only"), tinggi 63 (panel 72-93), checkbox menjorok 12 | High | `Roles.tsx:45` | Fixed | Hanya nama peran; baris panel 48, form 21,5 |
| 02-03 | E2-03, 3223:68379 | Urutan "Pilih minimal 1 peran" | Setelah catatan Wali Kelas | Sebelum | Low | `AccountForm.tsx:94` | Fixed | Setelah catatan |
| 02-04 | Tambah, 3223:68288 | Jarak judul-kartu; dalam kartu; antar field; callout-tombol | 28; 32; 20; 32 | 24; 28; 22; 24 | Low | `accounts.css:98` | Fixed | 28; 32; 20; 32 |
| 02-05 | E2-35, 3223:73190 | Pesan surel terdaftar | "Surel sudah terdaftar. Gunakan surel lain" | "Surel sudah terdaftar" | Low | `useAccountForm.ts:36` | Fixed | Sama dengan Figma |
| 02-06 | E2-18, E2-38, 3223:70922, 73463 | Saat menyimpan | "Menyimpan..." + spinner, "Batal" nonaktif | Tidak ada; "Simpan" tetap bisa diklik (bisa terkirim dua kali) | High | `useAccountForm.ts:49` | Open | Pertanyaan 2 |
| 02-07 | E2-15, E2-17, E2-19, 3223:70838, 70999 | Penolakan server saat simpan | Pesan di field, banner "Data telah diubah pihak lain", banner "Akun tidak ditemukan" | Toast "Gagal memperbarui data akun" untuk semua sebab | High | `useAccountForm.ts:74` | Open | Pertanyaan 3 |
| 02-08 | Callout info dan peringatan, 3223:68367, 77067, 76710, 74482 | Komponen | Banner info/peringatan | `InfoCallout`/`WarnCallout` lokal, padahal ada `ui/Alert` | Medium | `AccountForm.tsx:104,139`, `AccountDialogs.tsx:60,200` | Fixed | `ui/Alert` info/warning |
| 02-09 | E2-06, 3223:69072 | Badge Arsip | Di kolom Status, dengan ikon | Di samping nama, tanpa ikon | Medium | `AccountList.tsx:62` | Fixed | Di kolom Status, berikon, sebaris |
| 02-10 | E2-11, 3223:70353 | Teks kosong | Satu kalimat "...filter pencarian" | Dua kalimat hampir sama | Medium | `AccountList.tsx:47` | Fixed | Satu kalimat |
| 02-11 | E2-10, 11, 12, 3223:70173, 70353, 70464 | Memuat, kosong, gagal | Header tabel tetap ada, skeleton per kolom, ilustrasi sekolah, ikon galat | Header hilang, balok abu gelap, tanpa ilustrasi dan ikon galat | Medium | `master-data/components/common.tsx:285` | Open | Pertanyaan 5 |
| 02-12 | E2-12, 3223:70554 | "Coba Lagi" | Memuat ulang daftar | Tidak mengirim permintaan `/users`; `onRetry` diabaikan `ListState` | High | `master-data/components/common.tsx:285` | Fixed | "Coba Lagi" mengirim ulang `GET /users` dan daftar tampil; detail 500 menampilkan "Coba Lagi", 404 tetap "tidak ditemukan" |
| 02-13 | Daftar, 3223:68660 | Padding filter; jarak filter-tabel; tinggi baris | 16; 10; 63 | 14/18; 16; 69 | Low | `accounts.css:47` | Fixed | 16; 10; 63 |
| 02-14 | Daftar, 3223:68695 | Jarak tombol tambah-filter | 25 | 16 | Low | `accounts.css` | Open | Dibiarkan: posisi tombol ikut `page-header` |
| 02-15 | Ubah, 3223:76895 | Judul | "Ubah Data Akun — Budi Santoso" | "Ubah Data Akun: Budi Santoso" | Low | `AccountForm.tsx:44` | Fixed | Sama dengan Figma |
| 02-16 | Ubah, 3223:76929 | "Kembali" dan jarak ke judul | Teks dengan panah tanpa kotak; 28 | Tombol berkotak 102x34; 6 | Medium | `AccountForm.tsx:41` | Fixed | Teks tanpa kotak; judul turun ke y 148 |
| 02-17 | E2-14, E2-15, 3223:70632, 70700 | Peringatan Google saat surel salah | Tidak ada | Tampil | Medium | `AccountForm.tsx:83` | Fixed | Disembunyikan saat surel salah |
| 02-18 | Ubah, 3223:76895 | Antar field; field-peringatan; peringatan-tombol | 10; 13; 19 | 22; 24; 25,5 | Low | `accounts.css:98` | Fixed | 10; 10; 19 |
| 02-19 | E2-63, 3223:77040 | Isi dialog | Avatar inisial, ikon orang, tombol berikon | Tanpa avatar, ikon surat, tombol tanpa ikon | Medium | `AccountForm.tsx:123` | Fixed | Avatar, ikon orang, tombol berikon |
| 02-20 | E2-52, 3223:75537 | Akun tidak ditemukan | Kartu 640x363 di tengah, ilustrasi, judul, tombol utama | Alert merah di atas | High | `master-data/components/common.tsx:221` | Open | Pertanyaan 5 |
| 02-21 | E2-34, 3223:73054 | Tanggal arsip | Tanggal arsip akun itu | "31 Juli 2026" ditulis tetap untuk semua akun arsip | High | `AccountDetail.tsx:112` | Fixed | Tanggal dari `archived_at` ("15 Agustus 2026"); kalau kosong, kalimatnya tanpa tanggal. Dicek dengan respons tiruan |
| 02-22 | E2-34, 3223:73054 | Keterangan arsip | Ikon riwayat; 4 di bawah judul; 20 ke kartu | Tanpa ikon; 20 di bawah tombol | Low | `AccountDetail.tsx:110` | Fixed | Ikon riwayat; 4; 20 |
| 02-23 | NISN, 3223:75654 | Kotak nilai | Kotak dengan ikon gembok | Teks monospace tanpa gembok | Medium | `AccountDetail.tsx:131` | Fixed | Kotak dengan gembok |
| 02-24 | E2-23, 24, 46, 3223:71650, 74646 | Tooltip aksi nonaktif | Tooltip gelap di atas tombol | `title` bawaan browser; di HP tidak terbaca | Medium | `AccountDetail.tsx:66,82,103` | Open | Pertanyaan 8 |
| 02-25 | Kartu detail, 3223:71145 | Jarak antar kartu; tinggi; label-nilai surel | 16; mengikuti isi (153); 4 | 14; minimal 175; 0 | Low | `accounts.css:140,75` | Fixed | 16; mengikuti isi; 4 |
| 02-26 | Informasi Nonaktif, 3223:71762 | Jarak dari kartu; ikon-judul; garis-isi | 32; 10; 5 | 20; 4; 16 | Low | `accounts.css:128` | Fixed | 32; 8; 5 |
| 02-27 | Detail dan panel, 3223:71160, 74293 | Ikon "Peran Akun Ini"/"Kelola Peran" | Perisai bercentang | Perisai polos | Low | `AccountDetail.tsx:138`, `AccountDialogs.tsx:52` | Fixed | Perisai bercentang |
| 02-28 | E2-49, 50, 3223:74972 | Memuat detail | Skeleton berbentuk kartu | Tiga balok abu gelap | Medium | `master-data/components/common.tsx:234` | Open | Pertanyaan 5 |
| 02-29 | Kotak merah, 3223:72078, 73656, 71342, 74815 | Komponen dan ikon | Banner merah berikon | `div.ac-alert` lokal tanpa ikon, padahal ada `ui/Alert` | Medium | `AccountDialogs.tsx:44,103,120,168,213` | Fixed | `ui/Alert` danger berikon; "minimal 1 peran" memakai `ErrorText` di bawah pilihan |
| 02-30 | Kepala modal, 3223:72058, 71917, 73651 | Garis di bawah judul | Tidak ada | Ada, terbawa dari CSS kartu detail | Medium | `accounts.css:156` | Fixed | Tidak ada garis |
| 02-31 | E2-31, 3223:72722 | "Alasan wajib dipilih" | Teks di bawah dropdown, border merah | Kotak merah terpisah di bawah peringatan | Medium | `AccountDialogs.tsx:184` | Fixed | Di bawah dropdown lewat prop `error` |
| 02-32 | E2-27, 3223:72073 | Badge peran terkunci | Gembok | Tanpa gembok | Low | `AccountDialogs.tsx:157` | Fixed | Gembok ada |
| 02-33 | E2-26, 3223:71923 | Ringkasan akun | Ada NISN; tombol "Aktifkan" berikon | Tidak ada; tanpa ikon | Low | `AccountDialogs.tsx:160,225` | Fixed | NISN dan ikon tombol ada |
| 02-34 | E2-30, 33, 42, 47, 3223:73014, 73805 | Penolakan server | Pesan sesuai sebab; tombol aksi hilang/nonaktif | "Gagal memperbarui status akun", "Gagal menghapus akun", "Gagal memperbarui peran akun" | High | `useAccountActions.ts:69,98,115` | Open | Pertanyaan 3 |
| 02-35 | E2-60, E2-41, E2-47, 3223:76572 | Peringatan jadwal dan riwayat | Ada | Kode ada, tetapi API tidak mengirim `scheduled_count`/`has_history` (dicek pada guru1 yang punya jadwal), jadi tidak pernah muncul | High | `accountService.ts:75` | Open | Pertanyaan 7 |
| 02-36 | E2-39, 3223:73662 | Ringkasan akun | Tanpa kotak, badge di bawah nama | Di dalam kotak, badge di samping nama | Low | `AccountDialogs.tsx:141` | Fixed | Tanpa kotak, badge di bawah nama |
| 02-37 | E2-40, 3223:73793 | Surel cocok | Centang di dalam field | Tidak ada tanda | Low | `AccountDialogs.tsx:167` | Fixed | Centang di dalam field |
| 02-38 | E2-41, 3223:73934 | Akun punya riwayat | "Nonaktifkan akun ini" menggantikan "Hapus Permanen" | Tombol tambahan di atas; "Hapus Permanen" masih aktif | Medium | `AccountDialogs.tsx:214` | Fixed | "Nonaktifkan akun ini" menggantikan "Hapus Permanen" |
| 02-39 | E2-42, 43, 3223:74197 | "Hapus Permanen" setelah ditolak | Nonaktif | Aktif | Low | `AccountDialogs.tsx:224` | Open | Pertanyaan 3 |
| 02-40 | E2-21, 3223:71315 | Dialog "Cabut Peran?" | Ikon 44, judul, dan kalimat rata tengah; garis antar baris | Rata kiri, tanpa garis | Medium | `AccountDialogs.tsx:97` | Fixed | Ikon 44, rata tengah, ada garis |
| 02-41 | Panel, 3223:74338 | Garis sebelum ringkasan akses | Selalu ada | Hanya jika punya peran Wali Kelas | Low | `AccountDialogs.tsx:80` | Fixed | Selalu ada |
| 02-42 | Panel, 3223:74290 | Jarak kalimat-pilihan; antar pilihan; kepala | 24; 10; 12 | 16; 14; 8 | Low | `accounts.css:75,150,226` | Fixed | 24; 10; 12 |
| 02-43 | Panel, 3223:74341, 74622 | Keterangan "Diatur di..."; gembok pada Admin sendiri | Teks kecil redup; ada | Teks biasa; tidak ada | Low | `AccountDialogs.tsx:66,85`, `Roles.tsx:41` | Fixed | Teks kecil redup; gembok ada |
| 02-44 | Panel M | Area sentuh tombol tutup | - (tidak ada frame HP) | 26x35, karakter "×" | Medium | `Dialog.tsx:64` | Fixed | 40x40, ikon X |
| 02-45 | Dialog lokal | Komponen | - | `Dialog.tsx` menduplikasi `ui/Modal` | Medium | `Dialog.tsx` | Open | Pertanyaan 9 |

Nomor baris pada kolom File:line adalah posisi sebelum perbaikan. Tooltip pada panel peran (E2-46) masuk 02-24.

## C. Perubahan kode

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

## D. Kepatuhan

- Komponen dan token bersama dipakai apa adanya. Satu pengecualian di CSS fitur: tautan "Kembali" pada halaman Ubah dibuat tanpa kotak (`.md-back-pill:has(+ .ac-form--edit)`). `BackLink` berasal dari `features/master-data`, bukan `src/components/`; tampilannya di halaman lain tidak berubah.
- SOP React: tidak ada fetch, state, atau validasi baru di page/component. Tidak ada dependency baru, tidak ada perubahan API.

## E. Regresi

| Pemeriksaan | Hasil |
|---|---|
| Build | Lulus (output di folder sementara) |
| Type-check | 35 galat, sama dengan baseline. Satu di section ini (`AccountList.tsx:42`, `onRetry`), sudah ada sebelumnya dan menjadi sebab 02-12 |
| Lint | 75 peringatan, sama dengan baseline |
| Render ulang | 53 state di 1440 dan 390 dengan respons tiruan; tidak ada galat halaman, tidak ada geser horizontal |
| Fungsi, backend uji | Lulus di 1440 dan 390: cari, filter peran/status/arsip, chip, pindah halaman, detail, buka-tutup panel dan modal, tombol hapus terkunci sampai surel cocok, navigasi, validasi form. **Gagal: "Coba Lagi"** (sama dengan sebelum perbaikan) |
| Console | Hanya 4xx dari galat yang sengaja dibuat |

Yang belum dicek:

- Tambah, ubah, aktif/nonaktif, hapus, dan ubah peran sampai tersimpan di backend asli (dilarang mengubah data uji).
- Data uji tidak punya akun nonaktif atau arsip; tampilannya hanya dicek dengan respons tiruan.
- Frame yang tidak dirender tersendiri: 69 pesan surel pendek pada Tambah, tooltip, "akun sudah dihapus" pada modal hapus, dan toast aktif/nonaktif/hapus.

## Pertanyaan untuk user

1. **Akses ditolak (02-01).** `RoleGuard.tsx` dipakai semua section, dan section lain di peta memakai "Kembali ke Beranda". Ikuti kartu section 02 untuk semua halaman, atau biarkan?
2. **Status menyimpan (02-06).** Boleh menambah status "Menyimpan..." dan mengunci tombol di hook? Tanpa itu, klik dua kali bisa mengirim dua permintaan.
3. **Pesan penolakan server (02-07, 02-34, 02-39).** Hook membuang sebab galat. Boleh memetakan kode galat backend ke pesan Figma? Perlu daftar kodenya.
4. **"Coba Lagi" di daftar (02-12).** Sudah disetujui dan diperbaiki; rinciannya di `section-03.md`, putaran 2.
5. **Memuat, kosong, gagal, tidak ditemukan (02-11, 02-20, 02-28).** Tampilannya juga dari file bersama itu. Ubah untuk semua section sekaligus, atau biarkan?
6. **Tanggal arsip (02-21).** Selesai: backend sudah mengirim `archived_at`, sekarang dipakai.
7. **Peringatan jadwal dan riwayat (02-35).** API tidak mengirim `scheduled_count` dan `has_history`. Bisakah backend mengirimnya?
8. **Tooltip (02-24).** Belum ada komponen tooltip. Buat baru, atau cukup `title` bawaan browser?
9. **Dialog lokal (02-45).** `ui/Modal` belum punya bentuk panel samping. Pertahankan `Dialog.tsx`, atau tambah panel samping ke `ui/Modal`?
