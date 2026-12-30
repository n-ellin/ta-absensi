# Section 03: Master Data Management

- Mode: `full`. Subsection 03.1 s.d. 03.7 dari peta, 140 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig`: teks dan ukuran 140 dari 140 frame. Ekspor gambar berhenti di tengah (plugin terputus), jadi hanya sebagian frame yang dibandingkan lewat gambar; sisanya lewat teks, posisi, dan ukuran.
- Dirender di FE pada 1440 dan 390 dengan akun demo. Fungsi diuji ke backend uji; permintaan tulis diblokir, jadi tidak ada data yang berubah.
- Keputusan user: komponen dan token di `src/components/` dan `src/styles/` adalah acuan. Beda warna, font, dan bentuk komponen **bukan temuan**. Yang dinilai: urutan, jarak, teks, elemen kurang/lebih, dan fungsi.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 03.1 admin | Incomplete | Minor | Working | 03-04, 11, 13, 16, 22, 28, 29, 31 |
| 03.2 waka kesiswaan | Incomplete | Minor | Working | 03-05, 13 |
| 03.3 wali kelas | Incomplete | Minor | Working | 03-05, 36 |
| 03.4 guru mata pelajaran | Incomplete | Minor | Working | 03-05 |
| 03.5 siswa inti dan siswa | Incomplete | Minor | Working | 03-05 |
| 03.6 waka kurikulum | Incomplete | Minor | Working | 03-04, 05, 16, 22, 29, 31 |
| 03.7 mobile lihat saja | Incomplete | Minor | Working | 03-36, 37, 38 |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/master-data/` kecuali ditulis lengkap. Kode "f013" adalah nomor urut frame pada dump Figma section ini (E3-13).

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 03-01 | Daftar siswa, guru, kelas, mapel, 3223:85081 | Pagination dengan data server | Nomor halaman dan "Menampilkan ... dari N" | Tidak tampil: `total={rows.length}` selalu 0 di mode asli, jadi data ke-11 dst. tidak bisa dibuka | Critical | `pages/Siswa.tsx:128`, `Guru.tsx:124`, `Kelas.tsx:181`, `Mapel.tsx:147` | Fixed | Tampil: siswa 1-10 dari 30, guru 1-10 dari 12; halaman 2 terbuka |
| 03-02 | Semua daftar, 3223:85081 | Gagal dan memuat dari server | Pesan gagal + "Coba Lagi"; skeleton | "... tidak ditemukan" pada keduanya; `loading`, `error`, `retry` dari `useServerList` tidak dipakai | High | `components/common.tsx:443`, semua halaman daftar | Fixed | Skeleton, "Gagal memuat data ... Coba lagi." dan "Coba Lagi" yang memuat ulang; 404 tetap "tidak ditemukan" |
| 03-03 | Filter kelas waka kesiswaan, 3223:95243 | Pilihan "Tahun ajaran" | Berisi tahun ajaran | Hanya "Semua" (`GET /academic-years` ditolak 403) | High | `pages/Kelas.tsx:161` | Fixed | Filter disembunyikan untuk peran tanpa akses; `GET /academic-years` tidak dikirim untuk peran itu |
| 03-04 | Ubah siswa/guru/kelas/mapel/tahun, 3223:85081 | Data diubah pihak lain | Banner di form | Dengan server asli hanya toast umum; banner hanya lewat `?state=stale` | High | `data/store.ts` | Open | Pertanyaan 4 |
| 03-05 | Akses ditolak f068, 071, 075, 077, 127 | Kartu | Kartu 520x281 di tengah, gembok, "Anda tidak punya akses ke halaman ini", tombol utama | Tanpa kartu, "Tidak Punya Akses", tombol garis | High | `src/core/routes/RoleGuard.tsx:5` | Open | Pertanyaan 6 |
| 03-06 | Akses ditolak kurikulum f127 | Teks | "Penambahan, pengubahan, dan penghapusan Tahun Ajaran manual hanya dapat diakses oleh Admin." | "Hanya Admin yang dapat menambah atau mengubah Tahun Ajaran secara manual." | Low | `routes.tsx` | Fixed | Sama dengan Figma |
| 03-07 | Semua daftar, 3223:85081 | Kepala-filter; filter-tabel; padding filter; lebar cari | 25; 10; 16; 318-420 | 16; 16; 14/18; 280 (petunjuk "Cari kode atau nama mata pelajaran..." terpotong) | Medium | `master-data.css:5,136,149` | Fixed | 25; 10; 16; 360 (petunjuk mapel utuh) |
| 03-08 | Daftar siswa f003 | Badge "Tanpa Kelas" | Kuning | Abu, sama dengan nama kelas | Medium | `pages/Siswa.tsx:81` | Fixed | Kuning |
| 03-09 | Daftar siswa waka kesiswaan | Subjudul | "Data siswa baru muncul otomatis saat siswa mendaftar" | "Mode lihat saja" | Low | `pages/Siswa.tsx:98` | Fixed | Sama dengan Figma |
| 03-10 | Halaman form, f013, 022 | Lebar kartu; padding; antar field; antar tombol; jarak di atas tombol | 720; 32; 20; 12; 32 | 680; 28/32; 18; 10; 24 | Low | `master-data.css:425` | Fixed | 720; 32; 20; 12; 32 |
| 03-11 | Halaman form | Tombol "Kembali" | Tidak konsisten: di tengah atas judul (f013), tidak ada (f022) | Kiri atas di semua form | Low | `master-data.css:439` | Open | Dibiarkan: Figma tidak konsisten |
| 03-12 | Detail/ubah siswa f004-010 | Jejak-judul; judul-kartu; padding kartu | 12; 24; 24 | 6; 18; 28/32 | Low | `master-data.css:741,760` | Fixed | 12; 24; 24 |
| 03-13 | Ubah siswa f004-010, 061 | Label kelas dan surel | Tidak konsisten: "Kelas" / "Kelas / Rombongan Belajar"; "Surel" teks / "Surel Akun Institusi" berkotak | "Kelas / Rombongan Belajar"; "Surel Akun Institusi" berkotak (sama dengan f004) | Low | `pages/Siswa.tsx:291,318` | Open | Pertanyaan 9 |
| 03-14 | Data diubah pihak lain | Teks dan letak | "Data telah diubah pihak lain, muat ulang halaman", di dalam kartu | "Data telah diubah pihak lain. Muat ulang halaman untuk melihat versi terbaru."; pada siswa di luar kartu | Low | `components/common.tsx:254`, `pages/Siswa.tsx:227` | Fixed | Sama dengan Figma, di dalam kartu |
| 03-15 | Tambah guru f013, 015 | Mata pelajaran | Pilihan tampil di dalam field; "Pilih mata pelajaran"; tanpa teks lain | Chip buatan sendiri di bawah field, padahal `ui/Dropdown` punya mode banyak pilihan; "Tambah mata pelajaran"; dua teks tambahan | Medium | `pages/Guru.tsx:281` | Fixed | `ui/Dropdown` banyak pilihan; teks tambahan dihapus |
| 03-16 | Tambah guru f014 | Pilihan akun | Avatar, nama, surel | Nama saja; dua guru bernama sama tidak bisa dibedakan | Medium | `pages/Guru.tsx:256` | Partial | Nama dan surel; avatar belum (`ui/Dropdown` tidak punya) |
| 03-17 | Tambah guru f016 | Tidak ada akun | Hanya info dan tombol | Semua field tetap tampil | Medium | `pages/Guru.tsx:207` | Fixed | Hanya info dan tombol |
| 03-18 | Ubah guru, ubah kelas | Judul | "Ubah Data Guru — Nama"; "Ubah Data Kelas" | "Ubah Data Guru"; "Ubah Kelas" | Low | `pages/Guru.tsx:200`, `Kelas.tsx:437` | Fixed | Sama dengan Figma |
| 03-19 | Form kelas | Nama dipakai; pilihan tingkat | "Nama Kelas sudah dipakai pada tahun ajaran ini"; "10" | "Nama kelas sudah digunakan pada tahun ajaran aktif"; "Tingkat 10" | Low | `pages/Kelas.tsx:419,475` | Fixed | Sama dengan Figma |
| 03-20 | Form kelas dan mapel | Pesan salah | Pesan di bawah field | `div.md-field__error` lokal, padahal `ui/Input` punya `error` (tanpa kaitan aria) | Medium | `pages/Kelas.tsx:457`, `Mapel.tsx:289,308` | Fixed | Prop `error` pada `ui/Input` |
| 03-21 | Detail kelas | Jarak antar kartu | 24 | 16 | Low | `pages/Kelas.tsx:227` | Fixed | 24 (M tetap 16) |
| 03-22 | Detail kelas nonaktif | Tombol "Ubah" | Nonaktif | Aktif | Medium | `pages/Kelas.tsx:239` | Open | Pertanyaan 8 |
| 03-23 | Semua modal f023-059 | Lebar | 576 | 480 | Low | `master-data.css:852` | Fixed | 576 |
| 03-24 | Modal hapus f034, 048, 059 | Kotak peringatan | Merah (danger) | Kuning untuk semua aksi | Medium | `components/common.tsx:650` | Fixed | `ui/Alert` danger untuk hapus |
| 03-25 | Modal hapus kelas f034 | Judul dan isi | "Hapus Kelas?"; "Penghapusan ini permanen dan tidak bisa dibatalkan." | "Hapus Kelas Permanen?"; kalimat lain | Low | `pages/Kelas.tsx:347` | Fixed | Sama dengan Figma |
| 03-26 | Modal hapus tahun ajaran f057 | Nama, isi, tombol | "2027/2028 · Semester 2"; "Penghapusan ini permanen..."; "Hapus Permanen" | Tanpa semester; kalimat lain; "Hapus" | Medium | `pages/TahunAjaran.tsx:155` | Fixed | Sama dengan Figma |
| 03-27 | Modal aktifkan kelas f033 | Kotak peringatan | Tidak ada | Ada, kuning | Low | `pages/Kelas.tsx:357` | Fixed | Tidak ada |
| 03-28 | Modal aktifkan mapel f046 | Kotak pesan | Merah, badge "Aktif" (janggal untuk aksi mengaktifkan) | Kuning, badge "Tidak Aktif" | Low | `pages/Mapel.tsx:182` | Open | Pertanyaan 8 |
| 03-29 | Hapus mapel yang dipakai f048 | Alur | Mapel aktif yang dipakai: ditolak, ditawari "Nonaktifkan" | Modal ini hanya muncul untuk mapel yang sudah nonaktif, jadi "Nonaktifkan" tidak mengubah apa pun | Medium | `pages/Mapel.tsx:101` | Open | Pertanyaan 8 |
| 03-30 | Callout info dan peringatan | Komponen | Banner | `InfoCallout`/`WarnCallout` lokal, padahal ada `ui/Alert` | Medium | `components/common.tsx:199` | Fixed | `ui/Alert` info/warning; callout lokal dihapus |
| 03-31 | Modal dan tombol geser | Komponen | - | `ConfirmModal` dan `ToggleSwitch` menduplikasi `ui/Modal` dan `ui/Toggle` | Medium | `components/common.tsx:170,584` | Open | Pertanyaan 10 |
| 03-32 | Siswa kelas f069 | Isi halaman | "Siswa Kelas"; tab "Siswa Kelas" dan "Anggota & Siswa Inti"; kepala tabel "Siswa kelas (33 siswa)" + tahun; tanpa callout | "Siswa Kelas XI RPL 1"; tanpa tab dan kepala tabel; ada callout | Medium | `pages/Kelas.tsx:702` | Fixed | Judul, tab, kepala tabel sama; callout dihapus |
| 03-33 | Kelas wali f070 | Isi halaman | Tab lalu nama kelas; kartu Informasi Kelas dan Wali Kelas; "Anggota kelas (33 siswa)"; kolom No/Nama/NISN | Judul "Kelas"; kotak ringkasan Siswa Inti; label "Pencarian"; kolom Posisi | High | `src/features/homeroom/views/Classroom.tsx:73` | Fixed | Tab, nama kelas, dua kartu, cari, "Anggota kelas (N siswa)", kolom No/Nama/NISN; M: kartu ringkas dan badge status |
| 03-34 | Kelas siswa f076 | Isi halaman | Nama kelas, dua kartu, "Teman Sekelas" | Ditambah subjudul, kotak cari, kolom Posisi | Medium | `src/features/homeroom/views/Classroom.tsx:73` | Fixed | Nama kelas, dua kartu, "Teman Sekelas"; subjudul, kotak cari, dan kolom Posisi dihapus |
| 03-35 | Detail kelas diajar f073 | Kepala dan kartu wali | Judul dengan "Kembali" di sampingnya | Jejak, badge status, dan "Diatur di Manajemen Wali Kelas" | Medium | `pages/Kelas.tsx:227` | Fixed | Judul + "Kembali"; jejak, badge, dan keterangan dihapus |
| 03-36 | Kosong, M f130-141 | Teks | "Belum ada siswa di kelas ini"; "Anda belum ditugaskan sebagai wali kelas"; "Anda belum tergabung di kelas manapun. Hubungi Wali Kelas Anda." | "Belum ada siswa di kelas Anda"; "Anda belum tergabung di kelas" untuk semua peran | Medium | `pages/Kelas.tsx:710`, `src/features/homeroom/views/Classroom.tsx:57` | Partial | Teks sama; saran "Coba ubah kata kunci atau filter" masih ikut di `/kelas-saya/siswa` |
| 03-37 | Memuat, kosong, gagal, M f130-141 | Tampilan | Skeleton berbentuk kartu; tanpa saran filter | Balok abu; selalu "Coba ubah kata kunci atau filter" | Medium | `components/common.tsx:285` | Open | Pertanyaan 7 |
| 03-38 | Menu gabungan, M f140 | Halaman | Halaman menu | Tidak ada; menu ada di sidebar | Low | - | Open | Pertanyaan 9 |
| 03-39 | Semua daftar, M | Kolom cari | Selebar kartu | 218 dari 250, petunjuk mapel terpotong | Low | `master-data.css:149` | Fixed | Selebar kartu |
| 03-40 | Mata pelajaran guru, 3223:98926 | Isi daftar dengan server | Mata pelajaran yang diampu | Selalu "Belum ada mata pelajaran yang diampu". Halaman mencocokkan ke `GET /teachers` yang ditolak 403 untuk guru, padahal `GET /subjects` mengirim Matematika | Critical | `pages/Mapel.tsx:339` | Fixed | Memakai hasil `GET /subjects` langsung: guru1 Matematika, guru2 Bahasa Indonesia |

