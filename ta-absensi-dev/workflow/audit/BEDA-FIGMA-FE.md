# Beda Figma dan FE, epic 01 sampai 14

Dibuat 24 Des 2026 dari laporan `audit/sections/`, keputusan di `KEPUTUSAN-USER.md`, `audit/KEKURANGAN-BE.md`, dan pengecekan kecil di kode. Figma tidak dibuka ulang.

**Status kode (24 Des 2026, malam):** bagian "Kode" untuk keputusan nomor 1 sampai 23 sudah dikerjakan, dan kotak 04-B sudah dirapikan di Figma. Baris 05-20 juga sudah dikerjakan. Kolom FE di tabel masih menggambarkan keadaan sebelum perbaikan. Yang tersisa di baris itu hanya bagian PRD, Figma, atau backend.

## Cara membaca

- Satu baris berisi satu hal yang tampil atau bekerja berbeda antara Figma dan FE sekarang.
- **ID** sama dengan nomor temuan di laporan section. ID berhuruf (misalnya 01-A) tidak punya nomor temuan di laporan.
- **Menurut PRD**: "Epic 5 baris 115" berarti baris 115 di `PRD EPIC/PRD_Epic05_...md`. "Desain 5" berarti `PRD DESAIN/PRD_Desain_Epic5_...md`.
- **Keputusan user**: "No. 7" berarti nomor di tabel `KEPUTUSAN-USER.md`. Status pengerjaannya ada di bagian atas file itu.
- **Yang perlu diperbaiki** dimulai dengan tempatnya. Tulisan "saran:" berarti usulan, bukan keputusanmu.
- Isi **Cek** dengan `[x]` kalau sudah kamu cocokkan dengan PRD.
- Gaya komponen (warna, font, ukuran komponen, jarak kecil di dalamnya, lebar dropdown filter dan kolom cari) ikut kode atas keputusanmu. Perbedaan itu tidak dirinci.

## Prioritas

Penilaian Claude dari isi tiap baris, boleh diubah tim. Epic 01 sampai 14: 2 Kritis, 19 Tinggi, 27 Sedang, 60 Rendah.

- **Kritis**: data bisa salah tersimpan, atau data orang lain bisa terlihat.
- **Tinggi**: aturan atau fungsi utama tidak jalan, atau angka dan keterangan yang tampil bisa salah.
- **Sedang**: fungsinya jalan, tetapi ada bagian yang kurang atau harus memutar.
- **Rendah**: teks, tampilan, pelengkap, atau hanya Figma/PRD yang perlu disamakan.

**Kritis:**

- **05-32, status awal ceklis.** Semua siswa sudah terisi Hadir, jadi siswa yang belum diperiksa bisa tersimpan Hadir.
- **05-19, riwayat surat siswa inti.** Surat teman sekelas ikut terkirim (KEKURANGAN-BE 15).

## Cek dulu

Butir ini bertentangan dengan PRD atau bisa membuat sistem salah.

1. **Panjang OTP (01-A).** Diputuskan 6. Backend (commit 9cc9860) dan FE sudah 6. Sisa pekerjaan: PRD Epic 1 F1.6 (baris 87, 522, 534, 538) dan PRD Utama (baris 144, 472) masih menulis 8. Isinya huruf besar dan angka, bukan angka saja.
2. **Batas salah OTP (01-21).** Diputuskan 5, sama dengan backend dan PRD Epic 1 baris 527. FE masih menulis 3, akan memakai sisa percobaan dari server.
3. **Tombol "Verifikasi" setelah kirim ulang (01-22).** Figma menghilangkannya. Kalau ditiru persis, kode baru tidak bisa dikirim. Saran: hilangkan atau matikan hanya saat kode sudah tidak berlaku.
4. **Status awal ceklis (05-32).** Diputuskan ikut PRD Epic 5 baris 115: kosong, guru wajib mengisi. Yang izinnya disetujui terisi otomatis.
5. **Izin ditolak di ceklis (05-32).** Diputuskan ikut PRD Epic 5 baris 118: terisi Alpha. Surat pulang dan dispensasi tidak mengubah status otomatis (baris 737).
6. **Draft jurnal (07-23).** Kamu memilih guru menekan Simpan sendiri. PRD Epic 7 baris 171 dan 189 meminta kirim ulang otomatis saat koneksi pulih.
7. **Filter waka kesiswaan di Daftar Jadwal (04-34, 04-47).** Kamu memilih filter Kelas dan Mapel disembunyikan. PRD Epic 4 baris 423 dan 447 meminta lima filter lengkap untuk peran ini.
8. **Tombol "Ubah" di baris kegiatan (04-A).** Diputuskan ikut PRD Epic 4 baris 538 dan 615: tetap ada dan membuka form ubah kegiatan. Tombol "Hapus" masih tampil di baris itu, padahal harus disembunyikan (Desain 4 baris 252).
9. **Halaman akses ditolak (02-01, 03-05).** Kamu memilih "Kembali ke Beranda". PRD Epic 2 baris 946 menulis "Tidak Punya Akses" dan "Kembali ke Dashboard".
10. **Keluar saat server gagal (01-32).** Kamu memilih tetap keluar dari perangkat. Desain 1 baris 248 meminta pesan "Gagal keluar..." dan coba lagi. Epic 1 baris 323 meminta sesi dihapus di server; dengan pilihanmu sesi di server bisa tertinggal.
11. **Ubah kelas nonaktif (03-22).** Kamu memilih ikut Figma (tombol mati). PRD Epic 3 baris 382 dan 408 masih mengatur cara mengubah kelas lama.
12. **Hapus mapel yang dipakai (03-29).** Kamu memilih ikut Figma (tombol ada, lalu ditolak). Ini cocok dengan Epic 3 baris 531 dan 558, tetapi Desain 3 baris 47 meminta tombolnya disembunyikan.
13. **Riwayat surat siswa inti (05-19).** Server mengirim surat sekelas, PRD Epic 5 baris 737 dan 745 hanya membolehkan unggahan sendiri. Dicatat di KEKURANGAN-BE nomor 15.
14. **"Semester ini" (08-A, 06-21).** FE memakai Januari-Juni dan Juli-Desember. Semester sebenarnya memakai tanggal mulai dan selesai tahun ajaran (Epic 3 baris 609), jadi isi unduhan bisa berbeda.
15. **Tombol "Absen Sekarang" untuk guru (04-15).** Diputuskan tampil hanya setelah guru konfirmasi hadir (Epic 5 baris 112). PRD Epic 4 baris 435 belum menyebut tombol ini.
16. **Koneksi putus saat migrasi (10-03).** Figma menulis "tidak ada data yang berubah". FE menulis "mungkin sudah berjalan", karena server bisa saja sudah selesai. Kalimat Figma bisa membuat migrasi dijalankan dua kali.
17. **Kelas tujuan sudah ada (10-A).** Figma punya status "Sudah Ada (Digabung)", tetapi server menolak migrasi kalau tahun ajaran tujuan sudah dibuat. Dicatat di KEKURANGAN-BE nomor 19.
18. **Menutup tab saat migrasi berjalan (10-07).** Figma menulis proses di server tidak batal. Di backend sekarang, koneksi yang putus bisa membatalkannya (KEKURANGAN-BE nomor 21).

