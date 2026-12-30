# Rencana pengujian manual E-Absensi

Acuan fitur, hak akses, dan batas FE berasal dari [FITUR-DAN-HAK-AKSES.md](FITUR-DAN-HAK-AKSES.md). Urutan lintas role mengikuti [FLOW-APLIKASI.md](FLOW-APLIKASI.md).

**Status** — ☐ belum, ☑ lulus, ✗ gagal. Semua kasus dimulai dengan ☐. Jika prasyarat belum tersedia, pertahankan ☐ dan catat penghalangnya. Jika aksi telah dicoba dan hasilnya menyimpang, tandai ✗. ⚠ menunjukkan bukti FE parsial atau selisih. ❌ menunjukkan aksi yang belum tersedia menurut penelusuran sumber. Nilai proses otomatis melalui hasil yang terlihat oleh pengguna.


## Cara menjalankan pengujian lokal

Enjellina dan Ema bekerja mandiri di lingkungan lokal masing-masing. Setiap tester menyiapkan akun, kelas, jadwal, dan contoh catatan yang diperlukan untuk kasusnya sendiri. Untuk skenario lintas peran, gunakan profil browser terpisah atau keluar lalu masuk sebagai peran berikutnya di lingkungan yang sama. Keduanya bisa mulai tanpa saling menunggu atau berkirim data.

- **Lokal dengan dummy.** Pilih kasus dengan data contoh yang tersedia. Misalnya, pilih status siswa, kosongkan satu baris untuk menguji validasi, lalu coba Pilih Semua Hadir. Catat hasil yang benar-benar terlihat. Jika tombol Simpan memberi respons simulasi, tulis “respons simpan dummy”. Biarkan pemeriksaan riwayat atau rekap dari transaksi itu berstatus ☐ jika data contoh tidak ikut berubah.
- **Lokal dengan backend (BE).** Buat data uji sendiri atau gunakan data yang sudah tersedia di BE lokal. Untuk memeriksa penyimpanan atau perpindahan data antarperan, gunakan BE yang sama selama satu skenario. Misalnya, simpan ceklis sebagai guru lalu buka rekap sebagai wali dan cocokkan tanggal, kelas, serta jumlah per status.
- **Pencatatan.** Tulis mode di samping hasil setiap kasus, misalnya “T05-01 · dummy · validasi status kosong lulus” atau “C02 · BE lokal · rekap cocok dengan ceklis”. Pilih mode sesuai tujuan kasus. Jika hanya sebagian langkah bisa diuji, catat langkah yang lulus dan langkah yang masih tertunda.

## Bagian 1 — Enjellina menguji QR, kehadiran, alur absensi yang kompleks, rekap dan notifikasi

Enjellina bertanggung jawab atas seluruh kasus E05–E08, E11 dan E12, skenario lintas fitur C02, C03, C04, C05, C07, serta regresi R03 (E05-F03/F08), R04 (E11-F02) dan R05 (E08-F04). QR digunakan untuk mengonfirmasi kehadiran guru. Kehadiran setiap siswa dicatat melalui ceklis pelajaran.

| Tahap | Langkah uji | Hasil yang harus diperiksa |
|---|---|---|
| Persiapan | Pilih atau siapkan sendiri kelas, pengurus aktif, guru dan slot pelajaran yang sedang berlangsung di lingkungan lokal Enjellina. Catat kelas, mapel, tanggal dan jam. Gunakan dua perangkat, satu untuk Siswa Inti dan satu HP untuk Guru. | Kedua akun melihat jadwal yang sama. Catat apakah sesi memakai backend atau data dummy. Jika memakai dua perangkat, buka instalasi uji Enjellina yang sama pada keduanya. |
| QR guru (T06-01, C02) | Siswa Inti membuka Generate QR untuk slot tersebut. Guru membuka pemindai, mengizinkan kamera, memindai QR, memeriksa jadwal lalu mengonfirmasi. Buka riwayat guru. | Nama guru, kelas, tanggal dan slot sesuai. Guru tercatat hadir dan dapat melanjutkan ke ceklis siswa. |
| Status siswa (T05-01) | Pada lima baris yang bisa diisi, biarkan A kosong. Pilih Izin untuk B, Sakit untuk C, Alpha (tanpa keterangan) untuk D dan Dispensasi untuk E. Coba simpan. Kemudian tekan **Pilih Semua Hadir**. | Selama masih ada status kosong, ceklis belum bisa disimpan. Setelah tombol ditekan, A menjadi Hadir. Pilihan B sampai E tetap sama. |
| Simpan dan buktikan hasilnya (C02, T05-02, T05-09) | Catat nama dan jumlah siswa per status, lalu simpan. Buka kembali data jadwal. Sebagai wali, unduh rekap untuk kelas dan periode yang sama. Sebagai siswa B, buka riwayat pribadi. | Status setiap siswa sesuai ceklis. Cocokkan jumlah pada slot uji dengan rekap. Siswa B melihat Izin pada pelajaran itu dan hanya melihat riwayatnya sendiri. |
| Guru hadir lewat kode atau tidak hadir (T06-04, T06-02, T05-06) | Gunakan dua slot terpisah. Pada slot pertama, guru memasukkan kode cadangan valid saat kamera tidak tersedia dan mengonfirmasi. Biarkan slot kedua berakhir tanpa konfirmasi dan tanpa guru pengganti. Setelah hasil otomatis tersedia, Admin membuka Kehadiran Guru. | Slot pertama menunjukkan guru hadir. Slot kedua menunjukkan guru tidak hadir. Sebagai wali, uji batas waktu ceklis pengganti pada T05-06 dan peringatan Alpha siswa pada C07. |
| Izin, jurnal pengganti dan kegiatan (E05, E07, E08) | Jalankan C04 dari pengajuan izin sampai status peserta kegiatan. Untuk C03, gunakan jadwal dengan guru pengganti, isi jurnal lalu periksa rekap. Pada kegiatan terpisah, isi ceklis, koreksi satu status dengan alasan, lalu buka kembali kegiatan. | Keputusan sesuai pengajuan. Jurnal sesuai jadwal pengganti. Status peserta sesuai koreksi terakhir. Jika daftar peserta belum tersedia, catat langkah yang terhalang. |
| Rekap dan ekspor (E11, C05, R04) | Catat jumlah per status dari ceklis yang sudah disimpan di lingkungan lokal Enjellina. Pilih kelas dan periode yang sama, lalu unduh laporan. Jalankan C05 dengan dua akun staf. Untuk R04, buka rekap dan riwayat ekspor di ponsel dengan akun Guru + Waka. | Angka laporan sesuai ceklis. Notifikasi ekspor hanya terlihat oleh peminta. Rekap pribadi tersedia di ponsel dan unduhan khusus web dibatasi. |
| Notifikasi (E12) | Setelah undangan kelas, keputusan izin, pembatalan kegiatan, atau ekspor, buka Pusat Notifikasi akun penerima. Siapkan sendiri undangan dan penetapan pengurus untuk T12-03. | Pesan sesuai kejadian dan penerima. Klik notifikasi membuka data yang dimaksud. |

## Bagian 2 — Ema menguji fitur lainnya

Ema bertanggung jawab atas semua kasus pada kelompok berikut. Langkah per kasus, akun yang digunakan, dan hasil yang diharapkan tercantum di tabel B dan C.