Nomor baris pada kolom File:line adalah posisi sebelum perbaikan. 03-40 ditemukan saat uji ulang.

## C. Perubahan kode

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

## D. Kepatuhan

- Komponen dan token bersama dipakai apa adanya; warna badge kuning memakai token yang sudah ada.
- SOP React: tidak ada fetch, state, atau validasi baru di page/component. Pelanggaran lama (state dan `useServerList` langsung di page) tidak disentuh. Tidak ada dependency baru, tidak ada perubahan API.

## E. Regresi

| Pemeriksaan | Hasil |
|---|---|
| Build | Lulus |
| Type-check | 35 galat, sama dengan baseline |
| Lint | 75 peringatan, sama dengan baseline |
| Render ulang | 81 state di 1440 dan 390 (akun demo); tidak ada geser horizontal |
| Fungsi, backend uji | Lulus di 1440 dan 390: daftar, halaman 2, cari, filter, detail, batal, validasi form, tombol geser, modal, tab, akses ditolak. **Gagal: 03-02, 03-03, 03-40** (sama dengan sebelum perbaikan) |
| Section lain | `/manajemen-wali-kelas` dan `/manajemen-akun/tambah` tetap tampil normal. Teks banner "Data telah diubah pihak lain" di Ubah Akun (section 02) ikut berubah karena komponennya sama |
| Console | Hanya 400 yang sengaja dibuat dan 403 dari `/teachers`, `/academic-years` |