## Epic 01: Login dan akun

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 01-A | Rendah | Kode OTP, lupa dan ganti kata sandi, semua peran | "6 digit" (3223:80620, 82147) | 6 karakter, huruf besar dan angka (sudah diubah) | 8 karakter: Epic 1 F1.6 baris 522, 534, 538; PRD Utama baris 144, 472 | No. 2: 6 karakter | PRD: ubah 8 menjadi 6. saran: Figma menulis "6 karakter", bukan "6 digit" | [ ] |
| 01-21 | Tinggi | OTP salah atau kedaluwarsa, semua peran | Kotak merah, "Sisa percobaan: N kali", tombol kirim ulang (3223:79918, 81111, 82621) | Hanya pesan server; sisa tetap "3 dari 3" | Sisa percobaan tampil, maksimal 5: Epic 1 F1.6 baris 527, 534; Desain 1 baris 355-357 | No. 2: ikut Figma, batas 5 kali | Kode: kenali galat salah dan kedaluwarsa, ambil sisa percobaan dari server | [ ] |
| 01-22 | Tinggi | OTP di HP setelah kirim ulang atau kuota habis | Tanpa "Verifikasi" dan deskripsi; kirim ulang nonaktif (3223:82334, 82288) | Keduanya ada; kirim ulang aktif | Kode baru harus bisa diverifikasi: Epic 1 F1.6 baris 549-551. "Verifikasi" nonaktif saat percobaan habis: Desain 1 baris 356 | No. 13: ikut Figma, tombol nonaktif | Kode: matikan tombol. saran: "Verifikasi" tetap ada selama kode masih berlaku | [ ] |
| 01-09, 01-28 | Sedang | Lengkapi data Google di HP; ganti kata sandi saat kuota habis | Tombol kirim nonaktif (3223:79352, 79389, 82438, 83283) | Tombol aktif | Batas kirim ulang membuat tombol nonaktif: Desain 1 baris 343, 360. Untuk NISN salah: Tidak diatur | No. 13: ikut Figma | Kode: nonaktifkan tombol | [ ] |
| 01-04, 01-06 | Rendah | Login, Daftar, Google, semua peran | Jarak judul ke subjudul 16, subjudul Daftar 13, jarak ke tombol di HP 16 (3223:77086, 77996, 78547) | 6, 15, dan 40 | Tidak diatur | No. 14: ikut kode | Figma: samakan jarak dengan kode | [ ] |
| 01-20 | Rendah | Kata sandi baru, desktop | Jarak daftar kekuatan ke "Konfirmasi" 11 (3223:80126) | 16 | Tidak diatur | Belum ada | Tidak ada: saran: biarkan, bedanya 5 px | [ ] |
| 01-29 | Rendah | Ganti kata sandi di HP, semua peran | Kepala berisi panah kembali dan judul (3223:83244) | Menu, lonceng, avatar | Tidak diatur | No. 10: disetujui, ikut Figma | Kode: saran: ubah kepala halaman | [ ] |
| 01-30 | Sedang | Tombol Keluar, semua peran | Ada dialog konfirmasi (3223:83504, E1-119, 122, 126) | Langsung keluar | Opsional: Epic 1 F1.3 baris 355. Disarankan: Desain 1 baris 242 | No. 10: disetujui, ikut Figma | Kode: saran: tambah dialog | [ ] |
| 01-31 | Rendah | Menu profil, semua peran | Surel, badge peran, item "Profil"; di HP lembar bawah (3223:83810, 84271, 85022) | Peran berupa teks, tanpa surel dan "Profil"; di HP dropdown | Surel dan badge ada, "Profil" tidak disebut: Desain 1 baris 237-241. Lembar bawah di HP: Desain 1 baris 256. Badge opsional: Epic 1 F1.8 baris 677 | No. 10: disetujui, ikut Figma | Kode + Figma: saran: tambah surel, badge, dan lembar bawah; hapus "Profil" di Figma karena halamannya tidak ada di PRD | [ ] |
| 01-32 | Tinggi | Keluar saat server gagal, semua peran | Toast "Gagal keluar, periksa koneksi Anda..." (3223:83504) | Tetap keluar dari perangkat, tanpa pesan | Toast gagal: Desain 1 baris 248. Sesi dihapus di server: Epic 1 F1.3 baris 323 | No. 12: tetap keluar | Figma + PRD: hapus toast itu dan tulis aturannya | [ ] |
| 01-33 | Rendah | Sesi berakhir, semua peran | Modal di E1-118, 124, 128; banner di E1-08 (3223:83504, 77086) | Banner di login | Modal atau notifikasi: Epic 1 F1.7 baris 608; Desain 1 baris 46, 193 | No. 11: banner di login | Figma: ganti modal menjadi banner | [ ] |
| 01-B | Rendah | Langkah lupa dan ganti kata sandi | Memakai "Kirim Kode Verifikasi" dan "Kirim Verifikasi" (3223:79467, 82377) | Lupa: "Kirim Kode Verifikasi"; ganti: "Kirim Verifikasi" | Tidak diatur | Belum ada | Figma: saran: pilih satu teks, lalu kode menyesuaikan | [ ] |