| Kelompok | Langkah uji | Hasil yang harus diperiksa |
|---|---|---|
| Akun dan sesi (E01–E02) | Daftarkan siswa, masuk, uji pemulihan dengan OTP, lalu keluar dari satu perangkat. Sebagai Admin, buat staf, ubah perannya, kemudian masuk memakai akun staf tersebut. | Identitas cocok dengan pendaftaran, sesi perangkat kedua tetap aktif setelah logout, dan menu staf sesuai peran yang disimpan. |
| Data, kelas dan jadwal (E03, E09, E04, C01) | Siapkan tahun ajaran, kelas, mapel dan guru. Tetapkan wali, undang siswa, tetapkan pengurus, lalu impor jadwal. Periksa hasil dari akun guru dan pengurus. Ulangi impor dengan referensi kelas salah. | Penugasan dan jadwal valid muncul pada kelas yang tepat. Periksa pesan kesalahan impor. Cocokkan hasil impor dengan berkas uji Ema sendiri. |
| Dashboard (E14) | Buka dashboard tiap peran, lalu cocokkan jadwal dan jumlah peserta dengan data kelas. | Isi dashboard sesuai penugasan. Catat jenis sesi demo atau biasa. |
| Log aktivitas (E13) | Lakukan satu perubahan pada akun uji dan catat waktunya, lalu cari tindakan itu di Log Aktivitas. | Pelaku dan waktu log cocok dengan tindakan uji. |
| Migrasi (E10, C06) | Jalankan paling akhir, setelah kasus Ema lainnya selesai. Catat kelas dan wali sebelum migrasi. Periksa pratinjau, jalankan migrasi pada periode uji, lalu buka riwayat dan penugasan baru. | Riwayat memuat perpindahan yang dilakukan. Kelas dan wali pada periode baru sesuai hasil yang diharapkan pada C06. |
| Regresi akses (R01 E03-F03, R02 E04-F05) | Bandingkan detail kelas guru dengan kelas lain, serta menu hapus jadwal Admin dengan Waka. | Nilai tiap pemeriksaan memakai baris terkait pada tabel regresi di akhir dokumen. |

**Cara mencatat hasil untuk kedua tester.** Tandai status pada baris ID kasus yang dikerjakan. Jika gagal atau terhalang, catat ID, peran, kelas atau jadwal, langkah terakhir, hasil yang diharapkan, dan hasil yang terlihat. Untuk selisih rekap, tulis jumlah per status dari ceklis dan laporan.

## A. Urutan pengujian sistem

| Urutan | Epic dan fokus | Alasan urutan |
|---|---|---|
| 1 | E01 → E02 · Masuk, sesi, dan akun | Admin aktif diperlukan untuk membuat staf. Dua sesi berbeda diperlukan untuk memeriksa pemisahan hak dan perubahan bersamaan. |
| 2 | E03 · Tahun ajaran, kelas, mapel, guru, siswa | Profil guru memerlukan akun staf. Kelas memerlukan tahun ajaran. Identitas siswa berasal dari registrasi. |
| 3 | E09 → E12 · Wali, anggota, pengurus | Penugasan menghubungkan akun dengan kelas. Undangan dan penetapan pengurus menyediakan kejadian notifikasi pertama. |
| 4 | E04 · Libur dan jadwal | Impor memerlukan master yang cocok. Hari libur harus tersedia sebelum pola diterapkan. Sisihkan slot pelajaran dan kegiatan terpisah. |
| 5 | E14 · Dashboard tiap role | Setelah penugasan tersedia, pintasan dan isi dashboard dapat dibandingkan dengan kelas atau jadwal yang diketahui. |
| 6 | E05 → E12 · Izin, keputusan, dan surat | Periksa pengajuan dan bukti sebelum membandingkan keputusan dengan ringkasan kelas dan status peserta kegiatan. |
| 7 | E06 → E05 → E07 · Pelajaran | Konfirmasi guru membuka alur ceklis siswa. Gunakan slot tersendiri untuk guru absen, pengganti, dan jurnal kosong. |
| 8 | E08 → E12 · Kegiatan | Ceklis kegiatan membutuhkan kelas peserta, agenda, dan keputusan izin. Periksa pemberitahuan pembatalan pada agenda terpisah. |
| 9 | E11 → E12 · Rekap dan ekspor | Bandingkan berkas terhadap catatan pelajaran, jurnal, kegiatan, dan periode yang sudah diketahui. |
| 10 | E13 · Log aktivitas | Aktivitas nyata dari tahap sebelumnya memberi pembanding pelaku, waktu, dan jenis tindakan. Jika rute terhalang, catat batas pemeriksaan. |
| 11 | E10 → E03/E09/E04 · Tutup periode | Migrasi memengaruhi kelas dan penugasan yang dipakai kasus harian. Jalankan terakhir pada periode uji, lalu periksa riwayat dan koreksi kasus khusus. |

## B. Test case per epic

Setiap baris merupakan satu kasus manual. Periksa hasil pada akun dan perangkat sesuai kolom role. Untuk pengamatan otomatis, role pada tabel adalah pengguna yang memeriksa hasil.

