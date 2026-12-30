# Bahan Diskusi Tim — Audit E-Absensi

> **Untuk siapa dokumen ini?**
> Untuk tim yang **belum ikut audit**. Isinya hanya hal-hal yang **butuh keputusan bersama** — bukan daftar bug kecil atau beda warna/jarak.
>
> **4 hal penting sebelum rapat:**
> - **PRD, Figma, dan kode sama-sama bisa salah.** Jangan anggap salah satunya pasti benar.
> - **Usulan pemilik proyek** diambil dari `KEPUTUSAN-USER.md`, dan masih boleh dibahas ulang oleh tim.
> - **Status 25 Des 2026** (dicek di kode, belum diuji dengan menyimpan data sungguhan): bagian frontend untuk topik **1, 7, 12, 13, 14, 16, 17** sudah selesai mengikuti usulan pemilik proyek. Topik **15** selesai untuk guru, wali kelas menunggu backend. Topik **20** selesai untuk kartu "Akses Ditolak". Semua celah di server **masih terbuka**, belum ada perbaikan backend untuk topik di dokumen ini selain panjang OTP.
> - **Dokumen ini memuat celah keamanan yang belum ditutup.** Jangan dibagikan ke luar tim.
>
> **Kamus singkat:** **FE** = tampilan di browser/HP · **BE** = server & database · **OTP** = kode sekali pakai · **Endpoint** = jalur data antara FE dan BE.

---

## 1. Ringkasan Cepat (5 Hal Terpenting)

1. **Privasi bocor di server:** guru bisa melihat rekap semua siswa dan surat semua kelas; siswa bisa melihat surat, NISN, dan izin tanggal lain milik teman sekelas.
2. **Status awal ceklis:** di aplikasi sudah kosong dan wajib diisi guru, tetapi server masih mengirim "hadir" untuk siswa tanpa catatan.
3. **Migrasi tahun ajaran berisiko salah:** kiriman ulang bisa menjalankan Kenaikan Kelas tanpa sengaja, dan koneksi putus bisa membatalkan proses di server.
4. **Angka belum sama di semua tempat:** rumus persen hadir, jumlah jurnal guru pengganti, dan kartu "Guru Belum Konfirmasi" masih beda-beda cara hitungnya.
5. **Beberapa aturan PRD saling bertentangan:** soal mengisi peserta kegiatan lama yang terlewat dan tombol "Absen Sekarang" guru. PRD juga masih menulis OTP 8 karakter, padahal aplikasi dan server sudah 6.

---

## 2. Daftar Topik untuk Diputuskan (20 Topik)

Diurutkan dari yang paling berdampak: **Privasi & Data Salah (1–10)** → **Hak Akses (11–13)** → **Alur (14–19)** → **Tampilan (20)**.

---

### A. Privasi & Data Salah

#### 1. Status awal ceklis absensi siswa & izin yang ditolak `KRITIS` · `05-32`
**Intinya:** Siswa yang belum diperiksa guru dulu langsung terisi **Hadir**, sehingga data bisa salah kalau ada yang terlewat.
- **PRD** (`Epic 5` baris 115, 117, 118, 737): Harusnya **kosong** dan wajib diisi guru. Izin disetujui = Izin/Sakit, izin ditolak = Alpha. Surat pulang/dispensasi tidak mengubah status otomatis.
- **Figma:** Kosong (`3223:169314`).
- **Sekarang:** **FE selesai (pilihan A).** Siswa tanpa catatan tampil kosong dan wajib diisi. Server masih mengirim "hadir" untuk siswa tanpa catatan.
- **Pilihan:**
  - **A (Saran):** Kosongkan di awal. Guru wajib mengisi semua. Izin disetujui = Izin/Sakit, ditolak = Alpha (tetap bisa diubah manual). Tombol "Pilih Semua Hadir" hanya mengisi yang kosong.
  - **B:** Tetap terisi Hadir dari awal.
- **Usulan pemilik proyek:** No. 7 — ikut **A**.
- **Yang mengerjakan:** BE (kirim status kosong untuk siswa tanpa catatan).
- **Keputusan tim:** ____

---