## Epic 02: Akun dan peran

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 02-01, 03-05 | Sedang | Akses ditolak di semua halaman, semua peran | Dua versi. Epic 02: "Akses Ditolak", "Kembali ke Dashboard" (3223:68247). Epic 03: "Anda tidak punya akses ke halaman ini" (3223:95243, 98254, 98926, 99381, 99601) | Tanpa kartu, "Tidak Punya Akses", "Kembali ke Beranda" | "Tidak Punya Akses" dan "Kembali ke Dashboard": Epic 2 F2.7 baris 946 | No. 15: satu kartu "Akses ditolak", "Kembali ke Beranda" | Kode + Figma + PRD: buat satu kartu, samakan teks di semua epic | [ ] |
| 02-06 | Tinggi | Tambah dan ubah akun, admin | "Menyimpan..." dan "Batal" nonaktif (3223:70922, 73463) | Tidak ada; bisa terkirim dua kali | Tombol dikunci saat menyimpan: Epic 2 F2.2 baris 360 | No. 3: kunci tombol | Kode: tambah status menyimpan | [ ] |
| 02-07, 02-34, 02-39, 03-04 | Tinggi | Simpan ditolak server di akun dan data master, admin dan waka kurikulum | Pesan sesuai sebab; "Hapus Permanen" nonaktif setelah ditolak (3223:70838, 70999, 73014, 73805, 74197, 85081) | Pesan umum; tombol tetap aktif | Pesan data berubah: Epic 2 baris 449, Epic 3 baris 101. Hapus ditolak bila ada riwayat: Epic 2 F2.6 baris 799 | No. 4: tampilkan sebab dari server | Kode: tampilkan sebab dan matikan tombol | [ ] |
| 02-11, 02-20, 02-28, 03-37 | Sedang | Memuat, kosong, gagal, tidak ditemukan di akun dan data master | Kepala tabel tetap ada, skeleton, ilustrasi, kartu di tengah (3223:70173, 70353, 70464, 74972, 75537, 108887) | Balok abu, kepala tabel hilang, selalu ada saran filter | State kosong, memuat, gagal wajib ada: Epic 2 baris 145, 224. Bentuknya: Tidak diatur | No. 16: satu tampilan, memuat memakai skeleton | Kode: buat satu tampilan bersama | [ ] |
| 02-24 | Sedang | Tombol yang tidak bisa dipakai di detail akun, admin | Tooltip gelap (3223:71650, 74646) | Teks bawaan browser, tidak terbaca di HP | Nonaktif dengan tooltip: Epic 2 F2.3 baris 394; Desain 2 baris 145, 147, 278 | No. 20: ikut Figma | Kode: buat tooltip | [ ] |
| 02-35 | Tinggi | Nonaktifkan dan hapus akun, admin | Peringatan jumlah jadwal dan riwayat (3223:76572) | Tampilan ada, tetapi tidak pernah muncul | Peringatan wajib: Epic 2 F2.4 baris 530, 646 | Belum ada | Backend: kirim `scheduled_count` dan `has_history` (KEKURANGAN-BE 8) | [ ] |
| 02-45, 03-31 | Rendah | Dialog, panel samping, dan tombol geser di akun dan data master | Bentuk modal, panel, dan toggle (3223:68246, 85081) | Dibuat sendiri per fitur | Panel atau modal: Epic 2 baris 685. Komponennya: Tidak diatur | No. 20: pakai komponen bersama | Kode: pindah ke komponen bersama | [ ] |
| 02-14, 02-18, 02-26 | Rendah | Daftar, ubah, dan detail akun, admin | Jarak 25, 13, dan 10 (3223:68695, 76895, 71762) | 16, 10, dan 8 | Tidak diatur | Belum ada | Tidak ada: saran: biarkan, hanya jarak kecil | [ ] |

## Epic 03: Data master

Kartu akses ditolak (03-05), pesan server (03-04), tampilan memuat (03-37), dan komponen ganda (03-31) digabung di epic 02.

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 03-A | Rendah | Kelas (tab Anggota), wali kelas, siswa inti, siswa | Tanpa kolom Posisi dan "Siswa Inti terisi" (3223:98254, 99381) | Keduanya ada (ringkasan hanya untuk wali) | Posisi siswa inti tampil: Epic 3 F3.3 baris 390, 412; Epic 9 F9.5 baris 393 | Dipertahankan di kode (laporan section 03, putaran 2) | Figma: tambah kolom Posisi dan ringkasan | [ ] |
| 03-03 | Rendah | Daftar kelas, waka kesiswaan | Ada filter Tahun Ajaran (3223:95243) | Disembunyikan karena server menolak | Filter ada di Daftar Kelas: Epic 3 F3.3 baris 400. Izin baca tahun ajaran hanya admin dan waka kurikulum: Epic 3 baris 947 | Sembunyikan filter (laporan section 03, pertanyaan 3) | Figma + PRD: hapus filter untuk peran ini | [ ] |
| 03-11 | Rendah | Form tambah dan ubah, admin dan waka kurikulum | Letak "Kembali" berbeda-beda, ada yang tidak punya (3223:85081, frame 13 dan 22) | Kiri atas di semua form | Tombol "Kembali" wajib ada: Desain 3 baris 90 | Belum ada | Figma: saran: samakan di kiri atas | [ ] |
| 03-13 | Rendah | Ubah siswa, admin dan waka kurikulum | Label berbeda-beda: "Kelas" atau "Kelas / Rombongan Belajar", "Surel" atau "Surel Akun Institusi" (3223:85081, frame 4-10 dan 61) | "Kelas / Rombongan Belajar" dan "Surel Akun Institusi" | Tidak diatur | No. 22: ikut kode | Figma: samakan label dengan kode | [ ] |
| 03-16 | Rendah | Tambah guru, pilihan akun, admin dan waka kurikulum | Avatar, nama, surel (3223:85081, frame 14) | Nama dan surel | Avatar tidak disebut: Epic 3 F3.2 baris 271 | Belum ada | Figma: saran: hapus avatar, nama dan surel sudah cukup | [ ] |
| 03-22 | Tinggi | Detail kelas nonaktif, admin dan waka kurikulum | "Ubah" nonaktif (3223:85081) | "Ubah" aktif | Kelas lama masih bisa diubah: Epic 3 F3.3 baris 382, 408 | No. 21: ikut Figma | Kode + PRD: matikan tombol dan tulis aturannya. saran: cek dulu dengan PRD | [ ] |
| 03-28 | Rendah | Modal aktifkan mapel, admin dan waka kurikulum | Kotak merah, badge "Aktif" (3223:85081, frame 46) | Kotak kuning, badge "Tidak Aktif" | Tidak diatur | No. 21: ikut Figma | Kode: ikut Figma. saran: cek lagi, merah dan "Aktif" janggal untuk mengaktifkan | [ ] |
| 03-29 | Tinggi | Hapus mapel yang dipakai, admin dan waka kurikulum | Tombol hapus ada, lalu ditolak dan ditawari "Nonaktifkan" (3223:85081, frame 48) | Modal hanya muncul untuk mapel yang sudah nonaktif | Ditolak lalu ditawari nonaktif: Epic 3 F3.4 baris 531, 558. Tombol disembunyikan: Desain 3 baris 47 | No. 21: ikut Figma | Kode + PRD: ubah alur, lalu samakan Desain 3 | [ ] |
| 03-36 | Rendah | Siswa Kelas kosong, wali kelas | Hanya "Belum ada siswa di kelas ini" (3223:108887) | Masih ditambah "Coba ubah kata kunci atau filter" | Tidak diatur | No. 16: satu tampilan kosong | Kode: hapus saran filter saat tidak ada filter | [ ] |
| 03-38 | Rendah | Menu gabungan di HP, akun banyak peran | Ada halaman menu (3223:108887, frame 140) | Tidak ada, menu di sidebar | Tidak diatur | No. 22: tanpa menu gabungan | Figma: hapus halaman itu | [ ] |
| 03-40 | Tinggi | Mata pelajaran saya, guru yang juga waka kesiswaan | Daftar mapel yang diampu (3223:98926) | Kosong, karena data guru ditolak server untuk peran ini | Guru melihat mapel yang diampu: Epic 3 F3.4 baris 547-549 | Belum ada | Kode + Backend: saran: beri tanda mapel milik guru di `GET /subjects`, lalu pakai di FE. Dibaca dari kode, belum dicoba | [ ] |

