# Section 08 · Absensi Kegiatan Sekolah

- Mode: `full`. Subsection 08.1 s.d. 08.7, 94 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): teks 40 frame, posisi 3 frame utama, gambar 21 frame perwakilan. Frame waka kurikulum tidak dibuka satu per satu; namanya sama dengan milik admin.
- Semua permintaan tulis dicegat di browser; tidak ada data uji yang diubah.
- `SchoolActivityPage.tsx` sudah di-commit pihak lain (01445fb), lalu dirapikan untuk 08-15 dan 08-16.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 08.1 admin | Incomplete | Minor | Working | 08-17, 08-19 |
| 08.2 waka kesiswaan | Incomplete | Minor | Working | 08-17, 08-19 |
| 08.3 guru mata pelajaran | Complete | Match | Working | - |
| 08.4 siswa inti | Complete | Match | Working | - |
| 08.5 siswa | Complete | Match | Working | - |
| 08.6 waka kurikulum | Incomplete | Minor | Working | 08-17, 08-19 |
| 08.7 wali kelas | Incomplete | Minor | Working | 08-18 |

## B. Temuan

Path relatif ke `src/features/schedule/`. "M" = 390.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 08-01 | Tab Absensi Kegiatan 3223:284674, 293588, 297174 | Isi | Lima filter dan tabel absensi semua kegiatan | Isian tanggal dan pilihan kegiatan bawaan peramban; tabel baru muncul setelah memilih satu kegiatan dan kelas | High | `components/ActivityAttendance.tsx:60` | Fixed | Tabel semua kegiatan dengan lima filter; default bulan berjalan. Kegiatan yang belum punya catatan dibuka lewat filter Kegiatan, lalu "Lihat peserta" |
| 08-02 | Koreksi 3223:285200, 285787, 288099 | Modal | Ringkasan, status baru, catatan, alasan, "Simpan Koreksi" | Isian alasan dan tombol di dalam baris; catatan tidak bisa diubah; tanpa ringkasan | High | `components/ActivityAttendance.tsx:140` | Fixed | Modal 560 dengan ringkasan, status, catatan, alasan. Isi `PATCH` dan `POST` dicek dari permintaan yang dicegat |
| 08-03 | Lihat peserta 3223:288682, 294052, 301183 | Panel samping | Jumlah terisi/belum, daftar siswa dan status | Tidak ada; hasil izin tampil sebagai "approved"/"rejected" | High | `components/ActivityAttendance.tsx:136` | Fixed | Panel 478 dengan jumlah terisi/belum; admin dan waka kurikulum mendapat tombol "Input". Esc menutup |
| 08-04 | Koreksi gagal 3223:286374, 287554, 291792 | Pesan | Data berubah, data tidak ditemukan, alasan wajib | Satu baris teks di bawah tabel; isian langsung hilang saat data berubah | High | `components/ActivityAttendance.tsx:117` | Fixed | Data berubah: pesan + "Muat Ulang", isian tetap ada; tidak ditemukan: tampilan sendiri; alasan kosong: 0 permintaan |
| 08-05 | Export 3223:289554, 290618 | Pesan | "File tersimpan di Unduhan"; "Tidak ada data pada rentang ini untuk diekspor." | Teks lain; tombol mati saat kosong tanpa penjelasan | Low | `components/ActivityRecap.tsx:88` | Fixed | Kedua pesan tampil sebagai toast. "Proses asinkron" (3223:290086) tidak dibuat: backend langsung mengirim file |
| 08-06 | Kegiatan hari ini 3223:310067, 306091, 310164; M 310249, 310339, 310393 | Kartu | Kartu per kegiatan: progres, tanda hari libur, "Absen Sekarang"/"Lanjutkan Absen"/"Lihat / Ubah" | Tidak ada | Critical | `components/ActivityAttendance.tsx` | Fixed | Kartu, progres, tanda hari libur, tiga jenis tombol, dan keadaan kosong. Kartu di `/dashboard` masih data contoh, bagian section 14 |
| 08-07 | Form ceklis 3223:306152, 308000, 308323 | Isi | Pilih Semua Hadir, chip status, sumber isian, catatan, jumlah terisi | Dropdown per siswa, tanpa catatan, sumber, atau jumlah | High | `components/ActivityAttendance.tsx:127` | Fixed | Route baru `/kegiatan-sekolah/:id/kelas/:classId`. Chip 86x34, "Dispensasi" 106 supaya tanda centang muat. M: kartu per siswa, tombol simpan menempel di bawah |
| 08-08 | Form gagal 3223:307253, 307299, 307337, 307678, 310210 | Pesan | Kelas tidak terdaftar, kegiatan tidak ada, catatan > 255, data bentrok, kelas lain | Pesan server saja; saat bentrok semua isian dibuang | High | `components/ActivityAttendance.tsx:117` | Fixed | Lima keadaan tampil. Saat bentrok hanya baris yang bentrok yang dibuang, isian siswa lain tetap ada |
| 08-09 | Riwayat Kegiatan Kelas 3223:308710, 309476, 309894, 309981; M 312550 | Halaman | Rentang, filter kegiatan, progres, "Lihat / Ubah" | Tidak ada | Critical | - | Fixed | Route baru `/kegiatan-sekolah/riwayat`, 8 per halaman. M: kartu dan lembar filter. Kolom ringkasan status: lihat 08-18 |
| 08-10 | Unduh Rekap wali 3223:308953, 309227, 309641; M 312633 | Pilihan rentang | Bulan ini, semester ini, rentang khusus | Hanya unduh sesuai filter tabel | Medium | `components/ActivityRecap.tsx:88` | Fixed | Modal dengan tiga pilihan rentang. Beda dari Figma: modal, bukan menu, karena tidak ada komponen menu bersama |
| 08-11 | Tidak punya akses 3223:296973, 297040, 297107, 293548, 296933, 306049 | Teks | Menyebut siapa yang boleh | "Anda tidak memiliki izin untuk membuka halaman ini." | Low | `routes.tsx:48` | Fixed | Teks menyebut siapa yang boleh, juga untuk form ceklis dan riwayat |
| 08-12 | Tabel 3223:284674 | Kolom | Tanggal, Kegiatan, Kelas, Siswa, Status, Sumber, Catatan & alasan, Aksi; 10 per halaman | Tanggal di bawah nama kegiatan; siswa di depan; catatan hilang kalau ada alasan koreksi; 20 per halaman | Medium | `components/ActivityRecap.tsx:171` | Fixed | Delapan kolom, 10 per halaman; catatan dan alasan tampil bersama; kolom Aksi berakhir di x=1402 |
| 08-13 | Kosong dan gagal 3223:292381, 291687 | Teks | "Belum ada data absensi kegiatan pada filter ini" | Kalimat lain | Low | `components/ActivityRecap.tsx:169` | Fixed | Teks kosong sesuai; gagal memakai `StateBox` + "Coba lagi" |
| 08-14 | Struktur kode | sop-react | API di service, logika di hook, validasi skema | Komponen memanggil API dan memvalidasi sendiri | Medium | `components/ActivityAttendance.tsx`, `ActivityRecap.tsx` | Fixed | API di service, logika di hook, validasi Zod |
| 08-15 | Kepala halaman 3223:284674 | Judul, tab, tombol | "Absensi Kegiatan Sekolah" + keterangan; dua tab lepas; Export di kanan judul | "Kegiatan Sekolah"; tiga tab dalam satu kotak; Export di kartu filter | Medium | `pages/SchoolActivityPage.tsx:248` | Fixed | Judul dan keterangan per peran (waka kesiswaan tanpa kata "koreksi"); dua tab lepas berjarak 8; Export di kanan judul; jarak antar blok 20. Di tab "Daftar Kegiatan" tab juga di bawah judul, padahal frame 3223:140240 menaruhnya di atas: disamakan supaya letak tab tidak berpindah |
| 08-16 | Halaman wali 3223:310067 | Tab | Tanpa tab, langsung kartu hari ini | Tab "Absensi Kegiatan" dan "Rekap Absensi" | Low | `pages/SchoolActivityPage.tsx:95` | Fixed | Tanpa tab, langsung kartu hari ini dengan tautan "Riwayat Kegiatan Kelas". Judul tetap "Kegiatan Sekolah", bukan "Beranda" seperti frame, karena ini bukan halaman beranda |
| 08-17 | Baris belum diabsen 3223:288099 | Data | Peserta yang belum diabsen ikut di tabel, tombol "Input Absensi" | API hanya mengirim yang sudah tercatat | Medium | BE `GET /activity-attendances` | Open | Menunggu backend (KEKURANGAN-BE nomor 10). Sementara lewat "Lihat peserta" lalu "Input" |
| 08-18 | Ringkasan status 3223:308710 | Data | "H 26 · I 2 · S 1 · A 1 · D 0" | API tidak mengirim jumlah per status | Medium | BE `GET /classes/my/school-activities` | Open | Menunggu backend (KEKURANGAN-BE nomor 11); kolomnya tidak ditampilkan |
| 08-19 | Hasil izin di tabel 3223:284674 | Data | "Dari Izin/Sakit Disetujui" / "Dari Pengajuan Ditolak (Alpha)" | API tabel tidak mengirim hasil pengajuan | Low | BE `GET /activity-attendances` | Open | Menunggu backend (KEKURANGAN-BE nomor 12); hasilnya sudah tampil di panel peserta dan form ceklis |

