# Section 04: Schedule Management

- Mode: `full`. Subsection 04.1 s.d. 04.8 dari peta, 120 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig`: teks, posisi, dan ukuran 120 dari 120 frame; gambar 28 frame perwakilan.
- Dirender di FE pada 1440 dan 390 dengan admin, waka kurikulum, waka kesiswaan, guru, wali kelas, siswa inti, dan siswa. Semua permintaan tulis dijawab respons tiruan, jadi tidak ada data yang berubah. Pola dan hari libur di backend uji kosong, sehingga isinya juga tiruan.
- Keputusan user: komponen dan token di `src/components/` dan `src/styles/` adalah acuan. Beda warna, font, dan bentuk komponen **bukan temuan**. Yang dinilai: urutan, jarak, teks, elemen kurang/lebih, dan fungsi.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 04.1 admin | Incomplete | Minor | Working | 04-17, 28, 36, 37, 42, 44 |
| 04.2 guru mata pelajaran | Incomplete | Pass | Working | 04-14, 16 |
| 04.3 wali kelas | Incomplete | Minor | Working | 04-14, 15, 16 |
| 04.4 siswa inti dan siswa | Incomplete | Minor | Working | 04-16 |
| 04.5 waka kurikulum | Incomplete | Minor | Working | 04-17, 36, 37 |
| 04.6 mobile | Incomplete | Minor | Working | 04-16 |
| 04.7 waka kesiswaan | Incomplete | Minor | Working | 04-34 |
| 04.8 state admin | Incomplete | Minor | Working | 04-17 |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/schedule/`; "imp/" = `src/features/schedule-import/`. Kode "4.1-11" = subsection 04.1, frame ke-11 pada dump Figma section ini.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 04-01 | `/jadwal-kelas`, 3223:153253, 3223:159757 | Tombol di sel | Siswa tanpa tombol; wali "Absen Sekarang" | "Isi Jurnal" tampil untuk wali dan siswa, menuju halaman yang ditolak untuk mereka | High | `components/grid/TeachingGrid.tsx`, `TeachingDayList.tsx` | Fixed | Tanpa tombol untuk wali, siswa inti, siswa; guru tetap punya "Isi Jurnal" |
| 04-02 | `/jadwal-kelas`, 3223:153253 | Judul | "Jadwal Kelas" | "Jadwal Mengajar" | High | `pages/TeachingSchedulePage.tsx` | Fixed | "Jadwal Kelas" |
| 04-03 | `/jadwal-kelas`, 3223:153253, 3223:159757 | Baris kedua sel | Nama guru | Nama kelas sendiri, berulang di semua sel | High | `services/teachingService.ts` | Fixed | "Guru Satu (QR)" |
| 04-04 | Hasil impor, 3223:138509, 3223:138879 | Teks status | Tidak ada | "Angka dan isi baris ... adalah data simulasi" dan "Mode simulasi: belum ada data yang disimpan ke server", padahal data memang dikirim dan disimpan (`POST .../import/confirm`) | High | `imp/components/UploadStep.tsx`, `ResultStep.tsx` | Fixed | Kedua kalimat dihapus |
| 04-05 | Impor, kolom salah 4.1-05 | Daftar kolom wajib | Sama dengan template | "Tanggal, Jam_Mulai, ..."; template dan backend memakai "Hari, Jam Mulai, Jam Selesai, Nama Kelas, Kode Mapel, Email Guru" | High | `imp/services/scheduleImportService.ts:8` | Fixed | "Hari, Jam Mulai, Jam Selesai, Nama Kelas, Kode Mapel, Email Guru" |
| 04-06 | Nonaktifkan pola 4.1-35, hapus hari libur 4.1-37 | Susunan modal | Ringkasan, lalu kotak merah di bawahnya, lebar penuh | Dua kolom sempit berdampingan, teks patah per kata | High | `components/pattern/NonaktifSlotDialog.tsx`, `components/holiday/DeleteHolidayDialog.tsx` | Fixed | Ringkasan lalu kotak merah lebar penuh |
| 04-07 | Tambah slot pola 4.1-43 | Pilihan awal kelas, mapel, guru | Terisi pilihan | Terlihat terisi ("X Demo") padahal kosong, lalu ditolak "Kelas wajib dipilih" | High | `components/pattern/PatternSlotDialog.tsx` | Fixed | "Pilih kelas", "Pilih mata pelajaran", "Pilih guru" |
| 04-08 | Tambah hari libur duplikat 4.1-46 | Pesan | "Hari libur sudah terdaftar pada tanggal ini" | "Request failed with status code 409" | High | `components/holiday/HolidayDialog.tsx:51` | Fixed | "Hari libur sudah terdaftar pada tanggal ini" di bawah tanggal |
| 04-09 | Ubah jadi kegiatan 4.1-21, 22, 25, 26, 48 | Isi modal | Daftar jadwal terpilih, isian "Nama kegiatan", info, "Simpan N jadwal" | Konfirmasi singkat; nama selalu dikirim "Kegiatan Khusus" | High | `pages/ScheduleListPage.tsx`, `hooks/useScheduleList.ts` | Fixed | Daftar jadwal, isian nama (wajib, maks 150, skema Zod), info, "Simpan N jadwal"; nama yang diketik terkirim ke `POST /school-activities/from-schedules` |
| 04-10 | Kembalikan ke jadwal pelajaran 4.1-23, 24, 4.5-01 | Aksi | Menu baris + modal | Tidak ada | High | `pages/ScheduleListPage.tsx` | Fixed | Tombol ikon di baris kegiatan (admin, waka kurikulum) + modal; `POST /school-activities/{id}/revert`. Beda dari Figma: tombol ikon, bukan menu, karena tidak ada komponen menu bersama; ditambah kalimat bahwa jadwal lain dalam kegiatan yang sama ikut dikembalikan |
| 04-11 | Semua halaman, 3223:161793, 3223:152689 | Gagal dari server (5xx) | Pesan + "Coba Lagi" di halaman | Dilempar ke `/error/500` | High | `src/core/api/api.ts` (`INLINE_ERROR_PAGES`) | Fixed | Pesan server + "Coba Lagi" di halaman; tidak pindah ke `/error/500` |
| 04-12 | Tambah kegiatan bentrok 4.1-47, hapus per tanggal 4.8-10, validasi impor ditolak 4.1-05 | Pesan saat server menolak | Ada | Tidak ada pesan sama sekali; galat hanya di console | High | `components/list/AddActivityModal.tsx`, `DeleteByDateModal.tsx`, `imp/hooks/useScheduleImport.ts` | Fixed | Pesan di modal atau halaman impor; isian dan file tetap ada. Token impor kedaluwarsa masuk ke "Validasi Ulang" |
| 04-13 | Hapus jadwal, konversi, nonaktifkan pola, batalkan kegiatan ditolak 409 (4.1-26, 30) | Pesan saat server menolak | Banner di modal | Modal tertutup dan seluruh tabel diganti pesan gagal | High | `hooks/useScheduleList.ts`, `usePatternSlots.ts`, `useSchoolActivities.ts` | Fixed | Modal tetap terbuka dengan pesan; tabel tidak hilang. Aksi tanpa modal (toggle, sinkron, aktifkan pola): toast |
| 04-14 | Multi-peran guru + wali 3223:152382, 3223:159712 | Tab | "Jadwal Mengajar" / "Jadwal Kelas Perwalian" | Dua menu terpisah, tanpa tab | Medium | `pages/TeachingSchedulePage.tsx` | Open | Pertanyaan 2 |
| 04-15 | Wali "Absen Sekarang", "Absensi Kegiatan" 3223:159757 | Tombol | Ada | Tidak ada | Medium | `components/grid/*` | Open | Pertanyaan 2 |
| 04-16 | Belum punya kelas/jadwal 3223:153128, 4.6-07; 403 3223:152815 | State | Kartu dengan teks khusus | Tabel kosong berisi "–"; 403 sama dengan galat umum | Medium | `pages/TeachingSchedulePage.tsx` | Open | Pertanyaan 2 |
| 04-17 | Toggle hari libur 4.8-02, 03 | Konfirmasi | Modal "Aktifkan/Nonaktifkan Hari Libur?" | Langsung tersimpan, padahal jadwal ikut dibatalkan | Medium | `pages/HolidayPage.tsx` | Open | Pertanyaan 3 |
| 04-18 | Daftar jadwal 3223:138990 | Cari | Mencari semua jadwal | Hanya halaman yang terbuka: "Menampilkan 1 sampai 3 dari 10" | Medium | `services/scheduleService.ts` | Closed | Keputusan user: pencarian lintas halaman tidak perlu |
| 04-19 | Daftar jadwal 3223:138990 | Baris filter | Satu baris (tinggi 66): cari 420, tanggal 215, tiga dropdown | Tiga baris (tinggi 182); petunjuk cari terpotong | Medium | `components/list/ScheduleFilterBar.tsx` | Fixed | Satu baris (tinggi 66): cari 384, tanggal 241, tiga dropdown |
| 04-20 | Daftar jadwal 3223:138990 | Tombol header | "Import Pola Jadwal" di baris judul; "Hapus Jadwal per Tanggal" dan "+ Tambah Kegiatan Khusus" di baris bawahnya | Satu baris: "Hapus per Tanggal", "Kegiatan Khusus", impor | Medium | `components/list/ScheduleToolbar.tsx` | Fixed | Dua baris, teks sama dengan Figma |
| 04-21 | Semua halaman section 04 | Subjudul | Tidak ada (kecuali impor) | Ada | Low | lima halaman | Fixed | Dihapus; subjudul impor tetap |
| 04-22 | Semua halaman section 04 | Jarak header-filter-info-tabel | 24; daftar jadwal 24 lalu 10 | 16; daftar jadwal 16 lalu 28 | Medium | lima halaman | Fixed | 24; daftar jadwal 24 lalu 10 |
| 04-23 | Bilah pilihan 4.1-42 | Teks tombol; jarak | 12; 10 | 16; 28-32 | Medium | `components/list/SelectionBar.tsx` | Fixed | 12; 10 |
| 04-24 | Ubah jadwal 4.1-17 | Susunan isian | Tanggal penuh; dua jam 50:50; kelas, mapel, guru penuh | Tanggal dan dua jam sebaris (pesan salah patah tiga baris); kelas dan mapel sebaris | Medium | `components/list/EditScheduleModal.tsx` | Fixed | Sama dengan Figma |
| 04-25 | Tambah kegiatan 4.1-47 | Susunan isian | Satu isian per baris | Tiga baris campuran | Medium | `components/list/AddActivityModal.tsx` | Fixed | Satu isian per baris |
| 04-26 | Hapus jadwal 4.1-27 | Isi modal | "Hapus jadwal?", ringkasan, kotak merah, "Hapus permanen" | "Hapus jadwal ini?" + satu kalimat, "Hapus" | Medium | `pages/ScheduleListPage.tsx` | Fixed | Sama dengan Figma |
| 04-27 | Batalkan kegiatan 4.1-39 | Isi modal | Judul, ringkasan, kotak merah, "Batalkan & Hapus" | Satu kalimat; tidak menyebut notifikasi ke siswa | Medium | `pages/SchoolActivityPage.tsx` | Fixed | Sama dengan Figma |
| 04-28 | Edit kegiatan 4.1-38 | Judul, keterangan, kelas peserta, tombol | Nama di judul, keterangan, kelas peserta, "Simpan Perubahan" | Tidak ada nama, keterangan, kelas; "Simpan" | Medium | `pages/SchoolActivityPage.tsx` | Partial | Nama, keterangan, "Simpan Perubahan" ada; kelas peserta tampil terkunci karena API ubah belum menerimanya |
| 04-29 | Kegiatan 3223:140240 | Letak tab | Di atas judul | Di bawah judul | Low | `pages/SchoolActivityPage.tsx` | Fixed | Di atas judul |
| 04-30 | Jadwal mengajar/kelas 3223:152263 | "Harian"/"Mingguan" | Sebaris dengan tombol minggu, jarak 8 | Di kanan judul | Medium | `pages/TeachingSchedulePage.tsx` | Fixed | Sebaris dengan tombol minggu, jarak 8 |
| 04-31 | M hari libur 3223:159606 | Banner | "Hari Libur: nama" di atas daftar | Tidak ada; nama hari libur tidak pernah tampil | Medium | `pages/TeachingSchedulePage.tsx` | Fixed | "Hari Libur: Hari Raya Natal" di atas daftar |
| 04-32 | M 3223:159672 | Jarak navigasi-"Hari Ini"-daftar; memuat | 16; empat blok 100 | 8; kotak "Memuat data…" | Low | `pages/TeachingSchedulePage.tsx`, `components/grid/TeachingDayList.tsx` | Fixed | 16; empat blok 100 |
| 04-33 | Waka kesiswaan 3223:160223 | Kolom | Tanggal, Jam, Kelas, Mapel / Kegiatan, Guru, Tipe | Ada "No", tidak ada "Tipe" | Medium | `pages/ScheduleListPage.tsx` | Fixed | Enam kolom sama dengan Figma |
| 04-34 | Waka kesiswaan 3223:160223 | Filter | Guru; tanpa cari | Tanpa Guru; ada cari | Low | `components/list/ScheduleFilterBar.tsx` | Partial | Filter Kelas dan Mapel disembunyikan (04-47); filter Guru tidak ditambah, cari tetap ada |
| 04-35 | Pola 3223:140007 | Judul dan info | "Pola Jadwal Mingguan — 2026/2027 — Semester 1"; "Berlaku mulai hari ini ke depan; jadwal masa lalu tetap utuh." | Tahun di subjudul; kalimat info berbeda | Low | `pages/WeeklyPatternPage.tsx` | Fixed | Judul dan kalimat info sama; tahun masih tetap di kode (04-37) |
| 04-36 | Pola 3223:140007 | Aksi | Ubah, Nonaktifkan | Ada juga "Hapus" | Low | `pages/WeeklyPatternPage.tsx` | Open | Pertanyaan 3 |
| 04-37 | Nilai yang ditulis tetap di kode | Data | Dari server | Tahun "2026/2027, Semester 1"; "Semua kelas aktif (12)" (backend uji tidak punya 12); kegiatan selalu "Kegiatan khusus" dan absensi selalu "Belum ada" | High | `pages/WeeklyPatternPage.tsx`, `components/list/AddActivityModal.tsx`, `services/activityService.ts` | Partial | "(12)" dihapus; tahun, sumber, dan status absensi masih tetap di kode (pertanyaan 3) |
| 04-38 | Kotak info dan bahaya, toggle | Komponen | - | JSX lokal menduplikasi `ui/Alert` dan `ui/Toggle` | Medium | `pages/*`, `components/holiday/*`, `components/pattern/*` | Fixed | Memakai `ui/Alert` dan `ui/Toggle`; `HolidayStatusToggle.tsx` dihapus |
| 04-39 | Semua isian di modal | Prop | - | `wrapperClassName` tidak dikenal `ui/Input`: jarak diabaikan, peringatan React di console, 13 galat tipe | Medium | enam file | Fixed | Prop dihapus; peringatan React dan 13 galat tipe hilang |
| 04-40 | Daftar jadwal halaman 2 | Nomor baris | Lanjut | Mulai lagi dari 1 | Medium | `components/shared/ScheduleDataTable.tsx` | Fixed | Nomor ditambah jumlah baris halaman sebelumnya (dari kode, lihat "Yang belum dicek") |
| 04-41 | M hapus per tanggal | Tombol | Terlihat utuh | "Batal" terpotong di kiri modal | Medium | `components/list/DeleteByDateModal.tsx` | Fixed | Dua tombol terlihat utuh |
| 04-42 | Impor 3223:138879 | Teks tombol | "Lihat jadwal", "Impor file lain", "Coba lagi", "Unggah ulang", "Ganti file"; "Impor gagal diproses. Coba lagi."; "Hanya menerima file .xlsx" | Huruf besar tiap kata; "Import gagal..."; ada "maksimal 5 MB" | Low | `imp/components/*` | Partial | Teks tombol sama; "maksimal 5 MB" dipertahankan karena batasnya memang diperiksa |
| 04-43 | Impor 3223:137489 | Jarak langkah-isi | 24 | 16 | Low | `imp/pages/ImportSchedulePage.css` | Fixed | 24 |
| 04-44 | Impor 4.1-40 | Banner "Target Import: Tahun Ajaran ..." | Ada | Tidak ada | Medium | `imp/pages/ImportSchedulePage.tsx` | Open | Pertanyaan 3 |
| 04-45 | Banner di dalam modal: data berubah, terkunci, libur, bentrok (4.1-18 s.d. 20, 45) | Tampilan | Banner | Toast, pesan server tetap terbaca | Low | `components/list/EditScheduleModal.tsx`, `components/pattern/PatternSlotDialog.tsx` | Fixed | `ui/Alert` di dalam modal |
| 04-46 | 04.1 dan 04.8 | Isi ganda dan bertentangan | Lihat "Tumpang tindih" | Mengikuti 04.1, kecuali hapus per tanggal (hanya ada di 04.8) | Medium | - | Fixed | 04.1 acuan resmi (keputusan user). 04.8 disamakan, lihat bagian F |
| 04-47 | Waka kesiswaan, daftar jadwal 3223:160223 | Pilihan filter Kelas dan Mapel | Daftar kelas dan mapel | Hanya "Semua": `/teachers` ditolak (403) sehingga seluruh pilihan gagal dimuat. Ditemukan saat Phase C | High | `services/scheduleService.ts:109` | Fixed | Keputusan user: filter Kelas dan Mapel disembunyikan; `/classes`, `/subjects`, `/teachers` tidak diminta lagi. `/classes` sebenarnya boleh dibaca peran ini |