### E01 · Autentikasi dan akun

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T01-01 | E01-F01 | Registrasi | Calon siswa | NISN dan email baru | 1. Buka Daftar<br>2. Isi formulir dengan data valid<br>3. Kirim formulir | Akun siswa terbentuk dan identitasnya muncul di Data Master Siswa. | ☐ |
| T01-02 | E01-F03 | Logout | Siswa | Akun masuk di dua perangkat | 1. Pilih Keluar di perangkat pertama, lalu Batal<br>2. Pilih Keluar lagi dan setujui<br>3. Muat ulang Dashboard di perangkat kedua | Batal tidak mengeluarkan. Setelah disetujui, sesi pertama berakhir dan sesi kedua masih dapat digunakan. | ☐ |
| T01-03 | E01-F04 | Ganti password | Guru | Sesi aktif dan akses OTP | 1. Buka Ganti Password<br>2. Masukkan OTP valid<br>3. Simpan password baru<br>4. Login ulang dengan password baru | Password baru dapat digunakan. | ☐ |
| T01-04 | E01-F05 | Lupa password | Siswa | Email akun terdaftar | 1. Buka Lupa Password<br>2. Ajukan pemulihan<br>3. Masukkan OTP valid<br>4. Simpan password baru<br>5. Login dengan password baru | Akses akun pulih. | ☐ |
| T01-05 | E01-F08 | Dashboard gabungan | Guru + Wali | Role gabungan aktif | 1. Buka Dashboard<br>2. Periksa menu kelas dan mengajar | Kedua cakupan tersedia dalam satu sesi. | ☐ |
| T01-10 | E01-F07 | Manajemen sesi | Guru | Admin dan Guru masuk di browser terpisah | 1. Admin menambah role Waka Kesiswaan pada akun Guru<br>2. Guru berpindah tab lalu kembali ke aplikasi | Menu role baru muncul tanpa login ulang. | ☐ |
| T01-12 | E01-F07 | Sesi antar tab | Siswa | Satu akun terbuka di dua tab browser yang sama | 1. Muat ulang kedua tab bergantian<br>2. Keluar dari salah satu tab | Kedua tab tetap masuk setelah dimuat ulang. Setelah keluar, tab lain ikut ke Login. Satu browser hanya memuat satu akun. | ☐ |
| T01-13 | E01-F08 | Menu profil | Guru + Wali | Akun dengan dua role | 1. Buka menu profil di laptop dan HP<br>2. Di HP pilih Ganti Kata Sandi<br>3. Tekan panah kembali | Email dan semua role tampil. Di HP menu muncul dari bawah, dan halaman Ganti Kata Sandi memakai panah kembali. | ☐ |
| T01-15 | E01-F02 | Login berhasil | Guru | Akun aktif dan belum masuk | 1. Buka Login<br>2. Isi email dan password yang benar<br>3. Pilih Masuk | Dashboard terbuka dengan nama dan menu sesuai role akun. | ☐ |
| T01-16 | E01-F02 | Login dengan Google | Siswa, Calon siswa | `VITE_GOOGLE_CLIENT_ID` terisi dan login Google aktif di BE. Siapkan akun Google yang emailnya terdaftar dan yang belum terdaftar | 1. Pilih Masuk dengan Google memakai akun terdaftar<br>2. Keluar, lalu ulangi memakai akun yang belum terdaftar | Akun terdaftar masuk ke Dashboard. Akun yang belum terdaftar diarahkan ke Lengkapi Profil Google. ⚠ Jika `VITE_GOOGLE_CLIENT_ID` kosong, hanya muncul pesan bahwa login Google sedang tidak tersedia. Catat sebagai penghalang. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T01-06 | E01-F06 | Verifikasi OTP | Siswa | Alur pemulihan aktif | 1. Masukkan OTP kurang dari enam karakter<br>2. Kirim kode | Pengguna belum dapat membuka Password Baru. | ☐ |
| T01-07 | E01-F01 | Registrasi | Calon siswa | NISN terdaftar | 1. Kirim formulir dengan NISN sembilan digit<br>2. Ulangi dengan NISN terdaftar | Kedua input ditolak dan tidak membuat siswa baru. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T01-08 | E01-F02 | Login | Siswa | Akun uji aktif | 1. Masukkan password salah lima kali dalam 15 menit<br>2. Coba login dengan password benar saat terkunci<br>3. Ulangi setelah 15 menit | Login ditolak selama terkunci dan kembali tersedia setelah durasi kunci. | ☐ |
| T01-11 | E01-F06 | Verifikasi OTP | Siswa | Alur pemulihan aktif | 1. Masukkan kode salah satu kali<br>2. Ulangi sampai lima kali<br>3. Kirim ulang kode | Sisa percobaan berkurang sesuai jawaban server. Setelah lima kali salah, kode tidak bisa dipakai lagi. Kode baru dapat digunakan. | ☐ |
| T01-14 | E01-F06 | Kuota kirim ulang OTP | Siswa | Alur pemulihan aktif | 1. Kirim ulang kode sampai batasnya habis | Tombol Verifikasi dan Kirim Ulang nonaktif, dan pesan batas tampil. | ☐ |
| T01-17 | E01-F07 | Pulih setelah server mati | Admin | BE lokal bisa dimatikan. Form Ubah Mapel terbuka | 1. Matikan BE<br>2. Simpan form<br>3. Tunggu di halaman galat<br>4. Nyalakan BE lagi tanpa memuat ulang halaman | Halaman galat menampilkan "Menyambung ulang ke server…". Setelah BE hidup, form Ubah Mapel terbuka kembali secara otomatis tanpa login ulang. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T01-09 | E01-F07 | Manajemen sesi | Siswa | Sesi sudah berakhir | 1. Buka URL Dashboard | Pengguna diarahkan ke Login. | ☐ |

### E02 · Manajemen akun dan role

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T02-01 | E02-F01 | Daftar dan pencarian | Admin | Akun guru tersedia | 1. Cari guru di Manajemen Akun<br>2. Buka hasil pencarian | Detail cocok dengan akun yang dicari. | ☐ |
| T02-02 | E02-F02 | Tambah akun staf | Admin | Identitas staf baru | 1. Buka Tambah Akun Staf<br>2. Isi data staf<br>3. Simpan akun | Akun staf muncul di daftar. | ☐ |
| T02-03 | E02-F03 | Ubah data akun | Admin | Akun staf uji | 1. Buka Ubah Akun<br>2. Ganti nama staf<br>3. Simpan perubahan<br>4. Buka ulang detail | Nama baru tampil pada akun yang sama. | ☐ |
| T02-08 | E02-F04 | Aktif/nonaktif | Admin | Akun staf uji aktif | 1. Buka detail akun lalu pilih Nonaktifkan<br>2. Pilih alasan di dalam dialog<br>3. Konfirmasi<br>4. Buka ulang detail | Daftar alasan bisa diklik. Akun nonaktif dan alasannya tampil sebagai teks, bukan kode. | ☐ |
| T02-09 | E02-F02 | Tombol terkunci saat menyimpan | Admin | Form Tambah Akun Staf terisi | 1. Klik Simpan dua kali dengan cepat | Tombol berubah menjadi "Menyimpan..." dan hanya satu akun yang dibuat. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T02-04 | E02-F05 | Kelola role | Admin | Akun staf dengan satu role | 1. Hapus pilihan role terakhir<br>2. Kirim perubahan | Akun tetap mempunyai sedikitnya satu role. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T02-05 | E02-F04 | Aktif/nonaktif | Admin | Detail akun terbuka di dua sesi Admin | 1. Pilih alasan lalu nonaktifkan akun dari sesi pertama<br>2. Kirim perubahan status lama dari sesi kedua | Dialog sesi kedua menampilkan sebab penolakan dari server. Status dari sesi pertama tidak tertimpa. | ☐ |
| T02-06 | E02-F06 | Hapus akun guru dan Admin | Admin | Sesi Admin aktif | 1. Buka detail akun sendiri<br>2. Coba hapus akun | Akun sendiri tetap tersedia. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T02-07 | E02-F07 | Otorisasi berbasis role | Guru | URL Manajemen Akun diketahui | 1. Buka URL Manajemen Akun | Kartu "Akses Ditolak" tampil dengan tombol "Kembali ke Beranda". | ☐ |

### E03 · Data master

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T03-01 | E03-F01 | Siswa | Waka Kurikulum | Siswa terdaftar | 1. Buka Detail Siswa<br>2. Ubah identitas akademik<br>3. Simpan perubahan<br>4. Buka ulang siswa | Detail menampilkan koreksi pada siswa yang sama. | ☐ |
| T03-02 | E03-F04 | Mata pelajaran | Guru | Mapel sudah diampu | 1. Buka Mapel Saya | Daftar sesuai penugasan guru. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T03-03 | E03-F02 | Guru | Admin | Dua akun guru dan satu NIP terpakai | 1. Buka Tambah Guru<br>2. Masukkan NIP yang sudah dipakai<br>3. Simpan profil | Profil duplikat ditolak. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T03-04 | E03-F05 | Tahun ajaran | Admin | Tahun ajaran uji | 1. Isi tanggal akhir sebelum tanggal mulai<br>2. Simpan tahun ajaran | Rentang tidak valid ditolak. | ☐ |
| T03-06 | E03-F03 | Kelas dan data master lain | Admin | Form ubah kelas yang sama terbuka di dua sesi | 1. Simpan perubahan di sesi pertama<br>2. Simpan perubahan lain di sesi kedua<br>3. Pilih Muat Ulang<br>4. Ulangi untuk tahun ajaran, guru, siswa, dan mapel | Sesi kedua ditolak dengan banner "Data telah diubah pihak lain". Setelah Muat Ulang, form berisi data terbaru dan bisa disimpan. Perubahan sesi pertama tidak tertimpa. | ☐ |
| T03-07 | E03-F04 | Mata pelajaran | Admin | T03-06 pada form ubah mapel sudah sampai muncul banner | 1. Tinggalkan form tanpa Muat Ulang<br>2. Buka Tambah Mapel<br>3. Isi data baru lalu simpan | Banner tidak terbawa ke form tambah dan tombol Simpan dapat dipakai. | ☐ |
| T03-08 | E03-F04 | Hapus mapel terpakai | Admin | Mapel dipakai pada jadwal | 1. Pilih Hapus pada mapel itu<br>2. Konfirmasi<br>3. Pilih Nonaktifkan | Penghapusan ditolak beserta sebabnya dan dialog menawarkan Nonaktifkan. Mapel menjadi tidak aktif. | ☐ |
| T03-09 | E03-F03 | Kelas tidak aktif | Admin | Satu kelas tidak aktif | 1. Buka detail kelas<br>2. Arahkan kursor atau ketuk tombol Ubah | Tombol Ubah nonaktif dan alasannya tampil. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T03-05 | E03-F03 | Kelas | Guru | Guru memiliki kelas diajar | 1. Buka Kelas Diajar<br>2. Pilih kelas | Informasi kelas tersedia tanpa daftar siswa. | ☐ |