## Epic 04: Jadwal

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 04-A | Tinggi | Baris kegiatan di Daftar Jadwal, admin dan waka kurikulum | "Ubah" ada di menu baris (3223:138990) | "Ubah" dan "Hapus" (admin) tampil, server menolak | "Ubah" membuka ubah kegiatan: Epic 4 F4.4 baris 538, 615. "Hapus" disembunyikan: Desain 4 baris 252 | Ikut PRD: "Ubah" membuka form ubah kegiatan | Kode: arahkan "Ubah" ke form ubah kegiatan. saran: sembunyikan "Hapus" | [ ] |
| 04-10 | Rendah | Kembalikan ke jadwal pelajaran, admin dan waka kurikulum | Lewat menu baris (3223:137488, frame 23-24; 3223:153435) | Tombol ikon, ditambah kalimat bahwa jadwal lain ikut kembali | Fiturnya wajib: Epic 4 F4.6 baris 746-748, 759. Bentuk tombol: Tidak diatur | Boleh dibuat; bentuknya belum diputuskan | Figma: saran: ganti menu menjadi tombol ikon dan tambah kalimatnya | [ ] |
| 04-14 | Sedang | Jadwal, guru yang juga wali kelas | Tab "Jadwal Mengajar" dan "Jadwal Kelas Perwalian" (3223:152382, 159712) | Dua menu terpisah | Dua tab: Epic 4 F4.3 baris 429; Desain 4 baris 69, 434 | No. 18: tambah tab | Kode: tambah tab | [ ] |
| 04-15, 05-03, 05-35 | Tinggi | Jadwal dan absensi, guru dan wali kelas | "Absen Sekarang", "Absen Sekarang (Guru Tidak Hadir)", "Absensi Kegiatan" (3223:159757, 168425, 186196, 187119) | Tidak ada; form guru hanya terbuka setelah scan | Wali: Epic 4 baris 435, Epic 5 F5.2 baris 220. Guru hanya "Isi Jurnal": Epic 4 baris 435 | No. 6: tambah untuk guru dan wali | Kode + PRD: tambah tombol dan tulis tombol guru di PRD. saran: tombol guru aktif setelah konfirmasi hadir | [ ] |
| 04-16 | Sedang | Belum punya kelas atau jadwal, dan akses ditolak; guru, wali, siswa | Kartu dengan teks khusus (3223:153128, 152815, 159605) | Tabel kosong berisi "–" | "Anda belum tergabung di kelas mana pun": Desain 4 baris 459 | No. 18: tambah kartu | Kode: tambah kartu | [ ] |
| 04-17 | Tinggi | Aktif atau nonaktifkan hari libur, admin dan waka kurikulum | Ada modal konfirmasi (3223:160482, frame 2-3) | Langsung tersimpan | Modal konfirmasi: Desain 4 baris 50 | No. 9: tambah konfirmasi | Kode: tambah modal | [ ] |
| 04-18 | Rendah | Cari di Daftar Jadwal, admin dan waka | Mencari semua jadwal (3223:138990) | Hanya halaman yang terbuka; jumlah data bisa membingungkan | Pencarian tidak disebut, hanya filter: Epic 4 F4.3 baris 423 | Cari lintas halaman tidak perlu (laporan section 04) | Tidak ada: saran: beri petunjuk "di halaman ini" | [ ] |
| 04-28 | Sedang | Ubah kegiatan, admin dan waka kurikulum | Kelas peserta bisa diubah (3223:137488, frame 38) | Kelas tampil terkunci | Kelas bisa ditambah atau dikurangi: Epic 4 F4.6 baris 744, 762, 1113 | Belum ada | Backend + Kode: terima `class_ids` (KEKURANGAN-BE 7), lalu buka isiannya | [ ] |
| 04-34, 04-47 | Sedang | Daftar Jadwal, waka kesiswaan | Filter Guru, Kelas, Mapel; tanpa cari (3223:160223) | Tanpa ketiga filter itu; cari ada | Lima filter lengkap: Epic 4 F4.3 baris 423, 447; Desain 4 baris 64, 254 | Filter Kelas dan Mapel disembunyikan (laporan section 04) | Figma + PRD: hapus filter itu. saran: tinjau lagi, karena server mengizinkan peran ini membaca kelas | [ ] |
| 04-36 | Rendah | Pola mingguan, admin dan waka kurikulum | Ubah, Nonaktifkan (3223:140007) | Ada juga "Hapus" | "Nonaktifkan/Hapus": Epic 4 F4.2b baris 343, 348 | No. 22: "Hapus" dipertahankan | Figma: tambah "Hapus" | [ ] |
| 04-37 | Tinggi | Pola dan daftar kegiatan, admin dan waka | Tahun ajaran, sumber, dan status absensi sesuai data (3223:140007, 140240) | "2026/2027, Semester 1", "Kegiatan khusus", "Belum ada" selalu sama | Sumber dan status absensi tampil: Epic 4 F4.6 baris 759. Tahun ajaran aktif: Desain 4 baris 181 | No. 8: ambil dari server | Backend + Kode: server belum mengirim sumber dan status absensi kegiatan (belum tercatat di KEKURANGAN-BE); tahun ajaran sudah ada, tinggal dipakai | [ ] |
| 04-42 | Rendah | Impor jadwal, admin | "Hanya menerima file .xlsx" (3223:138879) | Ditambah "maksimal 5 MB" | Batas ukuran: Tidak diatur | Belum ada | Figma: saran: tambah "maksimal 5 MB", karena batasnya memang diperiksa | [ ] |
| 04-44 | Sedang | Impor jadwal, admin | Banner "Target Import: Tahun Ajaran ..." (3223:137488, frame 40) | Tidak ada | Banner ada: Desain 4 baris 99, 110 | No. 8: ambil dari server | Kode: tambah banner | [ ] |
| 04-B | Rendah | Modal nonaktifkan pola, admin | Kotak ringkasan terpotong (3223:147431) | Ringkasan utuh | Ringkasan slot: Desain 4 baris 190 | No. 23: boleh dirapikan di Figma | Figma: rapikan kotak ini, buat titik pemulihan dulu | [ ] |

## Epic 05: Absensi siswa