### Tumpang tindih 04.1 dan 04.8

| Layar | 04.1 | 04.8 | Sama? |
|---|---|---|---|
| Tambah slot pola | frame 43 | frame 01 | Sama |
| Tambah hari libur, tambah kegiatan | frame 46, 47: tombol kanan | frame 04, 07: tombol kiri | Hanya letak tombol berbeda |
| Nonaktifkan pola | frame 35: ringkasan + kotak merah, "Nonaktifkan Pola" | frame 09: teks pendek, "Nonaktifkan" | Bertentangan |
| Edit hari libur | frame 36: tanggal terkunci + info | frame 05: tanggal terlihat bisa diubah | Bertentangan |
| Edit kegiatan | frame 38: nama di judul, chip kelas, info | frame 08: judul polos, dropdown kelas | Bertentangan |
| Judul halaman pola | "— 2026/2027 — Semester 1" | "— 2026/2027, Ganjil" | Bertentangan |
| Aktif/nonaktifkan hari libur, hapus per tanggal, memuat, gagal, kosong, sukses | - | frame 02, 03, 06, 10 s.d. 14 | Hanya di 04.8 |

Tabel di atas adalah keadaan sebelum 04.8 diubah. User memutuskan 04.1 yang berlaku; perubahan ada di bagian F.