### E04 · Manajemen jadwal

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T04-01 | E04-F01 | Unduh templat Excel | Admin | Sesi desktop | 1. Buka Impor Jadwal<br>2. Unduh templat<br>3. Buka berkas | Kolom hari, jam mulai, jam selesai, kelas, mapel, dan guru tersedia. | ☐ |
| T04-02 | E04-F04 | Ubah jadwal harian | Waka Kurikulum | Dua kejadian dari satu pola | 1. Ubah guru pada satu tanggal<br>2. Buka kejadian tanggal lain | Penggantian berlaku pada kejadian yang dipilih. | ☐ |
| T04-03 | E04-F05 | Hapus jadwal | Admin | Slot uji tanpa catatan operasional | 1. Hapus jadwal satuan<br>2. Buka kembali daftar tanggal terkait | Slot terpilih hilang dan slot lain tetap ada. | ☐ |
| T04-04 | E04-F06 | Kelola kegiatan sekolah | Admin | Slot pelajaran untuk kelas A | 1. Konversi slot menjadi kegiatan<br>2. Buka Kegiatan Sekolah | Agenda memuat kelas dan tanggal yang dipilih. | ☐ |
| T04-11 | E04-F06 | Kelola kegiatan sekolah | Admin | Kegiatan mendatang tampil di Daftar Jadwal | 1. Pilih Ubah pada baris kegiatan di Daftar Jadwal<br>2. Ganti nama dan jam<br>3. Simpan<br>4. Buka Kegiatan Sekolah | Form ubah kegiatan terbuka, bukan form jadwal pelajaran. Nama dan jam baru sama di kedua halaman. | ☐ |
| T04-05 | E04-F07 | Kelola hari libur | Admin | Semester dan pola valid | 1. Tetapkan satu hari libur aktif<br>2. Impor pola mingguan<br>3. Buka jadwal tanggal libur | Jadwal hasil impor melewati hari libur. | ☐ |
| T04-13 | E04-F07 | Konfirmasi hari libur | Admin | Satu hari libur aktif | 1. Geser status hari libur lalu pilih Batal<br>2. Ulangi dan setujui | Status hanya berubah setelah disetujui. | ☐ |
| T04-10 | E04-F08 | Kelola pola mingguan (F4.2b) | Admin | Pola uji dengan jadwal mendatang kosong dan satu jadwal yang sudah memiliki catatan | 1. Buka Pola Mingguan<br>2. Pilih Hapus lalu batalkan<br>3. Pilih Hapus lalu konfirmasi<br>4. Buka Daftar Jadwal | Pembatalan tidak mengubah data. Setelah konfirmasi, pola dan jadwal mendatang yang belum terpakai hilang. Jadwal dengan catatan tetap ada. | ☐ |
| T04-12 | E04-F08 | Tahun ajaran aktif di layar jadwal | Admin | Satu tahun ajaran aktif di Data Master | 1. Buka Pola Mingguan<br>2. Buka Impor Jadwal<br>3. Bandingkan dengan Data Master Tahun Ajaran | Judul pola dan banner Target Import memuat tahun, semester, dan tanggal yang aktif. Jika tanggal selesai kosong, muncul peringatan dengan tautan Atur Tahun Ajaran. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T04-06 | E04-F02 | Validasi dan impor | Admin | Templat dengan kelas yang tidak terdapat di master | 1. Unggah berkas<br>2. Periksa hasil validasi | Baris bermasalah teridentifikasi sebelum impor. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T04-07 | E04-F08 | Kelola pola mingguan (F4.2b) | Waka Kurikulum | Pola mempunyai jadwal lampau dan jadwal mendatang | 1. Buka Edit Pola Mingguan<br>2. Pilih guru lewat pencarian di dalam dialog<br>3. Simpan slot mingguan<br>4. Buka jadwal lampau | Pilihan guru bisa diklik dan tersimpan pada slot. Riwayat lama tetap sesuai catatan sebelum perubahan. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T04-08 | E04-F03 | Lihat jadwal | Siswa | Dua kelas dengan jadwal berbeda | 1. Buka Jadwal Kelas | Hanya jadwal kelas siswa yang tampil. | ☐ |
| T04-14 | E04-F03 | Tab jadwal guru dan wali | Guru + Wali | Kelas perwalian memiliki pelajaran dari guru lain | 1. Buka Jadwal Mengajar<br>2. Buka tab Jadwal Kelas Perwalian | Tab pertama hanya memuat pelajaran yang diajar sendiri. Tab kedua memuat semua pelajaran kelas perwalian. | ☐ |
| T04-09 | E04-F01 | Unduh templat Excel | Waka Kurikulum | URL impor dan templat uji | 1. Buka URL impor<br>2. Coba unduh templat<br>3. Coba impor pola valid | Menurut PRD kedua aksi khusus Admin. ⚠ Catat akses layar terpisah dari hasil tiap aksi. | ☐ |