#### 2. Surat izin terlihat terlalu luas (Siswa Inti & Guru Mapel) `KRITIS` · `05-19` · `BE #15, #16`
**Intinya:** Siswa Inti bisa melihat surat teman sekelas, dan Guru Mapel bisa melihat surat dari kelas yang tidak dia ajar.
- **PRD** (`Epic 5` baris 737, 745): Siswa Inti hanya lihat unggahannya sendiri. Guru Mapel hanya lihat kelas yang diajar.
- **Figma:** Judul "Riwayat unggahan Anda" (`3223:176293`).
- **Sekarang:** Judul "Riwayat unggahan", isinya surat sekelas. Guru lihat semua kelas.
- **Pilihan:**
  - **A (Saran):** Batasi di server sesuai PRD.
  - **B:** Biarkan terbuka per kelas / seluruh sekolah.
- **Usulan pemilik proyek:** Dicatat di KEKURANGAN-BE #15 & #16 (minta dibatasi).
- **Yang mengerjakan:** BE (batas data) + FE (judul).
- **Keputusan tim:** ____

---

#### 3. Privasi rekap guru & ringkasan izin teman sekelas `KRITIS` · `BE #22, #40, #43`
**Intinya:** Ada 3 celah privasi di server:
1. Rekap absensi guru (`GET /attendances/recap`) mengirim data **semua siswa sekolah**, bukan hanya yang diajar.
2. Ringkasan izin sekelas (`GET /classes/my/leave-summary`) ikut mengirim **NISN, ID siswa, dan ID akun** ke teman sekelas.
3. Siswa bisa meminta izin sekelas untuk **tanggal lain** lewat `?date=`.
- **PRD** (`Epic 5` baris 466, 816, 817, 833): Guru hanya boleh lihat yang diajar. Teman sekelas hanya boleh lihat nama, jenis, dan status — untuk **hari ini saja**.
- **Figma:** Belum pasti apakah desain menampilkan data tambahan ini.
- **Sekarang:** Halaman Rekap guru sengaja tidak memakai endpoint bermasalah itu, tapi celah server tetap terbuka.
- **Pilihan:**
  - **A (Saran):** Tutup ketiga celah di server sesuai PRD.
  - **B:** Biarkan terbuka.
- **Usulan pemilik proyek:** Belum ada di `KEPUTUSAN-USER.md` (masuk prioritas utama `KEKURANGAN-BE.md`).
- **Yang mengerjakan:** BE.
- **Keputusan tim:** ____

---

#### 4. Migrasi tahun ajaran: kiriman ganda, koneksi putus, & tahun ajaran sudah ada `KRITIS` · `10-03, 10-07, 10-A` · `BE #18, #19, #21`
**Intinya:**
1. Kiriman ulang saat peringatan jeda bisa menjalankan **Kenaikan Kelas tanpa sengaja**, karena server tidak menerima jenis migrasi dari FE.
2. Jika koneksi putus di tengah proses, transaksi di server bisa ikut **batal**.
3. Jika tahun ajaran tujuan sudah dibuat admin, migrasi **ditolak (409)**, bukan digabung.
- **PRD:** Kelas digabung, tidak dobel (`Epic 10` baris 102, 165). Pesan gagal & tutup jendela (`Desain 10` baris 85, 133).
- **Figma:** Status "Sudah Ada (Digabung)" (`3223:368147`), pesan "tidak ada data yang berubah" (`3223:369178`), dialog "menutup jendela tidak akan membatalkan proses" (`3223:367893`).
- **Sekarang:** FE menulis "mungkin sudah berjalan" dan memeriksa status dulu saat koneksi putus. Tampilan "Sudah Ada (Digabung)" sudah siap di FE, tetapi server tidak pernah mengirim datanya.
- **Pilihan:**
  - **A (Saran):** Wajibkan `migration_type` & `from_academic_year_id` di BE, jaga proses tetap jalan saat koneksi putus, dan dukung gabung ke tahun ajaran yang sudah ada (`existing_target`).
  - **B:** Tolak migrasi jika tahun ajaran tujuan sudah ada, biarkan perilaku koneksi putus seperti sekarang.
- **Usulan pemilik proyek:** Ikut kode untuk pesan koneksi putus (`10-03`). Lainnya belum ada.
- **Yang mengerjakan:** BE + Figma (sesuaikan teks kondisi web).
- **Keputusan tim:** ____

---