Tombol "Absen Sekarang" (05-03, 05-35) digabung di epic 04.

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 05-32 | **Kritis** | Form ceklis, guru dan wali kelas | Status awal kosong (3223:169314) | Hadir; yang izinnya disetujui terisi izin atau sakit | Kosong, guru wajib mengisi: Epic 5 F5.1 baris 115. Disetujui: izin atau sakit (117); ditolak: Alpha (118) | Ikut PRD: kosong, izin disetujui terisi, ditolak Alpha | Kode: kosongkan siswa tanpa catatan dan tanpa izin | [ ] |
| 05-15 | Rendah | Form ceklis di desktop, guru dan wali kelas | Tabel No, Siswa, Status, Keterangan (3223:168425) | Daftar baris, bukan tabel | Baris tabel lebar di desktop: Epic 5 baris 1215; Desain 5 baris 99 | Belum ada | Figma: saran: ikut kode, karena satu bentuk ini muat di HP dan desktop | [ ] |
| 05-16 | Sedang | Form ceklis yang tidak bisa dibuka, wali kelas | Teks berbeda untuk tiap sebab (3223:186718, 186802) | Dua sebab memakai satu kode server, jadi teksnya dari server | Lewat 7 hari punya kode sendiri: Epic 5 F5.2 baris 249 | Belum ada | Backend: saran: beri kode galat berbeda untuk dua sebab itu | [ ] |
| 05-30 | Sedang | Riwayat absensi, siswa dan siswa inti | Kalender bulan berwarna (3223:176807) | Daftar per tanggal | Kalender ringkas: Epic 5 F5.4 baris 439; Desain 5 baris 194 | No. 19: buat kalender | Kode: buat kalender | [ ] |
| 05-37 | Sedang | Bukti izin dan surat, siswa dan siswa inti | Seret file; di HP "Kamera" dan "Galeri" (3223:175470, 177621) | Isian file biasa | Seret file dan kamera: Epic 5 F5.6 baris 556, F5.8 baris 745 | No. 19: buat | Kode: buat kotak unggah | [ ] |
| 05-08, 05-33 | Sedang | Daftar absensi, semua staf, guru, wali kelas | "Jam ke-3"; "Hari ini: 6 dari 6 jam Hadir"; tanda alpha di samping nama; "14 hari Alpha" (3223:162013, 187119) | Pukul dan tanggal; yang lain tidak ada | Ringkasan harian: Epic 5 F5.4 baris 380. Tanda alpha hanya untuk wali: Epic 5 F5.10 baris 901. "Jam ke-": Desain 5 baris 96 | Belum ada | Backend + Kode: kirim datanya (KEKURANGAN-BE 1, 5, 6), lalu tampilkan. Tanda alpha hanya untuk wali | [ ] |
| 05-34 | Sedang | Absensi kelas, guru yang juga wali kelas | Tab "Kelas yang Diajar" dan "Kelas Perwalian" (3223:188235) | Tidak ada | Gabungan kelas ajar dan perwalian: Desain 5 baris 64. Bentuk tab: Tidak diatur | No. 18: tambah tab | Kode: tambah tab | [ ] |
| 05-36 | Sedang | Daftar, rekap, dan surat di HP; guru dan wali kelas | Kartu per baris, tombol utama di bawah (3223:174058, 174978, 193834) | Tabel digeser | Kartu di HP untuk rekap: Epic 5 F5.5 baris 473, 521 | No. 17: kartu | Kode: ubah menjadi kartu | [ ] |
| 05-06 | Rendah | Daftar absensi, guru | Ada filter Siswa (3223:169555) | Disembunyikan karena server menolak | Filter siswa sesuai cakupan peran: Epic 5 F5.4 baris 378, 397 | Filter yang ditolak server disembunyikan (LANJUTAN, Arahan subagent) | Figma: hapus filter Siswa untuk guru | [ ] |
| 05-19 | **Kritis** | Unggah surat, siswa inti | "Riwayat unggahan Anda" (3223:176293) | "Riwayat unggahan", berisi surat sekelas | Hanya unggahan sendiri: Epic 5 F5.8 baris 737, 745 | Catat di KEKURANGAN-BE | Backend: kirim hanya unggahan sendiri (nomor 15). Kode: judul ikut Figma sesudahnya | [ ] |
| 05-20 | Sedang | Ajukan izin saat tidak ada jadwal, siswa dan siswa inti | Tampilan "tidak ada jadwal" langsung muncul (3223:175470, 175970) | Baru muncul setelah form dikirim | Tampilan khusus hari libur penuh: Epic 5 F5.6 baris 623 | Belum ada | Kode: saran: cek jadwal hari ini sebelum form dibuka | [ ] |

## Epic 06: Kehadiran guru dan QR

"Semester ini" pada Unduh Rekap guru (06-21) digabung di epic 08.

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 06-33 | Sedang | Scan, QR, dan unduh; guru, siswa inti, wali kelas | "Jam ke- 1–2", nama pada "sudah tercatat atas nama ...", sebab "Tercatat Tidak Hadir", "Buka Folder", "Buka Pengaturan" (3223:233190, 238716, 251637) | Tidak ada | Nama dan sebab Tidak Hadir: Desain 6 baris 144, 145. "Buka Folder" untuk aplikasi desktop: Desain 6 baris 82. "Buka Pengaturan": Tidak diatur | Belum ada | Backend + Kode + Figma: kirim data (KEKURANGAN-BE 1-3), lalu tampilkan. saran: hapus "Buka Folder" dan "Buka Pengaturan", karena web tidak bisa membukanya | [ ] |
| 06-34 | Rendah | Generate QR saat ada kegiatan; siswa inti dan wali kelas | "Sedang ada kegiatan sekolah" (3223:239266) | "Tidak ada jam pelajaran" | Pesannya sama, "Tidak ada jam pelajaran yang sedang berlangsung": Desain 6 baris 105 | Belum ada | Figma: saran: ikut PRD, pakai pesan yang sama. Kalau tetap dibedakan, server harus menambah data (KEKURANGAN-BE 4) | [ ] |
| 06-24 | Rendah | Filter riwayat di HP, guru | Dua isian tanggal (3223:237091) | Satu isian rentang | Satu pemilih rentang: Desain 6 baris 228 | Tombol "Filter" disetujui; bentuk isian belum diputuskan | Figma: saran: pakai satu isian rentang | [ ] |
| 06-32 | Rendah | Rentang tanggal terbalik, admin dan guru | Pesan salah di bawah isian (3223:231974, 235529) | Tidak bisa terjadi, tanggal diurutkan otomatis | "Rentang tanggal tidak valid": Desain 6 baris 195 | Ikut komponen kode | Figma + PRD: saran: hapus pesan itu | [ ] |

## Epic 07: Jurnal mengajar

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 07-23 | Tinggi | Draft jurnal saat koneksi putus, guru | "Dikirim ulang otomatis" (3223:270887, 275953) | Draft disimpan; guru menekan Simpan sendiri | Kirim ulang otomatis: Epic 7 F7.1 baris 171, 189; Desain 7 baris 58 | Guru menekan Simpan sendiri (laporan section 07) | Figma + PRD: ubah kalimat dan aturannya | [ ] |
| 07-A | Sedang | Filter status jurnal; admin, waka kurikulum, guru | "Belum Diisi" dan "Tidak Mengisi Jurnal" terpisah (3223:262848, 268462) | Hanya terisi atau belum | Empat pilihan: Epic 7 baris 220, 293 | Menunggu backend (laporan section 07) | Backend + Kode: tambah filter status (KEKURANGAN-BE 9), lalu pisahkan pilihannya | [ ] |