### E05 · Absensi siswa

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T05-01 | E05-F01 | Ceklis pelajaran | Guru | Kehadiran guru sudah terkonfirmasi | 1. Buka Form Ceklis yang belum pernah diisi<br>2. Periksa status awal tiap siswa<br>3. Coba simpan saat masih ada yang kosong<br>4. Pilih status tiap siswa<br>5. Simpan ceklis | Siswa tanpa catatan awalnya kosong, bukan Hadir. Izin/sakit yang disetujui terisi sesuai pengajuan, yang ditolak terisi Alpha. Saat masih ada yang kosong, muncul jumlah siswa yang belum terisi dan tidak ada yang tersimpan. Setelah lengkap, absensi tercatat untuk jadwal dan kelas terpilih. | ☐ |
| T05-13 | E05-F01 | Absen Sekarang | Guru | Dua jadwal hari ini, baru satu yang kehadirannya dikonfirmasi | 1. Buka Jadwal Mengajar di laptop dan HP<br>2. Bandingkan kedua jadwal<br>3. Pilih Absen Sekarang | Tombol hanya tampil pada jadwal yang sudah dikonfirmasi dan membuka ceklis jadwal itu. ⚠ Tombol untuk wali kelas menunggu backend. Jadwal yang digantikan belum tampil di Jadwal Mengajar guru pengganti. | ☐ |
| T05-02 | E05-F05 | Rekap dan ekspor | Wali Kelas | Absensi kelas sudah terisi | 1. Buka Rekap Absensi<br>2. Pilih minggu kegiatan<br>3. Unduh rekap | Periode dan kelas pada berkas sesuai pilihan. | ☐ |
| T05-03 | E05-F06 | Ajukan izin/sakit | Siswa | Bukti izin tersedia | 1. Buka Izin atau Sakit<br>2. Isi pengajuan<br>3. Lampirkan bukti<br>4. Kirim pengajuan | Status Pengajuan memuat pengajuan pribadi. | ☐ |
| T05-17 | E05-F06 | Izin saat tidak ada jadwal | Siswa | Sebelum 09.00 pada hari libur tanpa kegiatan sekolah | 1. Buka Izin atau Sakit | Pesan "Tidak ada jadwal aktif hari ini" langsung tampil tanpa form. | ☐ |
| T05-16 | E05-F06 | Kotak unggah bukti | Siswa | Satu gambar valid dan satu berkas .txt | 1. Seret gambar ke kotak di laptop<br>2. Hapus, lalu seret berkas .txt<br>3. Di HP coba Kamera dan Galeri | Gambar diterima dan namanya tampil. Berkas .txt ditolak dengan pesan. | ☐ |
| T05-04 | E05-F07 | Setujui/tolak | Wali Kelas | Dua pengajuan dari kelasnya | 1. Setujui pengajuan pertama<br>2. Tolak pengajuan kedua | Masing-masing status sesuai keputusan. | ☐ |
| T05-05 | E05-F08 | Surat pulang tatib/dispensasi | Siswa Inti | Surat dispensasi tersedia | 1. Buka Unggah Surat<br>2. Pilih berkas<br>3. Kirim surat<br>4. Buka riwayat | Surat muncul pada riwayat pengunggah. | ☐ |
| T05-11 | E05-F10 | Alpha harian dan peringatan | Waka Kesiswaan | Siswa dari dua kelas pada ambang 3, 5, dan 9 hari | 1. Buka Peringatan Alpha<br>2. Pilih ambang 3, 5, lalu 9 hari<br>3. Pilih satu kelas | Jumlah siswa per ambang sesuai data dan daftar mengikuti ambang serta kelas pilihan. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T05-06 | E05-F02 | Ceklis pengganti | Wali Kelas | Guru tidak hadir tanpa pengganti pada H−7 dan H−8 | 1. Buka ceklis H−7<br>2. Coba isi ceklis H−8 | H−7 berada dalam batas pengisian dan H−8 di luar batas. | ☐ |
| T05-07 | E05-F10 | Alpha harian dan peringatan | Wali Kelas | Data Alpha pada ambang 3, 5, 9 hari | 1. Buka Peringatan Alpha dan periksa tiap ambang<br>2. Buka Pusat Notifikasi | Terdapat satu peringatan per ambang yang dicapai per siswa per tahun ajaran. Hari kegiatan dikecualikan. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T05-08 | E05-F03 | Ubah absensi | Guru | Ceklis sendiri dari kemarin | 1. Buka ceklis kemarin<br>2. Coba ubah status siswa | Perubahan di luar hari mengajar dibatasi. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T05-09 | E05-F04 | Lihat dan filter | Siswa | Dua siswa memiliki catatan berbeda | 1. Buka Riwayat Absensi | Hanya catatan pribadi yang tampil. | ☐ |
| T05-14 | E05-F04 | Kalender riwayat | Siswa | Catatan absensi pada dua bulan | 1. Buka Riwayat Absensi<br>2. Pilih satu tanggal berwarna<br>3. Pindah ke bulan sebelumnya | Warna tanggal sesuai status, dan ringkasan per jam sesuai tanggal yang dipilih. | ☐ |
| T05-15 | E05-F04 | Tab absensi guru dan wali | Guru + Wali | Mengajar kelas lain dan menjadi wali kelas | 1. Buka Absensi Kelas<br>2. Bandingkan tab Kelas yang Diajar dan Kelas Perwalian | Tiap tab memuat kelas yang sesuai. Kelas perwalian yang juga diajar hanya ada di tab Kelas Perwalian. | ☐ |
| T05-10 | E05-F09 | Ringkasan izin/sakit sekelas | Siswa | Teman sekelas mengajukan izin hari ini | 1. Buka ringkasan kelas | Status ringkas terlihat tanpa alasan dan bukti pribadi. | ☐ |
| T05-12 | E05-F10 | Alpha harian dan peringatan | Wali Kelas | Peringatan di dua kelas, satu akun Wali Kelas, dan satu akun Guru | 1. Buka Peringatan Alpha sebagai Wali<br>2. Buka URL yang sama sebagai Guru | Wali hanya melihat siswa kelasnya. Akses Guru dibatasi. | ☐ |

### E06 · Kehadiran guru

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T06-01 | E06-F01 | Buat QR dan kode cadangan | Siswa Inti | Slot pelajaran kelasnya aktif | 1. Buka Generate QR di ponsel<br>2. Buat kode | QR dan kode cadangan tersedia untuk jadwal terkait. | ☐ |
| T06-02 | E06-F03 | Catat tidak hadir otomatis | Admin | Slot selesai tanpa konfirmasi guru dan hasil otomatis tersedia | 1. Buka Kehadiran Guru<br>2. Pilih jadwal tersebut | Status tidak hadir muncul tanpa pengisian manual. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T06-03 | E06-F04 | Filter, anotasi, input manual dan koreksi | Waka Kurikulum | Dua guru dengan catatan berbeda | 1. Pilih guru pertama pada filter Kehadiran Guru<br>2. Buka hasil | Hasil filter hanya memuat guru yang dipilih. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T06-04 | E06-F02 | Konfirmasi kehadiran | Guru | Kamera tidak tersedia dan kode cadangan valid | 1. Buka Kode Cadangan<br>2. Masukkan kode<br>3. Konfirmasi | Kehadiran tercatat melalui jalur cadangan. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T06-05 | E06-F05 | Rekap dan ekspor | Guru | Dua guru memiliki riwayat | 1. Buka Riwayat<br>2. Unduh Rekap | Berkas hanya memuat kehadiran guru pemilik sesi. | ☐ |

### E07 · Jurnal mengajar

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T07-01 | E07-F01 | Isi/ubah jurnal | Guru pengganti aktif | Jadwal pengganti hari ini | 1. Buka Jurnal Mengajar<br>2. Pilih jadwal<br>3. Isi jurnal<br>4. Simpan jurnal | Isi jurnal tercatat untuk pelajaran yang digantikan. | ☐ |
| T07-02 | E07-F04 | Isi manual dan koreksi | Admin | Satu jurnal kosong | 1. Buka Kelola Jurnal<br>2. Isi jurnal kosong<br>3. Simpan jurnal<br>4. Koreksi isi tadi<br>5. Simpan koreksi | Detail menampilkan hasil koreksi. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T07-03 | E07-F03 | Rekap seluruh guru | Waka Kurikulum | Jurnal dari dua periode | 1. Pilih periode di Rekap Jurnal<br>2. Ekspor hasil | Berkas memuat jurnal pada periode pilihan. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T07-04 | E07-F05 | Pengingat jurnal kosong | Guru | Pelajaran selesai dan jurnal masih kosong saat pengingat terbit | 1. Buka Pusat Notifikasi | Guru penanggung jawab menerima pengingat untuk pelajaran terkait. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T07-05 | E07-F02 | Riwayat dan unduh | Guru asal | Jurnal diisi guru pengganti | 1. Buka detail jurnal<br>2. Coba ubah jurnal<br>3. Unduh PDF | Guru asal hanya dapat membaca. PDF sesuai entri. | ☐ |