Yang belum dicek:

- Simpan, hapus, aktif/nonaktif sampai tersimpan di backend asli (dilarang mengubah data uji).
- Tambah guru dengan backend uji: tidak ada akun guru yang tersedia, jadi hanya dicek dengan akun demo.
- Perbandingan gambar untuk frame yang gagal diekspor, terutama 03.7; dinilai dari teks dan ukuran.

### Putaran 2: temuan logika dan `/kelas`

- **Keputusan user:** acuan `/kelas` adalah Figma section 03, bukan section 09.
- **03-40, bukti backend menyaring:** `allowedSubjectIDsForActor` di `services/subject_service.go` membatasi lewat `teacher_subjects`. Respons 8081: admin 4 mapel; guru1 hanya UJI-MTK; guru2 hanya UJI-BIN; guru3 dan guru4 hanya UJI-IPA. Pengecualian: guru yang merangkap Admin/Waka menerima semua mapel, jadi untuk mereka pencocokan ke data guru dipertahankan. Guru + Waka Kesiswaan tetap kosong karena `/teachers` ditolak.
- **03-02, sebab kedua:** `core/api/api.ts` mengalihkan setiap galat 5xx dan jaringan ke `/error/500`, sehingga state gagal tidak pernah terlihat. Permintaan GET di halaman section 02 dan 03 kini dikecualikan; halaman lain tetap dialihkan (dicek di `/manajemen-wali-kelas`).
- **Pemakai `ListState`:** daftar siswa, guru, kelas, mapel, tahun ajaran; kelas diajar; mapel saya; siswa kelas; detail kelas dan siswa; form guru dan kelas; `/kelas`; manajemen wali kelas; daftar dan detail akun. `NotFound` dan `DetailGate`: detail/ubah master data dan akun.
- **File:** `core/api/api.ts`; `master-data/data/store.ts`, `components/common.tsx`, `components/ClassInfo.tsx` (baru, isinya dipindah dari `Kelas.tsx`), `hooks/useMapelSaya.ts` (baru), lima file di `pages/`; `homeroom/views/Classroom.tsx`, `homeroom.css`. `KelasSaya` di `Kelas.tsx` dihapus karena tidak dipakai rute mana pun.
- **Hasil:** build lulus, lint 75, type-check 34 (baseline 35). Di 1440 dan 390, daftar, detail 500/404, dan "Coba Lagi" diuji dengan respons tiruan lalu dimuat ulang dari backend uji. Tidak ada tes otomatis karena project tidak punya cara menjalankannya.
- **Dampak di `/kelas`:** ringkasan "Siswa Inti terisi" dan kolom Posisi tidak ada di Figma section 03, jadi dihapus dari tab Anggota. Data itu tetap ada di tab "Siswa Inti", tetapi siswa tidak lagi melihat posisi teman sekelasnya.
- **Keputusan user setelahnya (dikerjakan bersama section 04):** kolom Posisi (wali kelas, siswa inti, siswa) dan ringkasan "Siswa Inti terisi" (wali kelas) dikembalikan ke tab Anggota. Ini **sengaja berbeda** dari Figma section 03; jangan dihapus lagi. Perubahan lain di 03-33 dan 03-34 tetap berlaku. Dicek sebagai wali1 dan siswa.a di 1440 dan 390: "1/4", "Belum lengkap", dan "Ketua Kelas" tampil, tanpa geser horizontal. File: `homeroom/views/Classroom.tsx`, `homeroom.css`.
- **Di luar cakupan:** tahun ajaran tanpa tanggal selesai tampil "Invalid Date" di daftar.
- **Belum dicek:** akun rangkap guru + Waka (tidak ada di data uji); isi tab "Undang Siswa" dan "Siswa Inti" tidak dibandingkan dengan Figma.