## Epic 08: Absensi kegiatan sekolah

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 08-17 | Sedang | Tabel absensi kegiatan; admin dan kedua waka | Peserta yang belum diabsen ikut tampil, ada "Input Absensi" (3223:288099) | Hanya yang sudah tercatat; input lewat "Lihat peserta" | Filter "Belum Diabsen" dan "Input Absensi" (admin dan waka kurikulum): Epic 8 F8.4 baris 355, 370 | Belum ada | Backend + Kode: kirim peserta tanpa catatan (KEKURANGAN-BE 10), lalu tampilkan | [ ] |
| 08-18 | Rendah | Riwayat Kegiatan Kelas, wali kelas | Ringkasan "H 26 · I 2 · S 1 · A 1 · D 0" (3223:308710) | Kolom tidak ada | Yang disebut hanya progres terisi: Epic 8 F8.1 baris 101, 135 | Belum ada | Backend + Kode: saran: kirim jumlah per status (KEKURANGAN-BE 11), atau hapus dari Figma karena PRD tidak meminta | [ ] |
| 08-19 | Rendah | Hasil izin di tabel; admin dan kedua waka | "Dari Izin/Sakit Disetujui", "Dari Pengajuan Ditolak (Alpha)" (3223:284674) | Tidak ada di tabel; ada di panel peserta dan form | Badge pembeda wajib: Epic 8 baris 84 | Belum ada | Backend + Kode: kirim hasil pengajuan (KEKURANGAN-BE 12), lalu tampilkan | [ ] |
| 08-A, 06-21 | Tinggi | "Semester ini" di Unduh Rekap; wali kelas dan guru | Pilihan "Semester ini" (3223:308953, 234499) | Januari-Juni atau Juli-Desember | Pilihan itu: Tidak diatur. Tanggal semester ada di tahun ajaran: Epic 3 F3.5 baris 609 | Tetap begitu untuk sekarang (laporan section 08) | Backend + Kode: beri tanggal semester aktif (KEKURANGAN-BE 14), lalu pakai | [ ] |
| 08-B | Rendah | Riwayat Kegiatan Kelas, wali kelas | Tidak ada pilihan "Per kegiatan / Per siswa" (3223:308710) | Ada | Wali bisa melihat rekap kelasnya: Epic 8 F8.5 baris 429. Bentuknya: Tidak diatur | Tab "Rekap Absensi" dihapus tanpa fungsi hilang; pilihan ini akibatnya | Figma: tambah pilihan itu | [ ] |
| 08-10 | Rendah | Unduh Rekap, wali kelas | Menu pilihan rentang (3223:308953) | Modal | Tidak diatur | Belum ada | Figma: saran: ganti menu menjadi modal, sama dengan rekap guru | [ ] |
| 08-05, 07-B | Rendah | Export kegiatan dan jurnal; admin, waka, guru | Pesan "diproses di latar belakang" (3223:290086, 269783) | Tidak ada, file langsung diunduh | Data besar diproses di latar belakang: Epic 8 F8.5 baris 448; Epic 7 baris 219, 297 | Catatan di jurnal dihapus (laporan section 07); untuk kegiatan belum ada | Backend + Kode: saran: buat kalau file besar terbukti lambat, atau hapus dari Figma dan PRD | [ ] |
| 08-15 | Rendah | Kegiatan Sekolah, tab "Daftar Kegiatan"; admin dan waka | Tab di atas judul (3223:140240), padahal di tab lain di bawah judul (3223:284674) | Di bawah judul di kedua tab | Tidak diatur | Kepala halaman disetujui (laporan section 08) | Figma: pindahkan tab ke bawah judul di 3223:140240 | [ ] |

## Epic 09: Wali kelas dan kelas

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 09-12 | Sedang | Ganti dan cabut posisi siswa inti, wali kelas | Toast menyebut pemegang lama diberi notifikasi (3223:316167) | Tidak disebut, karena server tidak mengirimnya | Notifikasi ke pemegang lama wajib: Epic 9 F9.4 baris 302, 316, 317 | Belum ada | Backend + Kode: kirim `SISWA_INTI_REVOKED` (KEKURANGAN-BE 13), lalu lengkapi toast | [ ] |
| 09-A | Rendah | Kelas; wali kelas, siswa inti, siswa | Judul "Kelas" di atas tab dan isi tab Anggota berbeda dari section 03 (3223:313746, 314639, 316167) | Ikut Figma section 03 | Satu layar "Kelas Saya": Epic 3 F3.3 baris 403. Letak judul: Tidak diatur | Ikut section 03 (`00-RULES.md`) | Figma: samakan frame epic 09 dengan epic 03 | [ ] |
| 09-05 | Rendah | Manajemen Wali Kelas kosong; admin dan kedua waka | Kepala tabel tetap tampil (3223:323024, 313330, 315822) | Kepala tabel hilang | Tidak diatur | No. 16: satu tampilan kosong | Kode: ikut tampilan bersama 02-11 | [ ] |
| 09-21 | Rendah | Jejak halaman; admin, waka, wali kelas | "Data master › Kelas", "Kelas › Siswa inti" (3223:321888, 316434) | "Manajemen Wali Kelas", "Kelas" | Tidak diatur untuk epic ini. Epic 3 meminta jejak yang bisa diklik: Desain 3 baris 90 | Ikut pola aplikasi (laporan section 09) | Figma: samakan teks jejak dengan kode | [ ] |

## Epic 10: Migrasi tahun ajaran

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 10-03 | Sedang | Migrasi gagal karena koneksi putus, waka kurikulum | "Migrasi gagal diproses, tidak ada data yang berubah", lalu "Coba Lagi" (3223:369178) | "Migrasi mungkin sudah berjalan"; "Coba Lagi" memeriksa status dulu, lalu kembali ke konfirmasi. Kalau server memang menolak, teksnya sama dengan Figma | Kalimatnya sama dengan Figma: Desain 10 baris 133 | Ikut kode | Figma: tambah keadaan koneksi putus | [ ] |
| 10-05 | Rendah | Migrasi ditolak server, waka kurikulum | Hanya kalimat umum (3223:369178) | Ditambah sebab dari server, misalnya "Nama tahun ajaran sudah terdaftar" | Belum dicek | Belum ada | Figma: tambah baris sebab | [ ] |
| 10-07 | Tinggi | Menutup halaman saat migrasi berjalan, waka kurikulum | Satu dialog untuk tutup jendela, "menutup jendela tidak akan membatalkan proses di server" (3223:367893) | Tutup tab dan muat ulang: peringatan bawaan browser, teksnya tidak bisa diubah. Back dan pindah menu: dialog Figma dengan kata "Meninggalkan halaman" | Ditulis untuk tombol tutup jendela: Desain 10 baris 85 | Belum ada | Figma + Backend: ubah kalimat untuk web, dan jaga proses tetap jalan saat koneksi putus (KEKURANGAN-BE 21) | [ ] |
| 10-A | Tinggi | Tinjau kenaikan kelas, waka kurikulum | Status "Sudah Ada (Digabung)" (3223:368147) | Tampilan siap, tetapi tidak pernah muncul dengan data asli | Kelas digabung, tidak dobel: Epic 10 baris 102, 165 | Belum ada | Backend: kirim `existing_target` dan terima tahun ajaran yang sudah ada (KEKURANGAN-BE 19) | [ ] |
| 10-14 | Rendah | Kartu status tahun ajaran, waka kurikulum | Tidak ada jalan ke halaman riwayat (3223:367052, 367134) | Ada tautan "Lihat Riwayat Migrasi" di kaki kartu | Belum dicek | Ikut kode | Figma: tambah tautan itu | [ ] |
| 10-15 | Rendah | Tanggal berakhir tahun ajaran, waka kurikulum | Selalu terisi (3223:367052) | "—" kalau datanya kosong; tahun ajaran hasil migrasi selalu dibuat tanpa tanggal ini | Tanggal selesai boleh kosong: Epic 3 baris 609 | Belum ada | Figma: tambah keadaan kosong | [ ] |
| 10-16 | Rendah | Kotak centang cooldown, waka kurikulum | Kotak melebar dan letaknya berbeda antar frame (3223:368393, 368513, 368050, 368098) | Kotak kecil di kiri teks, sama di semua keadaan | Belum dicek | Ikut komponen kode | Figma: rapikan kotak centang | [ ] |
| 10-B | Rendah | Jejak halaman, admin dan waka kurikulum | "Migrasi › Migrasi tahun ajaran", "Migrasi › Riwayat migrasi" | "Migrasi Tahun Ajaran", "Riwayat Migrasi" | Belum dicek | Ikut pola aplikasi, sama dengan 09-21 | Figma: samakan teks jejak dengan kode | [ ] |