### E08 · Absensi kegiatan sekolah

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T08-01 | E08-F03 | Sinkron izin/sakit | Wali Kelas | Izin peserta kegiatan telah disetujui | 1. Buka status peserta kegiatan<br>2. Bandingkan dengan keputusan izin | Status peserta sesuai keputusan. | ☐ |
| T08-02 | E08-F05 | Rekap dan ekspor | Wali Kelas | Dua kelas mengikuti kegiatan | 1. Buka tab Rekap Absensi di Kegiatan Sekolah<br>2. Unduh Excel<br>3. Buka Rekap Kelas dan pilih kategori kegiatan | Rekap dan berkas hanya memuat kelas perwalian. Catatan sesuai pada kedua layar. | ☐ |
| T08-06 | E08-F05 | Rekap dan ekspor | Admin | Absensi kegiatan dua kelas dengan status dan sumber berbeda | 1. Buka tab Rekap Absensi di Kegiatan Sekolah<br>2. Filter kelas dan status<br>3. Unduh Excel<br>4. Pilih periode tanpa catatan | Isi berkas sama dengan hasil filter, satu baris per peserta. Tombol unduh nonaktif saat tidak ada catatan. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T08-03 | E08-F01 | Kegiatan kelas dan peserta | Wali Kelas | Kegiatan kelas dengan jumlah peserta selain 30 | 1. Buka Dashboard kelas<br>2. Bandingkan progres dengan daftar peserta | Penyebut sesuai jumlah peserta. ⚠ Demo memakai angka tetap 30. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T08-04 | E08-F02 | Isi/ubah ceklis kegiatan | Wali Kelas | Kegiatan sama terbuka di dua sesi | 1. Buka ceklis kegiatan di kedua sesi<br>2. Simpan perubahan sesi pertama<br>3. Kirim perubahan dari sesi lama | Konflik tidak menimpa hasil pertama secara diam-diam. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T08-05 | E08-F04 | Filter, koreksi, dan isi baris kosong | Waka Kesiswaan | Riwayat kegiatan tersedia | 1. Buka Absensi Kegiatan<br>2. Coba koreksi satu peserta | Hanya lihat dan filter. | ☐ |

### E09 · Manajemen wali dan anggota kelas

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T09-01 | E09-F01 | Penugasan wali | Admin | Akun staf dan kelas aktif | 1. Buka Manajemen Wali Kelas<br>2. Tetapkan staf untuk kelas A | Nama wali tampil pada kelas A. | ☐ |
| T09-02 | E09-F05 | Lihat anggota | Siswa | Ada teman di kelas yang sama | 1. Buka Kelas Saya<br>2. Cari nama teman | Anggota sesuai kelas dan hasil pencarian sesuai nama. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T09-03 | E09-F04 | Kelola Siswa Inti | Wali Kelas | Kelas memiliki ketua dan calon pengganti | 1. Ganti pemegang posisi Ketua<br>2. Buka daftar pengurus | Tepat satu pemegang posisi Ketua. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T09-04 | E09-F03 | Undang siswa | Wali Kelas | Siswa sudah bergabung di kelas lain | 1. Cari siswa tersebut di daftar undangan | Siswa yang sudah memiliki kelas tidak dapat diundang melalui jalur ini. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T09-05 | E09-F02 | Pantau kelas | Waka Kesiswaan | Penugasan wali tersedia | 1. Buka Manajemen Wali Kelas<br>2. Coba ganti wali | Daftar bisa dipantau dan aksi ubah dibatasi. | ☐ |

### E10 · Migrasi semester dan tahun ajaran

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T10-01 | E10-F02 | Nonaktifkan akun tanpa kelas | Admin | Siswa tanpa kelas 30 hari berturut-turut | 1. Buka Manajemen Akun<br>2. Cari siswa | Status akun menjadi nonaktif. | ☐ |
| T10-02 | E10-F03 | Arsipkan akun lulusan | Admin | Lulusan sudah nonaktif 30 hari | 1. Telusuri akun lulusan melalui Manajemen Akun | Akun lulusan telah diarsipkan. Catat jika hasil arsip tidak dapat diamati dari FE. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T10-03 | E10-F01 | Next Semester / Naik Kelas | Waka Kurikulum | Migrasi terakhir kurang dari 30 hari | 1. Buka pratinjau migrasi<br>2. Coba lanjutkan tanpa konfirmasi ekstra | Eksekusi memerlukan konfirmasi tambahan. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T10-04 | E10-F05 | Koreksi pascamigrasi | Admin | Hasil migrasi siswa tidak sesuai kasus tidak naik kelas | 1. Buka Data Master Siswa<br>2. Koreksi kelas siswa<br>3. Simpan koreksi<br>4. Buka ulang detail | Penempatan sesuai keputusan kasus khusus. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T10-05 | E10-F04 | Riwayat migrasi | Admin | Riwayat migrasi tersedia | 1. Buka Riwayat Migrasi<br>2. Coba buka layar eksekusi migrasi | Riwayat dapat dibaca dan eksekusi khusus Waka Kurikulum. | ☐ |

### E11 · Rekap terpadu dan ekspor

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T11-01 | E11-F03 | Rekap milik saya | Guru | Catatan dari dua guru | 1. Buka Rekap<br>2. Pilih periode<br>3. Unduh hasil | Berkas hanya mencakup lingkup mengajar peminta. | ☐ |
| T11-05 | E11-F02 | Ekspor dan riwayat | Admin | Data besar sehingga ekspor diproses di latar belakang | 1. Ajukan ekspor di Rekap Terpadu<br>2. Biarkan Riwayat Export terbuka | Status berubah menjadi Siap diunduh tanpa memuat ulang halaman dan berkas dapat diunduh. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T11-02 | E11-F04 | Rekap kelas saya | Wali Kelas | Catatan kegiatan dan pelajaran pada dua periode | 1. Pilih periode di Rekap Kelas<br>2. Ekspor hasil | Kedua jenis absensi sesuai periode dan kelas yang dipilih. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T11-03 | E11-F02 | Ekspor dan riwayat | Peminta ekspor | Terdapat pekerjaan ekspor gagal milik akun | 1. Buka Riwayat Ekspor<br>2. Pilih pekerjaan gagal | Hasil gagal dapat dibedakan dari berkas siap unduh. | ☐ |
| T11-06 | E11-F02 | Tautan unduhan kedaluwarsa | Admin | Notifikasi hasil ekspor yang tautannya sudah kedaluwarsa | 1. Klik notifikasi tersebut di Pusat Notifikasi<br>2. Pilih Tutup pada banner | Halaman rekap terbuka dengan banner "Link unduh sudah kedaluwarsa, silakan export ulang". Berkas tidak terunduh dan banner hilang setelah ditutup. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T11-04 | E11-F01 | Rekap lintas sekolah | Waka Kesiswaan | Data empat domain tersedia | 1. Buka Rekap Terpadu<br>2. Periksa pilihan domain | Hanya absensi siswa dan kegiatan sekolah tersedia. | ☐ |