Cek ulang dari section 04 dan 05: warna lencana status (hadir hijau, izin biru, sakit kuning, alpha merah) tampil benar untuk admin dan wali.

### Fungsi tab "Rekap Absensi" sebelum dan sesudah dihapus

Isi tab itu sama dengan tabel "Absensi Kegiatan" tanpa kolom koreksi.

| Fungsi | Admin, Waka Kurikulum | Waka Kesiswaan | Wali Kelas |
|---|---|---|---|
| Filter tanggal, kelas, kegiatan | Absensi Kegiatan | Absensi Kegiatan | Riwayat Kegiatan Kelas › Per siswa (dipindahkan) |
| Filter status, sumber | Absensi Kegiatan | Absensi Kegiatan | Riwayat › Per siswa (dipindahkan; sebelumnya hanya ada di tab yang dihapus) |
| Daftar per siswa: catatan dan alasan koreksi | Absensi Kegiatan | Absensi Kegiatan | Riwayat › Per siswa (dipindahkan; alasan koreksi hanya ada di sini) |
| Lihat peserta | Absensi Kegiatan | Absensi Kegiatan | Riwayat › Per siswa; form ceklis |
| Koreksi | Absensi Kegiatan (tidak pernah ada di tab rekap) | Tidak punya izin, sama seperti sebelumnya | Lewat form ceklis: kartu hari ini dan "Lihat / Ubah" di Riwayat |
| Export Excel sesuai filter | Kanan judul | Kanan judul | Riwayat › Per siswa; "Unduh Rekap" di Per kegiatan |
| Pagination | Absensi Kegiatan | Absensi Kegiatan | Kedua tampilan Riwayat |

