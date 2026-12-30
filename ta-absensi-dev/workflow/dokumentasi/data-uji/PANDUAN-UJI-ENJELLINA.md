# Panduan uji Enjellina

Data siap pakai untuk E05–E08, C02, C03, C04, C07, dan regresi E05-F03/F08 serta E08-F04. Langkah rinci dan hasil yang diharapkan tetap mengacu ke [TESTING-PLAN.md](../TESTING-PLAN.md).

## Mulai

Dari folder proyek frontend, jalankan di PowerShell **tepat sebelum menguji**:

```powershell
powershell -ExecutionPolicy Bypass -File dokumentasi-absensi\data-uji\uji.ps1 -Reset
```

- Laptop: jalankan `npm run dev` seperti biasa, lalu buka `http://localhost:5173`. Kalau sudah menyala, muat ulang halaman dan login lagi. Pastikan alamatnya 5173, karena port lain ditolak backend (CORS).
- **Satu browser hanya untuk satu akun**, karena sesi dipakai bersama oleh semua tab. Untuk memakai dua peran sekaligus, buka profil Chrome lain, jendela Incognito, atau browser lain.
- Menekan Keluar memunculkan konfirmasi. Pilih Keluar sekali lagi.
- Jangan memuat ulang halaman berkali-kali dengan cepat. Token lama langsung batal, jadi kamu bisa diminta login lagi (batasan backend, `KEKURANGAN-BE.md` 59).
- Pindai QR di laptop: `/kehadiran-guru/scan?device=mobile` memakai webcam.
- HP: tambahkan `-HP` pada perintah di atas, lalu buka `https://<IP>:5174` yang dicetak skrip dan lewati peringatan sertifikat. Kamera HP hanya jalan lewat HTTPS.
- Skrip membuat `.env.development.local` supaya `npm run dev` memakai backend uji. **Hapus berkas itu setelah selesai menguji** untuk kembali ke backend 8080.
- Database uji `absensi_uji_enjellina` dipulihkan dari `database\dump\absensi.dump`, ditambah akun `051` dan data uji.
- `-Reset` mengosongkan database uji `absensi_uji_enjellina`, **termasuk hasil uji sebelumnya**. Tanpa `-Reset`, skrip hanya menyalakan server.
- Database `absensi` dan backend di port 8080 tidak diubah. Selesai menguji, tutup jendela "Backend uji" (dan "Frontend HP").

**Waktu penting**

| Batas | Artinya |
|---|---|
| Skrip hanya bisa `-Reset` pukul 05.00–19.00 | Di luar jam itu, slot akan melewati tengah malam. |
| Sebelum 09.00 | Satu-satunya waktu siswa bisa mengirim izin/sakit (T05-03, C04 langkah 1). |
| 3 jam sejak `-Reset` | Slot QR dan kode cadangan (jadwal 1, 2, dan impor C02) masih aktif. |
| 6–7 menit sejak `-Reset` | Jadwal 3 berakhir dan otomatis menjadi tidak hadir (T06-02). |
| 30 detik | Umur satu QR dan kode cadangan. |
| Senin–Sabtu | Impor pola C02 tidak tersedia pada hari Minggu. |

## Akun

Kata sandi semua akun: `12345`

Akun demo dari folder `database` juga bisa dipakai (`admin@example.com`, `guru@example.com`, `guru.wali@example.com`, dan lainnya), tetapi kelas X Demo dan XI Demo tidak punya jadwal. Untuk kasus uji, pakai akun `@uji.local` berikut.

| Peran | Email |
|---|---|
| Admin | `admin@uji.local` |
| Waka Kurikulum / Kesiswaan | `wakakur@uji.local` / `wakasis@uji.local` |
| Waka rangkap | `waka.sis-kur@uji.local`, `waka.kur-sis@uji.local` |
| Guru | `guru1@uji.local` sampai `guru5@uji.local` |
| Wali X Uji 1–4 | `wali1@uji.local` sampai `wali4@uji.local` |
| Siswa Inti X Uji 1, 2, 4 | `inti1@uji.local`, `inti2@uji.local`, `inti4@uji.local` |
| Siswa + Siswa Inti (X Uji 3) | `siswa-inti@uji.local`, `inti-siswa@uji.local` |
| Siswa X Uji 1 (12 orang) | `siswa.a@uji.local` sampai `siswa.k@uji.local` |
| Siswa X Uji 2 (6 orang) | `siswa.l@uji.local` sampai `siswa.p@uji.local` |
| Siswa X Uji 3 (5 orang) | `siswa.q@uji.local` sampai `siswa.s@uji.local` |
| Siswa X Uji 4 (5 orang) | `siswa.t@uji.local` sampai `siswa.w@uji.local` |