### E12 · Notifikasi

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T12-01 | E12-F02 | Pengingat jurnal | Guru pengganti aktif | Jurnal tanggung jawabnya belum diisi dan pengingat tersedia | 1. Buka Pusat Notifikasi | Pengingat terkait jadwal yang digantikan. | ☐ |
| T12-02 | E12-F04 | Kegiatan dan pembatalan | Siswa | Kegiatan kelas dikonversi lalu dibatalkan | 1. Buka Pusat Notifikasi | Pesan kegiatan dan pembatalan sesuai kelas terdampak. | ☐ |
| T12-03 | E12-F05 | Keanggotaan dan jabatan | Siswa Inti | Keanggotaan dan jabatan baru ditetapkan | 1. Buka Pusat Notifikasi | Pesan undangan kelas dan penetapan jabatan sesuai penerima. | ☐ |
| T12-04 | E12-F07 | Hasil izin/sakit | Siswa | Dua pengajuan diputuskan berbeda | 1. Buka notifikasi izin pertama<br>2. Buka notifikasi izin kedua | Keputusan yang ditampilkan sesuai masing-masing pengajuan. | ☐ |
| T12-08 | E12-F01 | Buka data dari notifikasi | Guru, Siswa | Notifikasi jurnal, kegiatan, dan izin tersedia | 1. Klik tiap notifikasi<br>2. Klik notifikasi yang datanya sudah dihapus | Data yang dimaksud langsung terbuka. Jika datanya sudah tidak ada, daftarnya terbuka dengan pesan. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T12-05 | E12-F03 | Peringatan Alpha | Wali Kelas | Ambang Alpha yang sama dicapai kembali pada tahun ajaran yang sama | 1. Buka Pusat Notifikasi<br>2. Hitung peringatan untuk ambang tersebut | Hanya satu peringatan untuk siswa dan ambang tersebut. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T12-06 | E12-F06 | Hasil ekspor | Guru | Pekerjaan ekspor pribadi gagal | 1. Buka notifikasi hasil ekspor | Pesan menyatakan ekspor gagal. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T12-07 | E12-F01 | Pusat Notifikasi | Siswa | Dua akun memiliki pesan pribadi | 1. Buka Pusat Notifikasi<br>2. Tandai satu pesan dibaca<br>3. Muat ulang daftar | Status baca tersimpan untuk pesan pemilik sesi. | ☐ |

### E13 · Log aktivitas

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T13-01 | E13-F01 | Catat aktivitas | Admin | Admin baru mengubah akun uji dan mencatat waktunya | 1. Buka Log Aktivitas<br>2. Cari tindakan tersebut | Log nyata memuat aktivitas tanpa input log manual. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T13-02 | E13-F02 | Lihat dan filter | Admin | Riwayat nyata dari beberapa pelaku | 1. Pilih pelaku pada filter log<br>2. Pilih rentang tanggal | Hasil sesuai kedua filter. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T13-03 | E13-F02 | Lihat dan filter | Admin | Menu Log Aktivitas tersedia | 1. Pilih Log Aktivitas | Daftar seharusnya terbuka. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T13-04 | E13-F02 | Lihat dan filter | Guru | URL Log Aktivitas diketahui | 1. Buka URL Log Aktivitas | Riwayat khusus Admin tidak terlihat. | ☐ |

### E14 · Dashboard

#### Alur normal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T14-01 | E14-F01 | Dashboard siswa | Siswa | Ada jadwal dan riwayat pribadi | 1. Buka Dashboard | Jadwal, kegiatan, dan ringkasan pribadi sesuai siswa. | ☐ |
| T14-08 | E14-F01 | Batas baris jadwal | Siswa | Lebih dari empat jadwal hari ini | 1. Buka Dashboard<br>2. Pilih Lihat Jadwal Lengkap | Dashboard memuat empat baris pertama. Halaman jadwal memuat semuanya. | ☐ |
| T14-02 | E14-F02 | Dashboard pengurus | Siswa Inti | Role pengurus aktif | 1. Buka Dashboard<br>2. Pilih Unggah Surat | Pintasan pengurus membuka layar unggah. | ☐ |
| T14-03 | E14-F04 | Dashboard guru | Guru | Jadwal mengajar aktif | 1. Buka Dashboard<br>2. Pilih pintasan jadwal | Jadwal sesuai penugasan guru. | ☐ |
| T14-07 | E14-F04 | Status jam di dashboard guru | Guru | Ada jadwal hari ini yang belum mulai | 1. Buka Dashboard sebelum jam pelajaran | Jadwal itu tertulis Belum Mulai, bukan Belum Konfirmasi. | ☐ |

#### Validasi input

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T14-04 | E14-F03 | Dashboard wali | Wali Kelas | Jumlah peserta kelas berbeda dari 30 | 1. Buka Dashboard kelas<br>2. Bandingkan progres dengan peserta kegiatan | Jumlah terisi dan penyebut sesuai peserta. ⚠ Catat jenis sesi demo atau biasa. | ☐ |

#### Alur gagal

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T14-05 | E14-F06 | Dashboard gabungan | Guru + Waka Kurikulum | Akun gabungan pada ponsel dan desktop | 1. Buka Dashboard di desktop<br>2. Buka Dashboard di ponsel<br>3. Coba buka pintasan staf di ponsel | Desktop menampilkan kedua bagian. Bagian staf khusus desktop. ⚠ Catat perilaku pintasan aktual. | ☐ |

#### Uji hak akses

| ID Test | ID Fitur | Fitur | Role | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|
| T14-06 | E14-F05 | Dashboard staf | Waka Kesiswaan | Sesi desktop | 1. Buka Dashboard staf | Hanya dua kartu, Alpha dan kegiatan. Admin dan Waka Kurikulum mendapat tiga. | ☐ |

## C. Uji lintas fitur dan lintas role

Gunakan identitas, tanggal, dan kelas yang sama dari awal sampai akhir tiap skenario. Cocokkan hasil dari sesi penerima.

| ID Test | Alur dan prasyarat | Langkah manual | Hasil yang diharapkan | Status |
|---|---|---|---|---|
| C01 | Registrasi → kelas → pengurus (E01-F01, E09-F03, E09-F04, E12-F05, E14-F02). Wali sudah ditugaskan. | 1. Calon siswa mendaftar.<br>2. Wali mengundang siswa dari Kelas Saya.<br>3. Wali menetapkan siswa sebagai pengurus.<br>4. Siswa membuka Pusat Notifikasi.<br>5. Siswa membuka Dashboard. | Keanggotaan dan jabatan sesuai kelas. Pesan serta pintasan pengurus terlihat pada akun siswa. | ☐ |
| C02 | Jadwal → kehadiran → ceklis → rekap (E04-F02, E06-F01, E06-F02, E05-F01, E11-F04). Master dan pola hari ini tersedia. | 1. Admin mengimpor pola.<br>2. Siswa Inti membuat QR untuk pelajaran.<br>3. Guru memindai QR.<br>4. Guru menyimpan ceklis siswa.<br>5. Wali mengunduh Rekap Kelas. | Guru dan siswa tercatat pada slot yang sama. Jumlah dalam rekap sesuai ceklis kelas. | ☐ |
| C03 | Penggantian guru → jurnal → rekap (E04-F04, E07-F01, E07-F02, E07-F03). Ada guru pengganti aktif. | 1. Waka Kurikulum mengganti guru pada satu jadwal hari ini.<br>2. Guru pengganti menyimpan jurnal.<br>3. Guru asal membuka jurnal tersebut.<br>4. Admin membuka Rekap Jurnal. | Isian pengganti tercantum pada rekap. Guru asal dapat membaca jurnal pengganti. | ☐ |
| C04 | Izin → keputusan → kegiatan (E05-F06, E05-F07, E12-F07, E08-F03). Ada agenda dan peserta. | 1. Siswa mengajukan izin.<br>2. Wali menyetujui izin.<br>3. Siswa membuka notifikasi keputusan.<br>4. Wali membuka status peserta pada kegiatan terkait. | Keputusan sesuai pengajuan. ⚠ Jika status peserta belum tersedia, catat langkah 4 sebagai penghalang. | ☐ |
| C05 | Rekap → ekspor → pesan (E11-F01, E11-F02, E12-F06). Dua akun staf dan data dua kelas tersedia. | 1. Admin mengajukan ekspor sekolah.<br>2. Admin membuka notifikasi hasil.<br>3. Admin mengunduh berkas yang selesai.<br>4. Waka Kesiswaan membuka Pusat Notifikasi miliknya. | Berkas sesuai periode dan domain pilihan. Pesan pribadi peminta tidak muncul pada akun Waka. | ☐ |
| C06 | Migrasi → penugasan baru → riwayat (E10-F01, E10-F04, E09-F01). Gunakan periode uji semester 2. | 1. Waka Kurikulum membuka pratinjau Naik Kelas.<br>2. Waka mengonfirmasi migrasi.<br>3. Admin membuka Riwayat Migrasi.<br>4. Admin menetapkan wali untuk kelas periode baru.<br>5. Wali membuka Kelas Saya. | Tahun baru dan riwayat tersedia. Penugasan periode lama dilepas dan kelas baru sesuai penetapan Admin. | ☐ |
| C07 | Ceklis pengganti → Alpha → notifikasi (E06-F03, E05-F02, E05-F10, E12-F03). Guru absen tanpa pengganti dan satu siswa memiliki dua hari Alpha. | 1. Admin memeriksa status guru.<br>2. Wali mengisi ceklis pengganti dengan Alpha untuk siswa tersebut.<br>3. Wali membuka Peringatan Alpha.<br>4. Wali membuka Pusat Notifikasi. | Jika hari itu memenuhi kondisi hari Alpha ketiga, muncul satu peringatan untuk siswa dan tahun ajaran terkait. | ☐ |