- Bukti: tiap filter, halaman 2, peserta, dan export dijalankan di browser dan permintaannya dicocokkan. Semua peran memakai endpoint yang sama seperti sebelumnya.
- Peran lain: `/kegiatan-sekolah` hanya terbuka untuk Admin, kedua Waka, dan Wali Kelas. Guru mapel, siswa inti, dan siswa tetap mendapat "Tidak Punya Akses" (dicoba), jadi tidak ada yang kehilangan fungsi.
- Pilihan "Per kegiatan / Per siswa" tidak ada di Figma; ditambahkan supaya fungsi wali tidak hilang.

### Tab duplikat di Figma

Tidak ada, jadi Figma tidak diubah dan tidak ada titik pemulihan yang dibuat. Dicek: semua frame Epic 08 milik admin, kedua waka, dan wali, serta 10 frame Kegiatan Sekolah di Epic 04. Baris tab di sana hanya berisi "Daftar Kegiatan" dan "Absensi Kegiatan".

## C. Perubahan kode

Path relatif ke `src/features/schedule/`.

| File | Change | Reason |
|---|---|---|
| `pages/SchoolActivityPage.tsx` | Tab "Rekap Absensi" dihapus; judul, keterangan, tab, dan letak Export; halaman wali tanpa tab | 08-15, 08-16 |
| `components/ActivityAttendance.tsx` | Dihapus: halaman memanggil kartu dan tabel langsung | 08-15, 08-16 |
| `components/ActivityRecap.tsx` | Kolom, filter kegiatan, koreksi, panel peserta, teks; tombol Export dipisah supaya bisa di kanan judul | 08-01, 08-05, 08-12, 08-13, 08-15 |
| `components/activity/ActivityHistory.tsx`, `hooks/useActivityHistory.ts` | Pilihan "Per kegiatan / Per siswa" | 08-16 |
| `hooks/useActivityRecap.ts`, `components/activity/activity.css` | Data hanya dimuat saat tabel tampil; jarak blok 20 | 08-15 |
| `components/activity/` (baru, 11 file) | Lencana, avatar, modal koreksi, panel peserta, kartu hari ini, form ceklis, riwayat, unduh, CSS | 08-02 s.d. 08-10 |
| `hooks/useActivityRecap.ts`, `useActivityCorrection.ts`, `useActivityChecklist.ts`, `useChecklistNote.ts`, `useActivityHistory.ts` (baru) | Data, filter, simpan, penanganan bentrok, export | 08-04, 08-08, 08-14 |
| `services/activityAttendanceService.ts`, `interface/activityAttendance.ts`, `utils/activityAttendance.ts` (baru) | Panggilan API, tipe, format tanggal dan rentang | 08-14 |
| `schemas/activityAttendanceSchema.ts` (baru) | Validasi Zod: status, catatan 255, alasan, rentang tanggal | 08-04, 08-08 |
| `pages/ActivityChecklistPage.tsx`, `pages/ActivityHistoryPage.tsx` (baru) | Halaman form dan riwayat | 08-07, 08-09 |
| `routes.tsx` | Dua route baru khusus wali kelas; teks akses ditolak | 08-07, 08-09, 08-11 |