## Epic 11: Laporan absensi dan jurnal

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 11-02 | Rendah | Angka persen, semua peran | Bilangan bulat, "92%" (3223:374940, 378102) | Paling banyak satu angka di belakang koma, "89,6%", supaya jumlahnya tetap 100% | Belum dicek | Belum ada | Figma: tulis contoh dengan satu desimal | [ ] |
| 11-15 | Sedang | Filter Mapel di Rekap Terpadu, waka kesiswaan | Ada (3223:376486) | Disembunyikan, karena server menolak daftar mapel untuk peran ini (403) | Belum dicek | Buka aksesnya di backend | Backend + Kode: beri izin baca mapel (KEKURANGAN-BE 30), lalu tampilkan lagi filternya | [ ] |
| 11-19 | Sedang | Tabel Absensi Siswa saat Mapel dipilih, dan Kegiatan Sekolah saat Siswa dipilih; admin, waka | Tabel ikut tersaring (3223:374940, 375467) | Kartu angka ikut tersaring; tabel diganti "Rincian per siswa belum tersedia untuk filter Mapel" atau "Rincian per kegiatan belum tersedia untuk filter Siswa" | Belum dicek | Belum ada | Backend: tambah filter (KEKURANGAN-BE 23, 24) | [ ] |
| 11-20 | Sedang | Riwayat Export, semua peran | Semua export tercatat (3223:373746) | Export kecil langsung terunduh dan tidak masuk riwayat | Belum dicek | Belum ada | Backend: catat export langsung (KEKURANGAN-BE 28) | [ ] |
| 11-21 | Tinggi | Jumlah jurnal guru yang pernah digantikan; admin, waka kurikulum, guru | Satu angka (3223:375300, 377496) | Tab Jurnal admin sudah dihitung ke guru pengganti dan sama dengan ringkasan server. Kartu guru "12/17", tetapi detailnya 19 baris karena jadwal yang digantikan ikut tampil dengan keterangan | Belum dicek | Dihitung milik guru pengganti | Backend: samakan jumlah di `/journals` (KEKURANGAN-BE 26) | [ ] |
| 11-22 | Rendah | Kegiatan yang belum diabsen; admin, waka, wali kelas | Tidak digambar (3223:375467, 381778) | "Belum diabsen" dan "-" | Belum dicek | Belum ada | Figma: tambah keadaan belum diabsen | [ ] |
| 11-A | Rendah | Jejak halaman, admin dan waka | "Rekap › Rekap terpadu" | "Rekap Terpadu" | Belum dicek | Ikut pola aplikasi, sama dengan 09-21 | Figma: samakan teks jejak dengan kode | [ ] |
| 11-B | Rendah | Filter Rekap Terpadu, admin dan waka | Label di atas isian hanya di sebagian tab (3223:375129, 375467), di tab lain tidak | Label di atas isian di semua tab | Belum dicek | Belum ada | Figma: samakan gaya filter di semua tab | [ ] |
| 11-C | Rendah | Guru punya jadwal tetapi belum ada absensi | Hanya "Belum ada jadwal mengajar pada rentang ini" | "Belum ada data absensi siswa pada rentang ini" | Belum dicek | Belum ada | Figma: tambah keadaan ini | [ ] |

## Epic 12: Notifikasi

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 12-19 | Rendah | Halaman notifikasi di HP, guru, siswa inti, siswa, wali kelas | Layar penuh, kepala halaman berisi panah kembali dan judul (3223:386905, 388453, 389559, 390934) | Kepala itu ada, tetapi kepala aplikasi (menu, lonceng, avatar) tetap tampil di atasnya | Belum dicek | No. 10: kepala halaman di HP disetujui untuk ganti kata sandi, masih ditunda | Kode: saran: kerjakan bersama 01-29 | [ ] |
| 12-20 | Rendah | Judul dan isi notifikasi, semua peran | "Jurnal Belum Diisi", "... pada 9 Des 2026", jam kegiatan (3223:384607) | Teks dari server: "Pengingat Pengisian Jurnal Mengajar" tanpa tanggal, tanggal "2026-12-24", kode "(dashboard_admin)" | Belum dicek | Belum ada | Backend: perbaiki teks (KEKURANGAN-BE 31) | [ ] |
| 12-A | Rendah | Filter "Belum Dibaca" tanpa isi, semua peran | Tidak digambar | "Semua notifikasi sudah dibaca" | Belum dicek | Belum ada | Figma: tambah keadaan ini | [ ] |
| 12-B | Rendah | Halaman tujuan tidak boleh dibuka peran itu, misalnya setelah peran berubah | Tidak digambar | Tetap di halaman, toast "Halaman tujuan tidak tersedia untuk akun atau perangkat Anda" | Belum dicek | Belum ada | Figma: tambah keadaan ini | [ ] |

## Epic 13: Log aktivitas

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 13-26 | Sedang | Ringkasan dan detail log, admin | Menyebut nama siswa, kelas, mapel, guru (3223:405251, 408203, 408463) | Kalimat tanpa nama untuk sebagian kejadian; detail menulis "Nomor jadwal 4" | Belum dicek | Belum ada | Backend: simpan nama di log (KEKURANGAN-BE 34) | [ ] |
| 13-A | Rendah | Rentang tanggal tidak valid, admin | "9 Des 2026 — 2 Des 2026" dengan pesan merah (3223:409805) | Tidak bisa terjadi, pemilih tanggal selalu mengurutkan tanggal | Belum dicek | Belum ada | Figma: hapus keadaan ini | [ ] |
| 13-B | Rendah | Pilihan cepat tanggal, admin | "7 hari terakhir", "30 hari terakhir", "Bulan ini", "Tahun ajaran ini" (3223:406598) | "Hari Ini", "Minggu Ini", "Bulan Ini" dari komponen bersama | Belum dicek | Komponen ikut kode | Figma: samakan dengan komponen | [ ] |
| 13-C | Rendah | Belum ada aktivitas sama sekali, admin | Tidak digambar | "Belum ada aktivitas" tanpa tombol reset | Belum dicek | Belum ada | Figma: tambah keadaan ini | [ ] |
| 13-D | Rendah | Log Aktivitas di HP, admin | Tidak digambar, hanya 1440 | Filter bertumpuk, tabel digeser ke samping, panel detail selebar layar | Belum dicek | Belum ada | Figma: saran: gambar versi 390 kalau admin memang memakai HP | [ ] |