#### 5. Rumus persentase kehadiran siswa `TINGGI` · `BE #29`
**Intinya:** Ada 2 perbedaan cara hitung:
- Apakah **Dispensasi** dihitung sebagai Hadir? (Di BE sekarang: ya, sehingga total 5 status jadi > 100%).
- Pembaginya **semua jam terjadwal** (PRD) atau **jam yang sudah diisi saja** (BE sekarang)?
- **PRD** (`Epic 5` baris 461–463): `((Hadir + Dispensasi) / Total Slot Terjadwal) × 100%`.
- **Figma:** Contoh angka bulat (`3223:374940`). Belum pasti soal rumus pembagi.
- **Sekarang:** FE menghitung ulang dengan 1 angka di belakang koma agar jumlahnya pas 100%.
- **Pilihan:**
  - **A:** Ikut PRD (Dispensasi = Hadir, pembagi = semua jam terjadwal).
  - **B:** Dispensasi tidak digabung ke Hadir (total pas 100%), pembagi = jam yang sudah diisi.
- **Usulan pemilik proyek:** Belum ada (diminta bahas bersama tim).
- **Yang mengerjakan:** BE + FE (+ PRD jika berubah).
- **Keputusan tim:** ____

---

#### 6. Jumlah jurnal untuk guru pengganti `TINGGI` · `11-21` · `BE #26`
**Intinya:** Angka jurnal guru berbeda antar halaman (contoh: 12/17 di satu tempat, 13/19 di tempat lain).
- **PRD:** Belum pasti (belum dicek).
- **Figma:** Satu angka yang konsisten (`3223:375300`, `377496`).
- **Sekarang:** `/reports` & ekspor menghitung ke guru pengganti, tapi `/journals?teacher_id` masih ikut mengembalikan jadwal guru asal yang digantikan.
- **Pilihan:**
  - **A (Saran):** Jurnal yang diambil alih dihitung milik **guru pengganti** di semua tempat. Jadwal yang digantikan tetap boleh tampil sebagai info.
  - **B:** Tetap dihitung milik guru asli.
- **Usulan pemilik proyek:** Pilih **A** (dihitung milik guru pengganti).
- **Yang mengerjakan:** BE.
- **Keputusan tim:** ____

---

#### 7. Arti angka "Guru Belum Konfirmasi Kehadiran" di Beranda `TINGGI` · `14-22` · `BE #36`
**Intinya:** Judul kartu menyebut jumlah **guru**, tapi server menghitung jumlah **jam pelajaran** — termasuk jam yang sudah tercatat tidak hadir dan yang **belum mulai**.
- **PRD:** Belum pasti (belum dicek).
- **Figma:** Jumlah guru (`3223:411049`). Di dashboard guru sudah ada badge "Belum Mulai" (`3223:412335`).
- **Sekarang:** **Dashboard guru selesai**, sudah menampilkan "Belum Mulai". Dashboard admin & waka masih memakai angka lama dari server.
- **Pilihan:**
  - **A (Saran):** Hitung **guru unik** (`DISTINCT`) yang jamnya **sudah mulai** dan belum tercatat.
  - **B:** Tetap hitung semua jam pelajaran hari ini.
- **Usulan pemilik proyek:** No. 27 — jam yang belum mulai tidak dihitung.
- **Yang mengerjakan:** BE.
- **Keputusan tim:** ____

---

#### 8. Rentang tanggal "Semester ini" di Unduh Rekap `TINGGI` · `08-A, 06-21` · `BE #14`
**Intinya:** Pilihan "Semester ini" masih memakai tanggal kalender tetap (Jan–Jun / Jul–Des), bukan tanggal tahun ajaran di server. Wali kelas juga ditolak (`403`) saat membaca `/academic-years`.
- **PRD** (`Epic 3` baris 609): Tanggal semester ada di tahun ajaran.
- **Figma:** Ada pilihan "Semester ini" (`3223:308953`, `234499`).
- **Sekarang:** Pakai Jan–Jun / Jul–Des.
- **Pilihan:**
  - **A (Saran):** Buat endpoint semester aktif yang bisa dibaca wali kelas, dan wajibkan `end_date` untuk semester aktif.
  - **B:** Tetap pakai Jan–Jun / Jul–Des.