## C. Perubahan kode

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

## D. Kepatuhan

| Rule | File | Pass / Fail | Note |
|---|---|---|---|
| Komponen bersama dipakai apa adanya | semua | Pass | Tidak ada perubahan atau timpaan CSS |
| Page tanpa fetch, state, validasi baru | `pages/*` | Pass | State lama di page (`useState`) tidak disentuh |
| Component tanpa fetch dan validasi baru | `components/*` | Pass | Validasi manual lama di modal tidak disentuh |
| Tanpa dependency dan perubahan API | - | Pass | |

## E. Regresi

| Pemeriksaan | Hasil |
|---|---|
| Build | Lulus |
| Type-check | 19 galat, baseline 34; tidak ada galat baru. Tiga sisa di section ini sudah ada sebelumnya (`HolidayDialog.tsx` 2, `PatternSlotDialog.tsx` 1) |
| Lint | 75 peringatan, sama dengan baseline |
| Render ulang | 72 state di 1440 dan 72 di 390 (termasuk `/kelas`); tidak ada geser horizontal halaman. Tabel di HP digeser di dalam kotaknya, seperti sebelumnya |
| Fungsi, respons tiruan | Ubah jadwal, hapus per tanggal, nonaktifkan pola, validasi form, pesan duplikat hari libur, impor sampai selesai: lulus |
| Console | Peringatan `wrapperClassName` hilang; tidak ada galat tak tertangani |
| Putaran kedua | Build lulus, 75 peringatan lint, 18 galat tipe. 47 state di 1440 dan 47 di 390 dengan respons tiruan (409, 422, 500, 502, sukses): pesan tampil, isian tetap, tidak ada pindah halaman atau geser horizontal |
| Endpoint kembalikan | Ada di `routes.go` dan di backend uji: ID yang tidak ada dijawab `SCHOOL_ACTIVITY_NOT_FOUND` |