## Pertanyaan untuk user

Pertanyaan 1, 2, 3, dan 5 sudah dijawab dan dikerjakan.

1. **Mata pelajaran guru selalu kosong (03-40).** `GET /subjects` untuk guru uji hanya mengirim mata pelajarannya. Boleh halaman langsung memakai hasil itu tanpa mencocokkan ke `/teachers`? Perlu dipastikan backend memang menyaring per guru.
2. **Gagal dan memuat (03-02).** Boleh menyambungkan status memuat, gagal, dan "Coba Lagi" dari `useServerList` ke tampilan daftar? Sekarang gangguan server terlihat seperti data kosong.
3. **Filter tahun ajaran waka kesiswaan (03-03).** Buka akses baca `GET /academic-years`, atau sembunyikan filternya?
4. **Data diubah pihak lain (03-04).** Tampilkan banner saat server menolak karena data berubah? Sama dengan pertanyaan 3 section 02.
5. **Halaman `/kelas` (03-33, 03-34).** Section 03 dan 09 sama-sama mendesain halaman ini. Mana yang jadi acuan? Dibiarkan sampai section 09.
6. **Kartu akses ditolak (03-05).** Section 03 memakai judul dan tombol yang berbeda dari section 02. Pakai satu versi untuk semua?
7. **Tampilan memuat, kosong, gagal (03-37).** Sama dengan pertanyaan 5 section 02.
8. **Aturan yang tidak cocok (03-22, 28, 29).** Apakah kelas nonaktif tidak boleh diubah? Apakah mapel aktif yang dipakai harus tetap punya tombol hapus yang lalu menolak? Kotak merah pada "Aktifkan Mata Pelajaran" sengaja?
9. **Figma tidak konsisten (03-13, 03-38).** Label kelas dan surel mana yang dipakai? Apakah halaman "Menu gabungan" di HP tetap dibutuhkan, padahal ada sidebar?
10. **Komponen ganda (03-31).** Ganti `ConfirmModal` dan `ToggleSwitch` dengan `ui/Modal` dan `ui/Toggle`? Bentuknya akan berubah.