## Epic 14: Dashboard

| ID | Prioritas | Halaman dan peran | Di Figma (dengan node ID) | Di FE sekarang | Menurut PRD (bagian/fitur dan nomor baris) | Keputusan user | Yang perlu diperbaiki (Figma / Kode / Backend / PRD / Tidak ada) | Cek |
|---|---|---|---|---|---|---|---|---|
| 14-22 | Tinggi | Kartu "Guru Belum Konfirmasi Kehadiran", admin dan waka kurikulum | Jumlah guru yang belum konfirmasi (3223:411049) | Angka dari server: jumlah jam pelajaran, termasuk yang sudah tercatat tidak hadir dan yang belum mulai | Belum dicek | Belum ada | Backend: samakan arti angka dengan judulnya (KEKURANGAN-BE 36) | [ ] |
| 14-14 | Sedang | Kartu angka gagal dimuat, admin dan waka | Satu kartu gagal, dua lainnya tetap berisi (3223:411766) | Tampilannya sama, tetapi ketiga kartu gagal bersama | Belum dicek | Belum ada | Backend: jangan gagalkan semua angka (KEKURANGAN-BE 38) | [ ] |
| 14-09 | Rendah | Tautan "Lihat absensi siswa", admin dan waka | Membuka absensi siswa (3223:411045) | Terbuka pada hari ini dengan status Alpha. Kartu menghitung siswa, daftarnya per jam pelajaran, jadi siswa yang alpha dua jam muncul dua baris | Belum dicek | Belum ada | Tidak ada: cukup diketahui saat mencocokkan angka | [ ] |
| 14-11 | Rendah | Tahun ajaran di sapaan, guru yang belum punya kelas | "TA 2026/2027 · Semester 1" (3223:412335) | Tidak tampil, karena server tidak memberi tahun ajaran ke peran ini | Belum dicek | Belum ada | Backend: tambah tahun ajaran di ringkasan (KEKURANGAN-BE 37) | [ ] |
| 14-A | Rendah | Beranda saat hari libur, waka kurikulum dan waka kesiswaan | Angka kartu masih 7 dan 3 walau hari libur (14.2, 14.6) | Mengikuti server, 0 kalau memang tidak ada | Belum dicek | Belum ada | Figma: samakan dengan versi admin (3223:411194) | [ ] |
| 14-B | Rendah | Jam yang diambil guru pengganti, guru asli | Tidak digambar; hanya sisi guru pengganti (3223:412335) | Badge "Guru Pengganti" dengan "digantikan [nama]" | Belum dicek | Belum ada | Figma: tambah keadaan ini | [ ] |
| 14-C | Rendah | Kegiatan khusus pada hari libur, guru dan siswa | Jadwal kosong saat libur (14.3, 14.4, 14.5) | Pelajaran disembunyikan, kegiatan khusus tetap tampil | Belum dicek | Belum ada | Figma: tambah keadaan ini | [ ] |
| 14-D | Rendah | Beranda admin dan waka di layar 390 | Tidak digambar; peran ini hanya untuk web (14.8) | Kartu dan menu bertumpuk satu kolom di jendela sempit. Di HP bagian ini tidak tampil | Belum dicek | Belum ada | Tidak ada: cukup diketahui | [ ] |

## Ringkasan jumlah

Dihitung dengan skrip dari tabel di atas. Satu baris bisa punya lebih dari satu tempat perbaikan, jadi jumlah per tempat lebih besar dari jumlah baris.

| Epic | Jumlah baris | Figma | Kode | Backend | PRD | Tidak ada |
|---|---|---|---|---|---|---|
| 01 | 12 | 5 | 6 | 0 | 2 | 1 |
| 02 | 8 | 1 | 6 | 1 | 1 | 1 |
| 03 | 11 | 6 | 5 | 1 | 3 | 0 |
| 04 | 14 | 5 | 8 | 2 | 2 | 1 |
| 05 | 11 | 2 | 8 | 3 | 0 | 0 |
| 06 | 4 | 4 | 1 | 1 | 1 | 0 |
| 07 | 2 | 1 | 1 | 1 | 1 | 0 |
| 08 | 8 | 3 | 5 | 5 | 0 | 0 |
| 09 | 4 | 2 | 2 | 1 | 0 | 0 |
| 10 | 8 | 7 | 0 | 2 | 0 | 0 |
| 11 | 9 | 5 | 1 | 4 | 0 | 0 |
| 12 | 4 | 2 | 1 | 1 | 0 | 0 |
| 13 | 5 | 4 | 0 | 1 | 0 | 0 |
| 14 | 8 | 3 | 0 | 3 | 0 | 2 |
| **Total** | **108** | **50** | **44** | **26** | **10** | **5** |

## Tidak dimasukkan

| ID | Alasan |
|---|---|
| 09-20 | Bukan beda. Modal di tengah pada web dan dari bawah pada HP sudah sama dengan Figma |
| 04-46 | Sudah selesai. Frame 04.8 di Figma sudah disamakan dengan 04.1 |
| 02-12, 02-21 | Sudah diperbaiki di kode |
| 05-28 | Judul "Tidak Punya Akses" sudah termasuk 02-01 |
| 05-07, 06-08, 04-19, 07-21, 08-07, tinggi baris Alert danger | Gaya, lebar, atau ukuran komponen; atau sudah sama dengan Figma |
| 01 bagian G (sesi antar tab) | Soal cara kerja sesi, bukan beda Figma. Sudah diputuskan di No. 1 `KEPUTUSAN-USER.md` |

## Bukan beda Figma dan FE, tetapi perlu dicek

- **Generate QR di desktop.** Figma punya layar 1440 dan FE menampilkannya. PRD Epic 6 baris 59 menulis hanya di HP.
- **Surat yang dilihat guru.** Server mengizinkan guru melihat surat semua kelas. PRD Epic 5 baris 737 membatasi ke kelas yang diajar.
- **Tahun ajaran tanpa tanggal selesai.** Daftarnya menampilkan "Invalid Date". Tanggal selesai boleh kosong (Epic 3 baris 609). Perbaikannya di kode.
- **"Epic 9" dan "Epic 3" di hasil migrasi.** Diputuskan: kode sudah memakai nama menu. Figma (3223:369260) dan PRD Desain masih menulis "Epic", perlu disamakan.

## Belum bisa dipastikan

- Angka batas percobaan OTP yang tertulis di Figma (3 atau 5).
- Layar "khusus web" di HP (E1-20, E1-21), masuk dengan Google asli, dan klik Keluar.
- Akun rangkap (guru + wali, guru + waka) belum dicoba, karena tidak ada di data uji.
- Sebagian frame hanya dibandingkan lewat teks dan ukuran, tanpa gambar: epic 03, 04, 05, 08, dan 09.