- **Usulan pemilik proyek:** Sementara tetap seperti sekarang sampai BE siap.
- **Yang mengerjakan:** BE + FE.
- **Keputusan tim:** ____

---

#### 9. Pencatat absensi pertama kali setelah lewat 7 hari `TINGGI` · `BE bag. C`
**Intinya:** PRD belum menjelaskan siapa yang boleh mengisi absensi pertama kali kalau jadwalnya sudah lewat 7 hari.
- **PRD** (`Epic 5` baris 209, 298): Belum dijelaskan.
- **Figma:** Belum pasti.
- **Sekarang:** Di server, pengisian oleh wali kelas saat guru tidak hadir dibatasi sampai 7 hari ke belakang. Aturan setelah itu belum ada di PRD.
- **Pilihan:**
  - **A (Saran):** Hanya **Admin / Waka Kurikulum**.
  - **B:** Wali kelas tetap boleh dengan alasan khusus.
- **Usulan pemilik proyek:** Belum ada.
- **Yang mengerjakan:** PRD (tulis aturannya) → BE + FE.
- **Keputusan tim:** ____

---

#### 10. Mengisi peserta kegiatan lama yang terlewat `TINGGI` · `BE #45`
**Intinya:** Dua aturan di PRD Epic 8 saling bertentangan — satu melarang menambah siswa baru di kegiatan lama (snapshot), satu lagi membolehkan Admin/Waka Kurikulum menginput siswa yang terlewat.
- **PRD** (`Epic 8` baris 119 vs baris 377): Saling bertentangan.
- **Figma:** Peserta belum diabsen ikut tampil + ada tombol "Input Absensi" (`3223:288099`).
- **Sekarang:** Jika kegiatan lama sudah punya 1 catatan, siswa lain tidak bisa dipilih lagi.
- **Pilihan:**
  - **A (Saran):** Simpan daftar peserta terpisah dari absensi, agar siswa yang terlewat tetap bisa diisi belakangan.
  - **B:** Ikut snapshot saja; siswa yang terlewat tidak bisa ditambahkan.
- **Usulan pemilik proyek:** Belum ada (diminta bahas bersama tim).
- **Yang mengerjakan:** BE + FE + PRD.
- **Keputusan tim:** ____

---

### B. Hak Akses

#### 11. Filter Kelas & Mapel untuk Waka Kesiswaan `SEDANG` · `04-34, 04-47, 11-15` · `BE #30`
**Intinya:** Server menolak (`403`) Waka Kesiswaan membaca daftar mapel (`GET /subjects`), sehingga filter Mapel disembunyikan.
- **PRD** (`Epic 4` baris 423, 447): Meminta lima filter lengkap untuk Waka Kesiswaan.
- **Figma:** Menampilkan filter Mapel (`3223:160223`, `376486`).
- **Sekarang:** Disembunyikan agar tidak galat `403`.
- **Pilihan:**
  - **A (Saran):** Beri izin **baca saja** (`subject.view`) ke Waka Kesiswaan, lalu tampilkan filternya lagi.
  - **B:** Tetap sembunyikan dan hapus dari Figma/PRD.
- **Usulan pemilik proyek:** Buka akses `subject.view` di BE (`KEKURANGAN-BE #30`).
- **Yang mengerjakan:** BE + FE.
- **Keputusan tim:** ____

---

#### 12. Hapus mapel yang dipakai & ubah kelas nonaktif `TINGGI` · `03-22, 03-29`
**Intinya:**
- Kelas nonaktif: Figma mematikan tombol "Ubah", sedangkan PRD membolehkan ubah kelas lama.
- Hapus mapel dipakai: Figma & Epic 3 menampilkan tombol hapus lalu menolak & menawarkan "Nonaktifkan", tapi Desain 3 menyembunyikannya.
- **PRD** (`Epic 3` baris 382, 408, 531, 558; `Desain 3` baris 47).
- **Figma:** "Ubah" kelas nonaktif mati; tombol hapus mapel tetap ada (`3223:85081`).
- **Sekarang:** **FE selesai, ikut Figma.** "Ubah" kelas nonaktif mati dengan keterangan. Tombol hapus mapel tampil untuk semua mapel; mapel yang dipakai ditolak dan ditawari "Nonaktifkan".
- **Pilihan:**
  - **A (Saran):** Ikut Figma (matikan "Ubah" kelas nonaktif; hapus mapel tetap ada lalu ditolak & ditawari Nonaktifkan).
  - **B:** Ikut PRD/Desain lama.
