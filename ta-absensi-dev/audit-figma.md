# Audit layout dan state aplikasi absensi

19 Desember 2026 · Figma TA XII · halaman website · kode lokal termasuk perubahan yang belum di-commit

**Prioritas pertama adalah hasil pemindaian QR guru.** Kode menampilkan keberhasilan untuk setiap hasil pemindaian yang berisi teks. Dua masalah berikutnya adalah paginasi kehadiran yang terkunci dan notifikasi kedaluwarsa yang tidak berpindah halaman.

## Cakupan dan metode

[Inventaris 651 frame](audit-figma-frames.csv) memuat nama, kelompok peran, ID node dan ukuran dari tujuh section terpilih. Angka ini menghitung frame langsung di bawah grup peran, termasuk contoh komponen. Kolom 390 menghitung lebar aktual frame dalam piksel.

Saya membandingkan sampel ukuran, posisi, warna dan teks layer Figma dengan CSS, JSX dan alur perubahan state. Bukti kesesuaian hanya berlaku untuk bagian yang disebut. Belum ada perbandingan screenshot browser, pengujian perangkat, atau verifikasi respons server. Tidak ada persentase kelulusan karena tiap frame belum diuji satu per satu.

| Epic | Frame | Lebar 390 | Hasil pemeriksaan sampel |
|---|---:|---:|---|
| 02 Akun dan peran | 64 | 0 | E2-02 memuat petunjuk pengaturan Wali Kelas dan login Google seperti AccountForm.tsx baris 98–104. E2-17 memiliki banner konflik lewat state stale di baris 49. Posisi panel dan warna berbeda. |
| 03 Data master | 140 | 13 | E3-01 menampilkan 10 siswa per halaman. Siswa.tsx baris 47 dan 103 memakai usePaged dengan PER_PAGE 10 di components/common.tsx. Validasi NISN wajib, 10 digit dan duplikat tersedia di baris 112–116 dan 167–168 untuk E3-07 sampai E3-09. Posisi panel dan warna berbeda. |
| 06 Kehadiran guru | 155 | 61 | E6-01 memiliki panel sesuai ukuran, tetapi navigasi halaman berbeda. E6-29 hingga E6-35 memiliki masalah transisi setelah kamera membaca QR. |
| 09 Wali kelas | 106 | 40 | E9-01 memuat jumlah anggota dan siswa inti seperti homeroom/views/Management.tsx baris 24–25. E9-46 dan E9-47 memiliki pemeriksaan konflik kelas dan akun nonaktif di services/homeroomService.ts baris 26–32. Pesan 422 berbeda. |
| 10 Migrasi | 44 | 0 | E10-01 memakai footer satu halaman seperti migration/HistorySection.tsx baris 149–173. Tombol halaman dikunci sehingga perlu diuji lagi bila riwayat bertambah. E10-41 memiliki centang persetujuan risiko dan pemeriksaan cooldown di PromotionForm.tsx baris 53–54 dan 75–92. Tampilan tombol aktif belum diuji. |
| 12 Notifikasi | 82 | 26 | E12-01 memiliki dropdown selebar 400 px dengan jarak kanan 12 px dari panel, sesuai notifications.css baris 14–20 di desktop. NotificationList.tsx baris 26–39 menangani loading, gagal dan kosong. E12-19 berbeda pada lokasi banner. |
| 14 Dashboard | 60 | 23 | E14-01 memiliki pintasan Kelola Jurnal dan Rekap Terpadu di dashboard/data.ts baris 46–59. E14-04 didukung pemeriksaan gagal dan coba lagi per ID kartu di components/StaffDashboard.tsx baris 61–90. Warna panel berbeda. |
| Total | 651 | 163 | |

## Temuan dan kriteria uji ulang

Lokasi komponen fitur dihitung dari `src/features/`. Prioritas mengikuti dampak pada pengguna.

### Tinggi · E6-29 sampai E6-35 · QR selalu tampak berhasil

Di `teacher-attendance/pages/ScanPage.tsx:218–220,285`, handleDetected menyimpan teks mentah. Saat teks terisi, effectiveState langsung menjadi success-hadir. Layar verifying, expired dan invalid tersedia sebagai simulasi, tetapi hasil baca kamera melewati pilihan tersebut. Ini bisa memberi kesan kehadiran sudah tercatat. Audit ini tidak membuktikan penyimpanan data.

Uji sebagai guru pada layar 390 px. Pindai QR valid, kedaluwarsa, salah dan sudah tercatat. Setiap hasil harus melewati verifikasi dan menampilkan hasil yang sesuai. Tampilkan berhasil hanya setelah ada konfirmasi.

### Sedang · E6-01 · Paginasi daftar kehadiran

Figma menampilkan 1–10 dari 312 data dan navigasi hingga halaman 32. Di `teacher-attendance/pages/AdminAttendancePage.tsx:342–352`, jumlah tampil dan total sama-sama memakai shown.length. Angka 1 tetap dan kedua tombol selalu disabled. Perbedaannya tetap ada jika jumlah data contoh diubah.

Uji dengan 11 baris. Halaman pertama harus berisi 10 baris dan Berikutnya aktif. Halaman kedua harus menampilkan sisa satu baris dan memungkinkan kembali.

### Sedang · E12-19 · Banner tautan kedaluwarsa

Desain menempatkan banner pada halaman tujuan. Di `notifications/components/NotificationList.tsx:35–45` klik memanggil read(item). Di `notifications/hooks/useNotifications.ts:31–41` fungsi mengatur banner dan status baca tanpa navigasi. Teks banner sesuai, tetapi tampil di daftar.

Uji dengan membuka notifikasi ekspor kedaluwarsa dari lonceng admin. Pastikan halaman tujuan terbuka, banner terlihat di sana dan status baca diperbarui.

### Rendah · E9-47 · Pesan undangan

Figma menampilkan “Akun siswa ini berstatus nonaktif dan tidak dapat diundang ke kelas”. Kode menampilkan “Akun siswa tidak aktif.” dari `homeroom/services/homeroomService.ts:30` melalui `views/Classroom.tsx:26–32`. Samakan pesan dan uji bahwa anggota kelas tidak bertambah.

### Rendah · Panel desktop dan warna

Pada lebar 1440 px dengan sidebar terbuka, `src/components/layout/MainLayout.css:28,552–562,595–605` menghasilkan sidebar 248 px, panel mulai x=248 dan y=12, lebar 1180 px, radius 20 px. Nilai ini sesuai E6-01, E9-01, E10-01, E12-01 dan E14-01.

| Frame | Panel Figma | CSS | Selisih |
|---|---|---|---|
| E2-02, E3-01 | x=250, lebar 1178, #F9F5F5 | x=248, lebar 1180, #FAF8FA | Pembungkus Figma bergeser 2 px ke kanan. Tepi kanan sama. Warna berbeda. |
| E6-01, E9-01, E10-01, E12-01 | #F9F5F5 | #FAF8FA | Warna latar panel berbeda. |
| E14-01 | #E8E3E8 | #F2EEF3 | Aturan khusus di dashboard/dashboard.css baris 1–3. |

Uji ulang pada zoom 100% dengan tinggi sesuai CSV. Periksa warna pada area panel yang tidak tertutup kartu. Untuk E2 dan E3, konfirmasi apakah offset 2 px disengaja sebelum mengubah komponen bersama. Pada mobile, gunakan lebar 390 px sesuai ukuran frame meskipun nama grup E3 menyebut 375. Prioritaskan pemeriksaan drawer, tabel yang meluber, tombol bawah dan pesan validasi.