## Jadwal

Setelah konfirmasi hadir, guru membuka ceklis lewat tombol **Absen Sekarang** di Jadwal Mengajar. Untuk wali belum ada tombolnya, jadi buka langsung `/attendance/checklist/<ID>?mode=fallback`.

| ID | Kapan | Kelas · guru | Keadaan awal | Kasus |
|---|---|---|---|---|
| 1 | Sedang berlangsung | X Uji 1 · guru1 | Belum dikonfirmasi | T06-01, T05-01 |
| 2 | Sedang berlangsung | X Uji 2 · guru2 | Belum dikonfirmasi | T06-04 |
| 3 | Berakhir ±6 menit lagi | X Uji 3 · guru4 | Biarkan | T06-02 |
| 4 | Nanti hari ini | X Uji 3 · guru4 | Belum berlangsung | C03 |
| 5 | Tadi | X Uji 3 · guru4, diganti guru3 | Jurnal kosong | T07-01 |
| 6 | Tadi | X Uji 1 · guru1 | Jurnal kosong | T07-04 |
| 7 | Kemarin | X Uji 1 · guru1 | Ceklis terisi | T05-08 |
| 8 | Kemarin | X Uji 2 · guru2 | Jurnal kosong | T07-02 |
| 9 | Kemarin | X Uji 3 · guru4, diganti guru3 | Jurnal diisi guru3 | T07-05 |
| 10 | H−2 | X Uji 3 | Guru tidak hadir | C07 |
| 11, 12 | H−7, H−8 | X Uji 3 | Guru tidak hadir | T05-06 |

Riwayat 12 hari sebelumnya juga terisi untuk X Uji 1–3 dan mencakup dua bulan.

## Urutan yang disarankan