- **Usulan pemilik proyek:** No. 21 — ikut Figma.
- **Yang mengerjakan:** PRD.
- **Keputusan tim:** ____

---

#### 13. Tombol "Ubah" dan "Hapus" pada baris kegiatan `TINGGI` · `04-A`
**Intinya:** Di Daftar Jadwal, tombol "Hapus" pada baris kegiatan dulu muncul padahal ditolak server.
- **PRD** (`Epic 4` baris 538, 615; `Desain 4` baris 252): "Ubah" membuka form ubah kegiatan; "Hapus" disembunyikan.
- **Figma:** "Ubah" ada di menu baris (`3223:138990`).
- **Sekarang:** **FE selesai (pilihan A).** "Ubah" membuka form ubah kegiatan, "Hapus" tidak tampil di baris kegiatan.
- **Pilihan:**
  - **A (Saran):** Arahkan "Ubah" ke form ubah kegiatan, sembunyikan "Hapus".
  - **B:** Biarkan tampil dengan pesan galat.
- **Usulan pemilik proyek:** No. 5 — "Ubah" tetap ada.
- **Yang mengerjakan:** Tidak ada lagi, cukup disetujui tim.
- **Keputusan tim:** ____

---

### C. Alur

#### 14. Panjang OTP, batas salah, & tombol "Verifikasi" setelah kirim ulang `TINGGI` · `01-A, 01-21, 01-22`
**Intinya:**
1. Panjang OTP: PRD tulis **8 karakter**, BE & FE sudah **6 karakter** (huruf besar + angka).
2. Batas salah: BE, PRD, dan FE sudah **5 kali**.
3. Di Figma HP setelah kirim ulang, tombol "Verifikasi" hilang — kalau ditiru, kode baru tidak bisa dikirim.
- **PRD** (`Epic 1` baris 522, 527, 534, 538, 549–551).
- **Figma:** "6 digit" (`3223:80620`), sisa percobaan (`3223:79918`), tanpa "Verifikasi" setelah kirim ulang (`3223:82334`).
- **Sekarang:** **FE dan BE selesai (pilihan A).** 6 karakter, batas salah 5 kali, sisa percobaan dari server.
- **Pilihan:**
  - **A (Saran):** 6 karakter (huruf besar & angka), batas salah 5 dari `attempts_remaining` server, tombol "Verifikasi" tetap ada selama kode aktif.
  - **B:** Ubah kembali ke 8 karakter sesuai PRD.
- **Usulan pemilik proyek:** No. 2 & 13 — 6 karakter, batas salah 5.
- **Yang mengerjakan:** PRD (tulis 6 karakter) + Figma.
- **Keputusan tim:** ____

---

#### 15. Tombol "Absen Sekarang" untuk guru dan wali kelas `TINGGI` · `04-15, 05-03, 05-35`
**Intinya:** Guru perlu tombol "Absen Sekarang" untuk membuka lagi form setelah scan QR. Wali kelas perlu tombol serupa saat guru tidak hadir.
- **PRD:** `Epic 4` baris 435 belum menyebut tombol untuk guru (hanya "Isi Jurnal"). `Epic 5` baris 112 menyebut form terbuka setelah konfirmasi hadir.
- **Figma:** Ada "Absen Sekarang" dan "Absen Sekarang (Guru Tidak Hadir)" (`3223:159757`, `186196`).
- **Sekarang:** **Guru selesai**, tombol tampil di jadwal setelah konfirmasi hadir. **Wali kelas belum**, karena server tidak mengirim status kehadiran guru ke wali kelas (`BE #58`).
- **Pilihan:**
  - **A (Saran):** Tampilkan untuk guru **setelah konfirmasi hadir**, dan untuk wali kelas dengan label "(Guru Tidak Hadir)".
  - **B:** Ikut PRD Epic 4 lama (tanpa tombol untuk guru).