Tidak ada komponen bersama yang diubah. `ActivityRecap` dipakai `SchoolActivityPage.tsx` dan `ActivityHistory.tsx`.

## D. Kepatuhan

| Rule | File | Pass / Fail | Note |
|---|---|---|---|
| Page tanpa state dan API | `pages/Activity*Page.tsx` | Pass | |
| API hanya di service, validasi skema | `hooks/useActivity*`, `services/` | Pass | |
| Komponen bersama dipakai | `components/activity/` | Pass | Chip status dibuat lokal: tidak ada padanannya di `src/components/` |
| sop-react | `pages/SchoolActivityPage.tsx` | Fail | Lama: state dan effect daftar kegiatan masih di page; tidak dipindah karena di luar 08-15 dan 08-16 |

## E. Regresi

- Type-check 13 galat, sama dengan baseline. Build di folder kerja berhasil.
- Lint 69 baris, naik 2 dari 67. Keduanya di `routes.tsx` untuk dua halaman lazy baru, peringatan yang sama dengan enam halaman lama di file itu.
- Setelah 08-15 dan 08-16: type-check 13 galat, tidak ada peringatan lint baru di berkas yang diubah, build berhasil. Dijalankan di 1440 dan 390 untuk admin, kedua waka, waka rangkap, dan wali; tanpa geser samping. Fokus keyboard tetap di tab setelah berpindah.
- Semua state dijalankan di 1440 dan 390 tanpa galat halaman, galat konsol, atau geser samping.
- Semua POST/PATCH dicegat. Dua unduhan Excel pertama sampai ke backend uji; backend mencatat setiap export di log aktivitas, jadi ada dua catatan export baru di sana. Unduhan berikutnya dicegat.

## Yang belum dicek

- Simpan dan koreksi sungguhan ke backend uji (dilarang mengubah data uji).
- Akun yang sekaligus Admin/Waka dan wali kelas: kartu dan tabel tampil bersama, belum dibuka karena tidak ada akun ujinya.
- State memuat, dan rentang tanggal tidak valid (DatePicker menukar tanggal terbalik; hanya bisa muncul lewat "Reset").
- Isi file Excel; daftar lebih dari 12 siswa; lebar antara 390 dan 1440.
- Tidak ada tes otomatis: proyek belum punya perangkat tes.

## Pertanyaan untuk user

1. **Kepala halaman dan tab (08-15, 08-16).** Selesai. Keputusan user: tab "Rekap Absensi" dihapus tanpa fungsi yang hilang.
2. **"Semester ini" pada Unduh Rekap** Ditutup. Keputusan user: tetap Januari–Juni dan Juli–Desember untuk sekarang. Wali kelas tidak punya izin membaca `GET /academic-years` (`403`), dicatat di KEKURANGAN-BE nomor 14.