Yang belum dicek:

- Simpan dan hapus sampai tersimpan di backend asli; semua permintaan tulis dijawab respons tiruan.
- Nomor baris di halaman 2 (04-40): data uji hanya 10 jadwal, satu halaman.
- Isi pola mingguan dan hari libur asli: backend uji kosong, jadi datanya tiruan.
- Akun rangkap guru + wali (04-14): tidak dirender.
- 92 frame hanya dibandingkan lewat teks, posisi, dan ukuran, tanpa gambar.
- Tab "Rekap Absensi" dan kegiatan sekolah milik wali kelas: bagian section 08.

## F. Perubahan Figma di 04.8 (izin khusus user)

04.1 adalah acuan. Yang diubah hanya bagian yang bertentangan; nama frame, posisi, dan ID tetap, tidak ada node yang dihapus. Titik pemulihan: versi "Sebelum ubah 04.8 agar sama dengan 04.1" di riwayat versi Figma (ID 2436258248613813219). Hasil dibaca ulang dari node dan dibandingkan lewat gambar.

| Frame 04.8 | Node | Sebelum | Sesudah (sama dengan 04.1) |
|---|---|---|---|
| Judul pola di 8 frame: 3223:160483, 161110, 161476, 161604, 161740, 161793, 161841, 161889 | 3223:160513, 161140, 161506, 161634, 161770, 161823, 161871, 161919 | "Pola Jadwal Mingguan — 2026/2027, Ganjil" | "Pola Jadwal Mingguan — 2026/2027 — Semester 1" |
| Nonaktifkan pola 3223:161476 | 161597 judul; 161598 keterangan; 161599 kaki; 161602, 161603 tombol; ringkasan dan kotak merah baru | "Nonaktifkan Pola?"; "Jadwal masa depan tanpa riwayat dihapus; masa lalu tetap utuh."; tombol kiri; "Nonaktifkan" | "Nonaktifkan Pola Jadwal Mingguan?"; "Konfirmasi penonaktifan slot pola mingguan berikut:"; ringkasan empat baris; kotak merah; tombol kanan; "Nonaktifkan Pola" |
| Edit hari libur 3223:160987 | 161097, 161098 isian tanggal; 161101, 161103 nama; 161104 kalimat; 161105 kaki; keterangan, "Terkunci", dan info baru | Tanggal "25/12/2026" terlihat bisa diubah, garis merah; "Libur Akhir Semester"; "Jadwal pelajaran tanpa riwayat pada tanggal ini dibatalkan."; tombol kiri | Tanggal "17 Agustus 2026" terkunci; "Hari Kemerdekaan Republik Indonesia"; keterangan dan kotak info; kalimat lama disembunyikan; tombol kanan |
| Edit kegiatan 3223:161356 | 161454 judul; 161456 s.d. 161466 isian; 161468 s.d. 161470 kelas; 161471 kaki; keterangan, chip, dan info baru | "Edit Kegiatan Sekolah"; jam bertumpuk; "Kelas peserta ▾" berupa dropdown; tombol kiri | "Edit Kegiatan Sekolah — Upacara 17 Agustus"; keterangan; dua jam sebaris; chip kelas dengan satu terkunci; info; tombol kanan |

## Pertanyaan untuk user

Sudah diputuskan: 04.1 acuan resmi, pesan gagal di modal/halaman, isian nama kegiatan, kembalikan ke jadwal, filter waka kesiswaan disembunyikan, pencarian lintas halaman tidak perlu.

1. **Tombol "Ubah" di baris kegiatan.** Figma menampilkannya di menu, tetapi backend selalu menolak jadwal yang sudah menjadi kegiatan. Sembunyikan?
2. **Jadwal mengajar dan kelas (04-14, 15, 16).** Tambahkan tab untuk guru yang juga wali, tombol "Absen Sekarang" untuk wali, dan kartu khusus saat belum punya kelas atau jadwal?
3. **Admin (04-17, 28, 36, 37, 44).** Tambahkan konfirmasi sebelum mengubah status libur? Boleh kelas peserta diubah (butuh backend)? Hapus tombol "Hapus" di pola? Ambil tahun ajaran, sumber, dan status absensi dari server, termasuk untuk banner target impor?
4. **Figma 04.1, nonaktifkan pola (3223:147431).** Kotak ringkasan terpotong (tinggi dikunci 80, isinya empat baris). Tidak disentuh karena di luar izin. Boleh dirapikan?