| Kasus | Akun | Yang dipakai |
|---|---|---|
| T05-03, C04 langkah 1 | `siswa.h` | Sebelum 09.00. Bukti: `berkas/bukti-izin.png` atau `berkas/bukti-sakit.pdf`, bisa diseret ke kotak unggah (T05-16) |
| T06-01 | `inti1`, lalu `guru1` di HP | Generate QR, lalu Kehadiran → pindai |
| T06-04 | `inti2`, lalu `guru2` | Buka `/kehadiran-guru/kode-cadangan` di HP. Di laptop tambahkan `?device=mobile` |
| T05-04 | `wali1` | Setujui F (izin), tolak G (sakit). Kerjakan sebelum T05-01 supaya hasilnya terlihat di ceklis |
| T05-13 | `guru1` | Jadwal Mengajar. Jadwal 6 punya Absen Sekarang karena sudah dikonfirmasi. Jadwal 1 baru punya setelah T06-01 |
| T05-01 | `guru1` | Pilih Absen Sekarang pada jadwal 1. F terisi Izin, G terisi Alpha, siswa lain kosong. Lihat temuan 1 |
| T05-09, T05-14 | `siswa.b`, `siswa.a` | Riwayat berupa kalender. B memuat izin dan catatannya berbeda dari A. Buka juga bulan sebelumnya |
| T05-15, T04-14 | Akun guru + wali | Akun `@uji.local` tidak ada yang rangkap guru + wali. `guru.wali@example.com` hanya bisa untuk melihat tab, karena kelasnya tidak punya jadwal |
| T05-02 | `wali1` | Rekap kelas X Uji 1 |
| C02 | `admin` → `inti4` → `guru5` → `wali4` | Impor `berkas/pola-C02.xlsx` di `/jadwal/daftar/import`, lalu QR, ceklis lewat Absen Sekarang, rekap. Jadwal hasil impor pertama setelah `-Reset` ber-ID 49 |
| T06-02 | `admin` | Kehadiran Guru, jadwal 3, sekitar 7 menit setelah `-Reset` |
| T06-03, T06-05 | `wakakur`; `guru1` | Filter guru1 dan guru2; unduh rekap sendiri |
| T05-10 | `siswa.a` | Ringkasan memuat F dan G tanpa alasan dan bukti |
| C04 langkah 2–4 | `wali1`, `siswa.h` | Kegiatan "Class Meeting". Setelah 09.00 pakai pengajuan F dan akun `siswa.f` |
| T05-05 | `inti1` | `berkas/surat-dispensasi.pdf` |
| T05-06 | `wali3` | Checklist 11 terbuka, 12 ditolak |
| T05-07, T05-12 | `wali1`, `guru1` | I = 3 hari, J = 5, K = 9; wali1 punya 6 notifikasi Alpha. Guru membuka `/peringatan-alpha` |
| T05-11 | `wakasis` | Ambang 3: I, J, K, L, M. Ambang 5: J, K, M. Ambang 9: K |
| C07 | `admin`, `wali3` | Checklist 10, isi Alpha untuk Q (sudah 2 hari Alpha), siswa lain Hadir. Muncul satu peringatan 3 hari |
| T05-08 | `guru1` | Ubah absensi jadwal 7. Harus ditolak |
| T07-01, T07-04 | `guru3`; `guru1` | Jurnal jadwal 5; pengingat jadwal 6 (muncul ≤1 menit setelah server hidup) |
| T07-02, T07-03 | `admin`; `wakakur` | Jurnal jadwal 8; ekspor dua periode berbeda |
| T07-05 | `guru4` | Jurnal jadwal 9: hanya baca, unduh PDF |
| C03 | `wakakur` → `guru3` → `guru4` → `admin` | Ganti guru jadwal 4 ke Guru Tiga |
| T08-01 | `wali1` | "Lomba Kebersihan": F tercatat Izin dari pengajuan |
| T08-02, T08-06 | `wali1`; `admin` | "Lomba Kebersihan", dua kelas, status dan sumber berbeda |
| T08-03 | `wali1` | "Class Meeting": penyebut harus 12, bukan 30 |
| T08-04 | `wali2` di dua browser | "Latihan Upacara", ubah siswa yang sama (L). Harus dua browser atau profil, bukan dua tab |
| T08-05 | `wakasis` | "Lomba Kebersihan": hanya lihat dan filter |
| E08-F04 | `admin` atau `wakakur` | "Latihan Upacara": O dan P kosong, sisanya terisi |
| Isi lalu koreksi kegiatan | `wali1`, lalu `admin` | "Kerja Bakti" (kemarin), 12 peserta kosong |
| E05-F03 | dua akun Waka rangkap | Koreksi satu absensi di Absensi Siswa |
| E05-F08 | dua akun Siswa + Inti | Unggah `berkas/surat-dispensasi.pdf` |

## Temuan awal saat data disiapkan

Hasil ini terlihat lewat API dan kode. Pastikan di layar sebelum menandai kasusnya.

1. **T05-01, baris kosong.** Backend masih mengirim siswa tanpa catatan sebagai Hadir, tetapi layar sekarang menampilkannya kosong. Validasi "status kosong" bisa diuji dengan backend. Kalau ceklis baru langsung terisi Hadir, catat sebagai gagal.
2. **C04 langkah 4, izin tidak tersimpan ke kegiatan.** Setelah wali menyetujui izin, tidak ada baris absensi kegiatan yang dibuat. `FindWaliKelasUserID` di backend (`repositories/activity_attendance_repository.go:236`) mengembalikan galat yang diabaikan pemanggilnya. Form kegiatan hanya menampilkan status usulan sampai wali menyimpannya.
3. **Ceklis untuk wali belum punya tombol.** Guru memakai Absen Sekarang. Tombol untuk wali menunggu backend mengirim status kehadiran guru.
4. **C03 langkah 3.** Setelah Waka mengganti guru, jurnal itu tidak muncul di daftar jurnal guru asal. Pada penggantian lewat QR (T07-05), jurnal muncul.
5. **Regresi urutan role.** Backend selalu mengirim role dalam urutan yang sama, jadi kedua akun rangkap menerima urutan identik di frontend.