- **Usulan pemilik proyek:** No. 6 — tambah untuk guru dan wali.
- **Yang mengerjakan:** BE (#58), lalu FE untuk wali kelas + PRD.
- **Keputusan tim:** ____

---

#### 16. Draft jurnal saat koneksi putus: kirim otomatis atau manual `TINGGI` · `07-23`
**Intinya:** PRD & Figma menjanjikan draft dikirim ulang **otomatis** saat internet nyala. Aplikasi sekarang meminta guru menekan **Simpan** sendiri.
- **PRD** (`Epic 7` baris 171, 189; `Desain 7` baris 58): Kirim ulang otomatis.
- **Figma:** "Dikirim ulang otomatis" (`3223:270887`, `275953`).
- **Sekarang:** **FE memakai pilihan A.** Tulisan disimpan di perangkat, lalu guru menekan Simpan lagi setelah koneksi kembali.
- **Pilihan:**
  - **A (Saran):** Guru tekan Simpan sendiri (lebih aman, tidak bentrok). Ubah teks Figma & PRD.
  - **B:** Bangun fitur kirim otomatis.
- **Usulan pemilik proyek:** Guru menekan Simpan sendiri.
- **Yang mengerjakan:** Figma + PRD (jika A), atau FE (jika B).
- **Keputusan tim:** ____

---

#### 17. Keluar (Logout) saat server gagal `TINGGI` · `01-32`
**Intinya:** Saat tombol Keluar ditekan tapi server gagal dihubungi, apakah pengguna tetap dikeluarkan dari HP/laptop atau ditahan?
- **PRD** (`Epic 1` baris 323; `Desain 1` baris 248): Sesi dihapus di server; tampilkan toast "Gagal keluar...".
- **Figma:** Toast "Gagal keluar..." (`3223:83504`).
- **Sekarang:** **FE memakai pilihan A.** Tetap keluar dari perangkat, tanpa pesan.
- **Pilihan:**
  - **A (Saran):** Tetap keluar dari perangkat walau server gagal (aman untuk perangkat bersama).
  - **B:** Tahan sesi dan minta coba lagi.
- **Usulan pemilik proyek:** No. 12 — tetap keluar dari perangkat.
- **Yang mengerjakan:** Figma + PRD (jika A).
- **Keputusan tim:** ____

---

#### 18. Setelah daftar: login ulang atau langsung masuk `SEDANG` · `BE bag. C`
**Intinya:** Sekarang siswa diminta login lagi setelah mendaftar, padahal PRD menulis langsung masuk.
- **PRD** (`Epic 1` baris 114): Langsung masuk.
- **Figma:** Belum pasti.
- **Sekarang:** Diminta login lagi.
- **Pilihan:**
  - **A (Saran):** Tetap minta login lagi, sesuaikan kalimat PRD.
  - **B:** Langsung masuk otomatis.
- **Usulan pemilik proyek:** Belum ada.
- **Yang mengerjakan:** PRD (jika A) atau BE + FE (jika B).
- **Keputusan tim:** ____

---

#### 19. Ubah semester lewat Data Master vs Migrasi `SEDANG` · `BE #52`
**Intinya:** Admin masih bisa mengubah semester tahun ajaran aktif lewat Data Master, yang efeknya mirip pindah semester tanpa lewat proses Migrasi.
- **PRD** (`Epic 3` baris 613): Transisi semester seharusnya hanya lewat Migrasi (Epic 10).
- **Figma:** Belum pasti.
- **Sekarang:** BE mengizinkan perubahan kolom semester.
- **Pilihan:**
  - **A (Saran):** Batasi (mis. hanya boleh jika belum ada kelas/jadwal); sisanya wajib lewat Migrasi.
  - **B:** Tetap izinkan dengan peringatan tegas.
- **Usulan pemilik proyek:** Belum ada (diminta bahas bersama tim).
- **Yang mengerjakan:** BE (+ FE jika ada peringatan).
- **Keputusan tim:** ____

---

### D. Tampilan

#### 20. Teks "Akses ditolak" & Generate QR di desktop `SEDANG` · `02-01, 03-05`
**Intinya:**
1. Teks halaman akses ditolak beda-beda antara PRD, Figma Epic 02, Figma Epic 03, dan FE.
2. Figma punya layar Generate QR di desktop (1440) dan FE menampilkannya, tapi PRD Epic 6 menulis hanya di HP.
- **PRD:** `Epic 2` baris 946 ("Tidak Punya Akses" / "Kembali ke Dashboard"); `Epic 6` baris 59 (QR hanya di HP).
- **Figma:** Epic 02 (`3223:68247`), Epic 03 (`3223:95243`), ada frame QR desktop 1440.
- **Sekarang:** **Kartu selesai:** satu kartu "Akses Ditolak" / "Kembali ke Beranda". QR masih tampil di desktop.
- **Pilihan:**
  - **A (Saran):** Satu kartu "Akses ditolak" + "Kembali ke Beranda". QR tetap boleh di desktop.
  - **B:** Ikut "Kembali ke Dashboard", batasi QR hanya di HP.
- **Usulan pemilik proyek:** No. 15 — satu kartu "Akses ditolak", "Kembali ke Beranda". (QR desktop belum ada.)
- **Yang mengerjakan:** Figma + PRD (FE hanya jika QR desktop ingin dibatasi).
- **Keputusan tim:** ____

---

## 3. PRD yang Perlu Diperbaiki

| Epic | Baris | Isi sekarang | Usulan isi baru |
|---|---|---|---|
| `PRD_Epic01_Authentication_Account.md` | 522, 534, 538 (+ PRD Utama 144, 472) | OTP **8 karakter** | Ubah jadi **6 karakter** (huruf besar & angka) |
| `PRD_Epic01_Authentication_Account.md` | 114 | Langsung masuk setelah daftar | Ikuti keputusan Topik 18 |
| `PRD_Epic01_Authentication_Account.md` | 323 & Desain 1 baris 248 | Sesi dihapus di server; toast gagal keluar | Tetap keluar walau server gagal (jika Topik 17 = A) |
| `PRD_Epic02_User_Role_Management.md` | 946 | "Tidak Punya Akses" / "Kembali ke Dashboard" | "Akses ditolak" / "Kembali ke Beranda" (jika Topik 20 = A) |
| `PRD_Epic03_Master_Data_Management.md` | 382, 408 | Kelas lama bisa diubah | "Ubah" nonaktif untuk kelas nonaktif (jika Topik 12 = A) |
| `PRD_Epic03_Master_Data_Management.md` | Desain 3 baris 47 | Tombol hapus mapel disembunyikan | Samakan dengan Epic 3 baris 531 & 558 |
| `PRD_Epic04_Schedule_Management.md` | 435 | Guru hanya punya "Isi Jurnal" | Tambah "Absen Sekarang" setelah konfirmasi hadir (jika Topik 15 = A) |
| `PRD_Epic05_Student_Attendance.md` | 209, 298 | Belum jelas siapa pencatat pertama lewat 7 hari | Tulis peran berwenang (Topik 9) |
| `PRD_Epic06_Teacher_Attendance.md` | 59 | Generate QR hanya di HP | Izinkan juga di desktop (jika Topik 20 = A) |
| `PRD_Epic06_Teacher_Attendance.md` | 362–365 | Status Hadir boleh tanpa ID guru | Catat bahwa server mengisinya sendiri |
| `PRD_Epic07_Teaching_Journal.md` | 110 | Batas materi belum tertulis | Tulis batas **255 karakter** |
| `PRD_Epic07_Teaching_Journal.md` | 171, 189 & Desain 7 baris 58 | Draft dikirim ulang otomatis | Guru menekan Simpan sendiri (jika Topik 16 = A) |
| `PRD_Epic08_School_Activity_Attendance.md` | 119 vs 377 | Snapshot saja vs boleh input peserta terlewat | Selaraskan sesuai Topik 10 |

---

## 4. Pekerjaan Backend yang Tidak Perlu Didiskusikan

Nomor dari `audit/KEKURANGAN-BE.md` bagian A yang sudah jelas perlu dikerjakan tanpa perlu rapat:

- **Info/kolom tambahan:** 1, 2, 3, 4, 5, 6, 11, 12, 20, 31, 34, 37, 56, 57, 58
- **Fungsi/filter/perbaikan teknis:** 7, 8, 9, 10, 13, 17, 23, 24, 25, 27, 28, 32, 33, 35, 38, 39, 41, 42, 44, 46, 47, 48, 49, 50, 51, 53, 54, 55, 59, 60
- *(Yang dibahas di Bagian 2: 14, 15, 16, 18, 19, 21, 22, 26, 29, 30, 36, 40, 43, 45, 52.)*