## D. Data uji dan urutan penyiapan

| Urutan | Data yang disiapkan | Dipakai untuk |
|---|---|---|
| 1 | Admin aktif, dua sesi desktop terpisah, ponsel, akses email/OTP akun uji. Catat jenis build dan sesi demo atau biasa. | Login, OTP, logout per perangkat, perubahan bersamaan dan pembandingan dashboard. |
| 2 | Akun kedua Waka, dua Guru Mapel, Wali, siswa biasa dan calon pengurus. Siapkan akun gabungan Guru + Wali serta Guru + Waka. Gunakan akun terpisah untuk lockout dan penghapusan. | Pembatasan role, pengganti guru, uji multi-role. |
| 3 | Siswa dengan email dan NISN unik 10 digit, satu NISN duplikat, dua akun guru dengan NIP unik, satu percobaan NIP duplikat. | Registrasi, profil guru dan validasi master. |
| 4 | Tahun ajaran semester 1 dan periode uji semester 2, tanggal valid dan terbalik, dua kelas, sedikitnya satu mapel dan guru pengampu. | Master dan pembanding cakupan lintas kelas. |
| 5 | Penugasan wali, anggota kedua kelas, siswa aktif tanpa kelas, pengurus aktif dan calon pengganti. Catat jumlah peserta aktual, termasuk kelas berisi selain 30 siswa. | Undangan, jabatan, progres dan privasi. |
| 6 | Templat Excel valid dan salinan dengan referensi kelas salah, satu tanggal libur, jadwal hari ini, kemarin, H−7 dan H−8. Sisihkan slot pengganti, guru absen tanpa pengganti, serta slot yang aman dihapus. | Impor, batas waktu ceklis, perubahan pola dan jadwal insidental. |
| 7 | Agenda kelas, bukti izin/sakit, surat dispensasi, dua pengajuan dengan keputusan berbeda, ceklis, jurnal kosong dan jurnal terisi. | Operasi harian, pemberitahuan dan perbandingan dengan rekap. |
| 8 | Catatan Alpha pada ambang 3/5/9 hari, dua periode dengan jumlah diketahui, pekerjaan ekspor selesai dan gagal milik akun berbeda. | Rekap, kepemilikan ekspor dan pencegahan peringatan ganda. |
| 9 | Riwayat migrasi kurang dari 30 hari, siswa tanpa kelas 30 hari, lulusan nonaktif 30 hari, siswa dengan kasus tidak naik kelas. Catat status dan penugasan sebelum transisi. | Batas waktu dan dampak migrasi. Jika usia data belum terpenuhi, tunda kasus terkait. |

## E. Area Rawan Bug

| Temuan dari dokumen fitur | Pemeriksaan manual terkait |
|---|---|
| Sesi demo dan biasa memakai jalur berbeda pada login, perubahan akun, master, dan dashboard. | Ulangi C01 pada sesi biasa. Pada E14 bandingkan isi untuk role yang sama dan catat jenis sesi. |
| Ganti password memerlukan sesi di kedua build. | Tanpa sesi, buka URL Ganti Password di masing-masing build. Pada build produksi yang dijalankan di lokal, halaman harus memerlukan login. |
| Ponsel dengan role staf dan personal dapat melewati pemberitahuan khusus desktop. | Pada E14-F06 periksa pintasan dan URL langsung dengan akun Guru + Waka. |
| Dialog akun melindungi akun sendiri, Admin aktif terakhir, dan status lama. | Pada E02-F04/E02-F06 coba nonaktifkan Admin aktif terakhir. Pada E02-F05 coba cabut role Guru yang masih mempunyai jadwal aktif. |
| Penjaga daftar dan formulir master berbeda. | Sebagai Waka Kurikulum buka langsung URL ubah Tahun Ajaran. Sebagai Guru buka detail Kelas Diajar dan periksa batas data siswa. |
| Impor dan hapus jadwal khusus Admin. | Pada E04-F01/E04-F02 catat terpisah apakah layar terbuka, berkas terunduh, dan impor berhasil. |
| Hapus pola ikut menghapus jadwal mendatang yang belum terpakai. | Jalankan T04-10 pada pola uji. Bandingkan Daftar Jadwal sebelum dan sesudah penghapusan. |
| ⚠ Menurut kode backend, daftar peringatan Alpha untuk Wali Kelas tanpa kelas tidak dibatasi per kelas. | Dengan akun wali tanpa kelas, buka Peringatan Alpha. Layar harus menyatakan belum ada penugasan. Periksa juga jawaban API `GET /attendances/alpha-warnings`, yang seharusnya kosong. |
| Ceklis dan koreksi memakai API peserta. Dashboard demo memakai penyebut tetap 30. | Jalankan E08 pada kelas dengan jumlah peserta diketahui. Bandingkan angka demo dan sesi biasa. Periksa status simpan dari sesi kedua. |
| Log Aktivitas memakai API untuk sesi biasa. | Pada E13 cocokkan satu tindakan nyata berdasarkan pelaku dan waktu. Data contoh tidak membuktikan tindakan itu tercatat. |

## Pertanyaan Terbuka

Tidak ada. Pertanyaan E08-F05 terjawab: tab Rekap Absensi pada Kegiatan Sekolah mengunduh laporan Excel per peserta.

## Regresi hak akses tambahan

| ID Test | ID Fitur | Skenario | Hasil yang diharapkan | Status |
|---|---|---|---|---|
| R01 | E03-F03 | Guru membuka detail kelas diajar dan kelas lain | Hanya detail kelas diajar tampil. | ☐ |
| R02 | E04-F05 | Bandingkan Daftar Jadwal Admin dan Waka Kurikulum | Hanya Admin mendapat hapus satu dan massal. | ☐ |
| R03 | E05-F03/F08 | Balik urutan role Waka Kesiswaan + Waka Kurikulum dan Siswa + Siswa Inti | Koreksi sekolah dan unggah surat tetap tersedia untuk akun yang berhak. | ☐ |
| R04 | E11-F02 | Guru + Waka membuka rekap dan riwayat ekspor di ponsel | Rekap pribadi tersedia. Unduhan khusus web dibatasi. | ☐ |
| R05 | E08-F04 | Staf pengelola mengisi baris kosong dan mengoreksi baris terisi dengan alasan | Buka kembali kegiatan dan periksa status tersimpan. | ☐ |
