# Kekurangan endpoint dan data di backend

Diperbarui 27 Des 2026. Dicek dari kode `e-absensi-backend` branch `main` (`026088a`), bukan perkiraan dari tampilan. Branch `dev` (`4e19b94`) juga belum memuat kolom dan endpoint revisi PRD. Butir bertanda "dari kode, belum dicoba" belum dijalankan.

Tim backend cukup mengerjakan **bagian A**, dari atas ke bawah.

| Prioritas | Jumlah | Artinya | Nomor |
|---|---|---|---|
| Kritis | 1 | Data bisa salah tersimpan, atau data orang lain bisa terlihat. | 68 |
| Tinggi | 10 | Aturan atau fungsi utama tidak jalan, atau angka dan keterangan yang tampil bisa salah. | 14, 27, 29, 45, 58, 61, 63, 64, 66, 67 |
| Sedang | 26 | Fungsinya jalan, tetapi ada bagian yang kurang atau harus memutar. | 1, 7, 9, 10, 13, 23, 24, 25, 30, 32, 33, 34, 35, 38, 47, 48, 49, 50, 51, 52, 56, 59, 60, 62, 65, 69 |
| Rendah | 14 | Teks, tampilan, pelengkap, atau penyesuaian kecil. | 2, 3, 4, 5, 6, 11, 12, 20, 31, 53, 54, 55, 57, 70 |
| **Total** | **51** | | |

Prioritas ini penilaian awal, boleh diubah bersama tim. Nomor tidak berurutan karena sengaja dipertahankan: nomor yang sama dipakai di spreadsheet testing.

**Istilah:**

- **Epic**: nomor epic di PRD.
- **`VITE_PRD_REVISI=true`**: saklar di frontend. Layar dan pengirimannya sudah dibuat, tetapi disembunyikan sampai backend siap. Sudah dicoba dengan API palsu, belum dengan backend sungguhan.

## Perlu disepakati dulu

| Nomor | Prioritas | Yang perlu diputuskan |
|---|---|---|
| 29 | Tinggi | Jam pelajaran yang belum berlangsung ikut dibagi atau tidak. Usulan: tidak |
| 63 | Tinggi | Nama kolom `dispensation_status` di form ceklis, `requester_name` di daftar, dan format `student_ids[]` di multipart. **Aturan penting F5.11:** satu pengajuan per siswa; ditolak kalau kegiatan sudah mulai (`422 DISPENSATION_DEADLINE_PASSED`) atau jamnya beririsan dengan dispensasi lain (`409 DISPENSATION_ALREADY_ACTIVE`); saat disetujui hanya mengisi yang kosong atau Alpha, tidak menimpa Hadir, Izin, atau Sakit; saat ditolak tidak mengisi Alpha; tanggal yang belum tiba baru diisi pada awal hari itu; kegiatan sekolah (Epic 8) ikut diisi. Catat tiga log `DISPENSATION_SUBMITTED`, `DISPENSATION_APPROVED`, `DISPENSATION_REJECTED`. Notifikasi dikirim ke siswa dan Siswa Inti pengaju. Setelah jadi, `POST /permission-letters` hanya menerima `pulang_tatib` |
| 67 | Tinggi | Nama kolom alasan saat mencatat absensi lewat 7 hari. Frontend memakai `correction_reason` |
| 52 | Sedang | Nama kolom alasan saat Semester 2 dikembalikan ke Semester 1. Frontend memakai `correction_reason` |
| 55 | Rendah | Detail export tetap bisa dibuka setelah kedaluwarsa, atau hanya unduhannya yang ditolak |

## A. Yang perlu dikerjakan

### Kritis (1)

| No | Prioritas | Jenis masalah | Epic | Yang dibutuhkan | Endpoint terkait | Kondisi sekarang | Usulan |
|---|---|---|---|---|---|---|---|
| 68 | Kritis | Data salah | 05, 08 | Persetujuan izin/sakit tidak menimpa status Hadir (PRD revisi F5.7 dan F8.3) | `PATCH /leave-requests/{id}/approve` | Saat disetujui, Hadir ikut diganti Izin/Sakit; Hadir hanya dilindungi saat ditolak. Ada di `UpsertStudentAttendanceFromLeave` dan `UpsertAutoFromLeave` (dari kode, belum dicoba) | Di kedua fungsi, ganti syaratnya menjadi: hanya timpa kalau status sekarang bukan `hadir` |

### Tinggi (10)

| No | Prioritas | Jenis masalah | Epic | Yang dibutuhkan | Endpoint terkait | Kondisi sekarang | Usulan |
|---|---|---|---|---|---|---|---|
| 14 | Tinggi | Data salah | 08 | Tanggal mulai dan selesai semester aktif, untuk pilihan "Semester ini" pada Unduh Rekap wali kelas | `GET /academic-years` | **Sebagian (27 Des 2026).** `GET /academic-years/active` sudah bisa dibaca semua peran, tetapi isinya rentang satu tahun ajaran, bukan semester: pindah semester tidak mengubah `start_date`, dan `end_date` boleh kosong. Jadi belum bisa dipakai untuk "Semester ini". Sebelumnya: datanya ada, tetapi butuh izin `academic_year.view` yang tidak dimiliki wali kelas (`403`); `end_date` juga boleh kosong. Frontend sementara memakai Januari–Juni dan Juli–Desember | Selesai sekaligus kalau nomor 66 dikerjakan, asalkan `end_date` juga wajib diisi untuk tahun ajaran aktif |
| 27 | Tinggi | Data salah | 11 | Rekap siswa pada tahun ajaran lama | `GET /attendances/recap` | **Sebagian (27 Des 2026).** Siswa kini ikut tampil, tetapi jam pelajarannya masih digabung lewat kelas yang sekarang (`RecapByStudents`), jadi angkanya tetap kosong. Sebelumnya: siswa dicari dari kelasnya yang sekarang, jadi rekap kelas lama bisa kosong setelah siswa naik kelas (dari kode). Kasus uji T11-08 sempat lulus, jadi perlu dites ulang dengan siswa yang benar-benar sudah naik kelas | Di `RecapByStudents`, hitung dari jadwal pada absensi siswa, bukan dari `students.class_id` |
| 29 | Tinggi | Data salah | 05, 11 | Persentase kehadiran dibagi semua jam pelajaran terjadwal (rumus dikunci di PRD F5.5): (Hadir + Dispensasi) / jam terjadwal x 100% | `GET /attendances/recap` dan ekspornya, `GET /reports/*` | Dispensasi sudah dihitung hadir, tetapi pembaginya hanya jam yang sudah diisi absensinya. Contoh: 10 jam terjadwal, 8 sudah diisi, 6 Hadir dan 1 Dispensasi. Sekarang 7/8 = 87,5%, seharusnya 7/10 = 70% (dari kode, belum dicoba) | Ganti pembaginya dengan jumlah jadwal pelajaran siswa itu pada rentang yang dipilih; kalau 0, kirim 0. Yang tidak tertulis di PRD: jam yang belum berlangsung ikut dibagi atau tidak. Usulan: jangan dihitung dulu, supaya persentase di tengah bulan tidak turun |
| 45 | Tinggi | Fungsi kurang | 08 | Admin dan waka kurikulum bisa mengisi peserta yang terlewat pada kegiatan lama (PRD Epic 8 baris 377) | `GET /school-activities/{id}/classes/{class_id}/participants` | Kegiatan lama yang sudah punya satu catatan hanya mengirim siswa yang tercatat, jadi siswa lain tidak bisa dipilih. PRD revisi Epic 8 sudah memutuskan: siswa aktif yang belum tercatat tampil terpisah di bagian "Belum tercatat" bila kelasnya masih aktif | Kirim juga siswa aktif yang belum tercatat, dengan penanda terpisah |
| 58 | Tinggi | Info kurang | 04, 05 | Tombol "Absen Sekarang (Guru Tidak Hadir)" untuk wali kelas | `GET /schedules`, `GET /teacher-attendance` | `GET /schedules` tidak mengirim status kehadiran guru, dan `GET /teacher-attendance` menolak wali kelas (403) | Sertakan status kehadiran guru di `GET /schedules`, atau izinkan wali kelas membaca kelasnya. Nama kolom di PRD revisi F4.3: `teacher_attendance_status` dan `can_fallback`, hanya dikirim untuk kelas perwalian |
| 61 | Tinggi | Data salah | 05, 11 | Rekap wali kelas menghitung semua mapel di kelasnya | `GET /attendances/recap` | **Baru, akibat perbaikan nomor 22.** Untuk wali kelas yang juga guru mapel, `RestrictToTeacher` ikut dipasang bersama kelas perwalian, jadi rekap kelasnya hanya menghitung pelajaran yang ia ajar, dan kosong kalau ia tidak mengajar di sana. Jam yang ia gantikan sebagai guru pengganti juga tidak dihitung (dari kode, belum dicoba) | Kelas perwalian dihitung penuh; batasan guru hanya untuk kelas lain, termasuk jam sebagai guru pengganti |
| 63 | Tinggi | Fungsi kurang | 05, 08, 12, 13 | Pengajuan dan persetujuan dispensasi (PRD revisi F5.11) | `POST /dispensations`, `GET /dispensations`, `PATCH /dispensations/{id}/approve` dan `/reject` | Tabel, endpoint, izin akses, notifikasi, dan sumber `auto_from_dispensation` belum ada (pencarian kata kunci) | Buat sesuai kontrak F5.11, termasuk beberapa siswa sekaligus, notifikasi `DISPENSATION_APPROVED` dan `DISPENSATION_REJECTED`, serta penanda "menunggu persetujuan" di form ceklis. Sementara ini frontend mengirim dispensasi lewat `POST /permission-letters` tanpa persetujuan. Frontend sudah siap di balik `VITE_PRD_REVISI=true`. Perlu disepakati karena tidak tertulis di PRD: `dispensation_status` di form ceklis, `requester_name` di daftar, dan format `student_ids[]` di multipart |
| 64 | Tinggi | Fungsi kurang | 05 | Izin/sakit per jam, dan sakit sampai 3 hari (PRD revisi F5.6) | `POST /leave-requests` | Model hanya punya satu `date`, tanpa tanggal selesai dan jam | Tambah tanggal selesai, jam mulai, dan jam selesai. Frontend sudah siap di balik `VITE_PRD_REVISI=true`; mengirim `end_date`, `start_time`, `end_time`. **Aturan penting F5.6 dan F5.7:** izin 1 hari dan boleh diajukan dari hari sebelumnya (sekarang server menolak selain hari ini); sakit mulai hari ini, maksimal 3 hari; batas 09.00 dihitung pada tanggal mulai; pengajuan lebih dari 1 hari selalu sehari penuh; tidak boleh beririsan dengan pengajuan lain yang aktif. Persetujuan dan penolakan hanya mengisi jam yang diajukan (sekarang semua jam hari itu), termasuk kegiatan sekolah. Tanggal yang belum tiba baru diisi pada awal hari itu, dan tidak diisi Alpha saat ditolak |
| 66 | Tinggi | Info kurang | 03, 04, 10, 11 | Awal Semester 2 (PRD revisi F3.5, F10.1); menyelesaikan nomor 14 | `/academic-years`, `POST /academic-year-migration/run` | `semester_2_start_date` belum ada | Tambah kolomnya, dan kirim di `GET /academic-years/active`. Frontend sudah siap di balik `VITE_PRD_REVISI=true`; mengirim `semester_2_start_date`, dan saat naik kelas `new_start_date`, `new_semester_2_start_date`, `new_end_date`. **Dampak ke jadwal (PRD revisi F4.2 dan F4.2b):** import ditolak dengan `422 ACADEMIC_YEAR_INACTIVE_OR_NO_END_DATE` kalau awal Semester 2 atau tanggal selesai kosong; jadwal harian hanya dibuat sampai akhir semester aktif. Sekarang jadwal dibuat sampai akhir tahun ajaran, dan `end_date` yang kosong dianggap satu tahun (`yearEndDate`, `effectiveFromDate`). Syarat tanggalnya: mulai < awal Semester 2 <= selesai |
| 67 | Tinggi | Fungsi kurang | 05 | Admin dan Waka Kurikulum mencatat pertama kali absensi yang sudah lewat 7 hari, dengan alasan wajib (PRD revisi F5.3) | `POST /schedules/{id}/attendances`, `PATCH /attendances/{id}` | `POST` hanya untuk guru mapel dan wali kelas; admin dan waka kurikulum hanya bisa melihat form. `PATCH` butuh absensi yang sudah ada dan tidak punya kolom alasan | Izinkan kedua peran itu mencatat pertama kali untuk jadwal yang lewat 7 hari, dan wajibkan alasan. Frontend sudah siap di balik `VITE_PRD_REVISI=true`; memakai `POST /schedules/{id}/attendances` dengan `correction_reason` (nama kolom perlu disepakati), dan tombol simpan mengikuti `can_submit` |

### Sedang (26)

| No | Prioritas | Jenis masalah | Epic | Yang dibutuhkan | Endpoint terkait | Kondisi sekarang | Usulan |
|---|---|---|---|---|---|---|---|
| 1 | Sedang | Info kurang | 05, 06 | "Jam ke-" pada jadwal, absensi, dan QR | Semua yang mengirim `ScheduleResponse` | Tidak ada kolom urutan jam, hanya `start_time` dan `end_time` | Tambah `period_start` dan `period_end` |
| 7 | Sedang | Fungsi kurang | 04 | Ubah kelas peserta kegiatan | `PATCH /school-activities/{id}` | Hanya menerima `name`, `start_time`, `end_time` | Terima `class_ids` |
| 9 | Sedang | Fungsi kurang | 07 | Filter status memisahkan "Belum Diisi" dan "Tidak Mengisi Jurnal" | `GET /journals` | Labelnya sudah dikirim (`status_label`), tetapi filternya hanya terisi atau belum (`is_filled`) | Tambah filter `status`: terisi, belum_diisi, tidak_mengisi |
| 10 | Sedang | Info kurang | 08 | Peserta yang belum diabsen ikut di tabel absensi kegiatan | `GET /activity-attendances` | Hanya mengirim baris yang sudah tercatat | Sertakan peserta tanpa catatan dengan `status` kosong |
| 13 | Sedang | Fungsi kurang | 09 | Notifikasi ke siswa yang posisinya diganti atau dicabut | `PUT` dan `DELETE /classes/{id}/siswa-inti/{position}` | Hanya siswa yang baru ditetapkan yang diberi notifikasi; jenis `SISWA_INTI_REVOKED` sudah ada tetapi tidak pernah dikirim | Kirim `SISWA_INTI_REVOKED` ke pemegang lama |
| 23 | Sedang | Fungsi kurang | 11 | Tabel Absensi Siswa ikut filter Mapel | `GET /attendances/recap` | Tidak menerima `subject_id` | Tambah filter `subject_id` |
| 24 | Sedang | Fungsi kurang | 11 | Tabel Kegiatan Sekolah ikut filter Siswa, dan jumlah hadir per kegiatan | `GET /activity-attendances`, `GET /reports/summary` | Tidak menerima `student_id`; `total_activities` tidak ikut filter siswa; tidak ada rekap per kegiatan, jadi frontend mengirim 2 permintaan per kegiatan | Endpoint rekap per kegiatan (peserta, hadir) dengan filter kelas dan siswa |
| 25 | Sedang | Fungsi kurang | 11 | Tabel Jurnal per guru dan mapel | `GET /journals` | Tidak ada rekap terkelompok, jadi frontend mengambil semua jadwal pada rentang | Endpoint rekap jurnal per guru dan mapel |
| 30 | Sedang | Hak akses | 11, 04 | Filter Mapel untuk waka kesiswaan. **Sudah diputuskan: buka aksesnya** | `GET /subjects` | Butuh izin `subject.view`, yang hanya dimiliki admin, waka kurikulum, dan guru mapel; waka kesiswaan ditolak `403` | Beri izin baca `subject.view` ke waka kesiswaan, tanpa izin tambah, ubah, atau hapus. Setelah itu frontend menampilkan lagi filternya |
| 32 | Sedang | Fungsi kurang | 12 | Klik notifikasi membuka data yang dimaksud | `link_url` di `GET /notifications` | Alamatnya (`/teaching-journals/fill`, `/attendance/class/{id}`, `/leave-requests/my`, `/schedules`, `/my-class`) tidak ada di frontend. Frontend memilih halaman dan datanya dari `type` dan `metadata`; tanggal jadwal pengingat jurnal diambil dari `created_at` | Samakan `link_url` dengan alamat frontend, atau hapus dan pakai `metadata` saja |
| 33 | Sedang | Fungsi kurang | 13 | Filter pengguna dan tanggal (tanpa batas 30 hari) | `GET /activity-logs` | Hanya menerima `page`, `limit`, `epic_source`, `event_code`. Frontend membaca semua halaman log lalu menyaring sendiri | Tambah `actor_user_id`, `is_system_actor`, `date_from`, `date_to` |
| 34 | Sedang | Info kurang | 13 | Ringkasan dan detail menyebut nama: "Menyetujui pengajuan sakit Rizky Pratama (XI RPL 1)" | `GET /activity-logs` | `target_description` sering berisi "SCHEDULE#4" atau "schedule:4", dan isi log hanya nomor (`schedule_id`, `class_id`, `student_id`). Frontend menulis kalimat dari kode kejadian tanpa nama | Isi `target_description` dan simpan nama kelas, mapel, guru, siswa saat log dicatat |
| 35 | Sedang | Privasi | 13 | Isi log tanpa data internal | `GET /activity-logs` | `REPORT_EXPORT_COMPLETED` menyimpan letak file di server (`detail`); pengajuan dan surat menyimpan `evidence_file_url`. Frontend menyembunyikannya, tetapi tetap terkirim. Kata sandi, token, dan OTP tidak ditemukan | Jangan simpan letak file dan tautan bukti di isi log |
| 38 | Sedang | Fungsi kurang | 14 | Satu kartu angka gagal, dua lainnya tetap tampil | `GET /dashboard/summary` | Ketiga angka dihitung dalam satu permintaan; satu gagal, ketiganya gagal | Kirim `null` untuk angka yang gagal, jangan gagalkan semuanya |
| 47 | Sedang | Data salah | 10 | Akun hanya dinonaktifkan atau diarsipkan kalau syaratnya masih terpenuhi (PRD Epic 10 baris 215, 278, 282) | Proses otomatis harian | Syarat diperiksa saat mengambil daftar, tidak lagi saat menyimpan. Siswa yang baru mendapat kelas di sela itu tetap dinonaktifkan. Selanya singkat, jadi jarang terjadi | Ulangi semua syarat di perintah penyimpanan |
| 48 | Sedang | Data salah | 02 | Simpan akun ditolak kalau sudah diubah orang lain (PRD Epic 2 baris 386) | `PATCH /users/{id}` | Hanya diperiksa kalau `updated_at` dikirim; tanpa itu perubahan admin lain bisa tertimpa | Wajibkan `updated_at` |
| 49 | Sedang | Aturan beda | 01 | Akun terkunci setelah 5 kali gagal dalam 15 menit (PRD Epic 1 baris 218, 236) | `POST /auth/login` | Waktu dihitung dari kegagalan terakhir, jadi 5 kegagalan berjarak 10 menit tetap mengunci akun | Hitung kegagalan dalam 15 menit terakhir |
| 50 | Sedang | Fungsi kurang | 06 | Filter dan Excel khusus konfirmasi mandiri (PRD Epic 6 baris 453-454) | `GET /teacher-attendance` dan ekspornya | Tidak ada filter `is_self_confirmed`, jadi frontend menolak ekspor saat filter itu aktif | Tambah filter di daftar dan ekspor |
| 51 | Sedang | Aturan beda | 11 | Satu rekap hanya untuk satu tahun ajaran (PRD Epic 11 baris 107) | `GET /reports/*`, `POST /reports/export` | Hanya membatasi 366 hari, jadi rentang bisa melewati dua tahun ajaran. Frontend membatasi 365 hari | Periksa kedua tanggal ada di tahun ajaran yang sama, dan samakan batas harinya |
| 52 | Sedang | Aturan beda | 03, 10 | Pindah semester hanya lewat migrasi (PRD Epic 3 baris 613) | `PATCH /academic-years/{id}` | Admin bisa mengubah semester tahun aktif sebagai koreksi, hasilnya sama dengan pindah semester tanpa migrasi | Sudah diputuskan di PRD revisi F3.5: tolak perubahan 1 ke 2, dan wajibkan alasan untuk 2 ke 1. Frontend sudah mengunci 1 ke 2. Frontend sudah siap di balik `VITE_PRD_REVISI=true`; alasan 2 ke 1 dikirim sebagai `correction_reason` (nama kolom belum ada di PRD, perlu disepakati) |
| 56 | Sedang | Info kurang | 03 | Guru melihat mapel yang diampunya (PRD Epic 3 baris 547-549), termasuk guru yang juga waka kesiswaan | `GET /subjects`, `GET /teachers` | `GET /subjects` tidak menandai mapel milik guru yang login, dan data guru ditolak untuk peran itu, jadi daftarnya kosong (dari kode, belum dicoba) | Tandai mapel milik guru yang login di `GET /subjects` |
| 59 | Sedang | Fungsi kurang | 01 | Memuat ulang halaman tidak mengeluarkan pengguna | `POST /auth/refresh` | Token lama langsung batal. Kalau halaman ditutup atau jaringan putus sebelum token baru diterima, pengguna harus login lagi. Antar tab sudah ditangani frontend | Beri masa tenggang singkat (misalnya 30 detik) untuk token lama |
| 60 | Sedang | Fungsi kurang | 05 | Tab "Kelas yang Diajar" untuk guru yang juga wali kelas | `GET /attendances` | Tidak ada saringan guru. Untuk kelas perwalian yang juga diajar, server mengirim absensi semua mapel, jadi kelas itu hanya tampil di tab Kelas Perwalian | Tambah parameter `teacher_id` di `GET /attendances` |
| 62 | Sedang | Fungsi kurang | 11 | Export yang gagal tampil sebagai "Gagal" di Riwayat Export (kasus uji T11-03) | `POST /reports/export` dan dua endpoint rekap pribadi | Hanya export besar (diproses di latar belakang) yang bisa berstatus `failed`. Export langsung yang gagal disusun hanya membalas 500 tanpa catatan, dan kalau file gagal ditulis ke disk, statusnya tertinggal `processing` (dari kode, belum dicoba) | Buat catatan sebelum menyusun file, lalu isi `failed` di setiap jalur gagal |
| 65 | Sedang | Info kurang | 05 | Jam pulang di surat pulang (PRD revisi F5.8) | `POST /permission-letters` | `leave_time` belum ada, dan data form ceklis tidak memuat surat pulang | Tambah `leave_time`, wajib diisi, dan kirim penanda surat pulang per siswa di form ceklis. Frontend sudah siap di balik `VITE_PRD_REVISI=true`; mengirim dan membaca `leave_time`, termasuk di form ceklis |
| 69 | Sedang | Data salah | 14 | Kartu "Guru Belum Konfirmasi Kehadiran" hanya menghitung jadwal yang sedang berlangsung (PRD revisi Epic 14) | `GET /dashboard/summary` | Guru sudah dihitung unik, tetapi hanya jam mulai yang dicek, jadi jadwal yang sudah selesai bisa ikut terhitung (dari kode, belum dicoba) | Tambah syarat jam selesai belum lewat |

### Rendah (14)

| No | Prioritas | Jenis masalah | Epic | Yang dibutuhkan | Endpoint terkait | Kondisi sekarang | Usulan |
|---|---|---|---|---|---|---|---|
| 2 | Rendah | Info kurang | 06 | Nama pada pesan "sudah tercatat atas nama ..." saat scan | `POST /teacher-attendance/confirm` | Galat "sudah tercatat" tidak membawa nama guru yang tercatat | Sertakan `confirmed_teacher` di detail galat |
| 3 | Rendah | Info kurang | 06 | Sebab "Tercatat Tidak Hadir" saat scan | `POST /teacher-attendance/confirm` | Galatnya sama untuk semua status yang sudah tercatat | Kode galat sendiri, atau sertakan `status` di detail galat |
| 4 | Rendah | Info kurang | 06 | Tanda "sedang ada kegiatan sekolah" di halaman QR | `GET /teacher-attendance/qr/active-schedule` | Hanya mencari jadwal pelajaran; respons tidak menyebut kegiatan | Tambah `school_activity` di respons |
| 5 | Rendah | Info kurang | 05 | "Hari ini: n dari n jam" untuk siswa | `GET /attendances` | Tidak ada jumlah jam pelajaran hari itu | Tambah total dan yang sudah tercatat hari ini |
| 6 | Rendah | Info kurang | 05 | Tanda alpha di samping nama siswa | `GET /attendances` dan form ceklis | Jumlah hari alpha hanya ada di rekap | Tambah `total_alpha_days_academic_year` per siswa |
| 11 | Rendah | Info kurang | 08 | Ringkasan "H 26 · I 2 · S 1 · A 1 · D 0" di riwayat kegiatan kelas | `GET /classes/my/school-activities` | Hanya `total_students` dan `filled_count` | Tambah jumlah per status |
| 12 | Rendah | Info kurang | 08 | "Dari Izin/Sakit Disetujui" atau "Dari Pengajuan Ditolak" di tabel absensi kegiatan | `GET /activity-attendances` | Hanya `source`; `leave_request_outcome` baru ada di `/participants` | Tambah `leave_request_outcome` |
| 20 | Rendah | Info kurang | 10 | "X TKJ 2 → XI TKJ 2 (35 siswa dipindahkan)" di Catatan Khusus | `notes.skipped_existing_classes` | Hanya daftar nama kelas tujuan. Frontend mengambil kelas asal dan jumlahnya dari pratinjau | Kirim kelas asal, kelas tujuan, dan jumlah siswa |
| 31 | Rendah | Info kurang | 12 | Judul dan isi notifikasi: "Jurnal Belum Diisi ... pada 9 Des 2026" (dan keterangan guru pengganti), jam kegiatan, "Silakan periksa jadwal terbaru", nama rekap yang diexport | `GET /notifications` | Teks dibuat di `notification_service.go`: jurnal tanpa tanggal, tanggal lain ditulis "2026-12-24", kegiatan tanpa jam, export menampilkan kode seperti "(dashboard_admin)" | Tulis pesan seperti Figma: tanggal Indonesia, jam kegiatan, nama rekap, dan tanda guru pengganti |
| 53 | Rendah | Data salah | 12, 13 | Satu notifikasi dan satu log untuk satu kejadian (PRD Epic 12 baris 343-345, Epic 13 baris 92) | Notifikasi kelas dan siswa inti, log pembuatan akun | Kuncinya memakai waktu atau nomor acak, jadi kejadian yang diproses ulang tercatat dua kali | Pakai kunci tetap dari kejadian asal |
| 54 | Rendah | Fungsi kurang | 07 | Koreksi jurnal boleh hanya materi atau deskripsi (PRD Epic 7 baris 362, 379) | `PATCH /journals/{id}/correct` | Keduanya wajib dikirim | Terima salah satu, tolak yang sengaja dikosongkan |
| 55 | Rendah | Fungsi kurang | 11 | Detail export tetap bisa dilihat setelah tautan kedaluwarsa (PRD Epic 11 baris 170-171) | `GET /reports/export/{job_id}` | Detail ikut ditolak setelah 24 jam; riwayatnya tetap tampil | Bahas dengan tim, cukup unduhannya yang ditolak |
| 57 | Rendah | Info kurang | 05 | Teks berbeda saat form ceklis wali kelas belum bisa dibuka | Form ceklis absensi | "Guru sudah konfirmasi hadir" dan "jam pelajaran belum selesai" memakai satu kode, `ErrAttendanceFormNotAvailable`; hanya pesannya yang berbeda | Beri kode galat berbeda untuk kedua sebab |
| 70 | Rendah | Aturan beda | 10 | Kode galat saat kondisi migrasi sudah berubah sejak pratinjau (PRD revisi F10.1) | `POST /academic-year-migration/run` | Penolakannya sudah benar, tetapi kodenya kode umum data usang (`ErrStaleData`), bukan `MIGRATION_STATE_CHANGED` seperti di PRD | Balas `409 MIGRATION_STATE_CHANGED` |

## B. Sudah ada di backend (kode versi `026088a`, 27 Des 2026)

### Selesai dikerjakan

Dicek dari kode. Nomor 28 dan 39 juga sudah lulus tes manual (T11-07 dan T12-02); yang lain belum dicatat lulus.

| No | Yang dibutuhkan | Endpoint | Di frontend |
|---|---|---|---|
| 8 | Peringatan jadwal dan riwayat sebelum akun dinonaktifkan atau dihapus | `GET /users` dan detailnya | Peringatan sudah siap di frontend, datanya sekarang terisi |
| 15 | Siswa Inti hanya melihat surat yang diunggahnya sendiri (privasi siswa, PRD Epic 5 baris 737 dan 745) | `GET /permission-letters` | **Bukan kekurangan (sudah diputuskan):** siswa inti memang melihat semua surat teman sekelas, siswa biasa hanya suratnya sendiri. Kode backend sudah begitu |
| 16 | Guru mapel hanya melihat surat kelas yang diajar (PRD Epic 5 baris 737) | `GET /permission-letters` | Tidak perlu perubahan frontend |
| 17 | Sumber dan status absensi di daftar kegiatan | `GET /school-activities` | Sudah dipasang di daftar Kegiatan Sekolah |
| 18 | Migrasi yang dijalankan sama dengan yang dikonfirmasi pengguna | `POST /academic-year-migration/run` | Sudah dipasang; tanpa ini migrasi ditolak server baru |
| 19 | Status "Sudah Ada (Digabung)" di tabel pemetaan kelas | `GET /academic-year-migration/preview`, `POST /run` | Tampilannya sudah siap di frontend |
| 21 | "Menutup jendela tidak akan membatalkan proses di server" | `POST /academic-year-migration/run` | Tidak perlu perubahan frontend |
| 22 | **Privasi**: guru hanya melihat siswa yang diajar | `GET /attendances/recap` | Selesai untuk guru, tetapi menimbulkan nomor 61 |
| 26 | Jumlah jurnal per guru sama di semua tempat. **Sudah diputuskan: jurnal yang diambil alih dihitung milik guru pengganti** | `GET /journals`, `GET /reports/*`, export | Tidak perlu perubahan frontend |
| 28 | Semua export tercatat di Riwayat Export | `POST /reports/export` dan dua endpoint rekap pribadi | Tidak perlu perubahan frontend |
| 36 | Kartu "Guru Belum Konfirmasi Kehadiran" di Beranda | `GET /dashboard/summary` | Tidak perlu perubahan frontend |
| 37 | Tahun ajaran dan semester aktif di sapaan Beranda, semua peran | `GET /dashboard/summary`, `GET /academic-years` | Sudah dipasang di sapaan Beranda (`GET /academic-years/active`) |
| 39 | Notifikasi "Kegiatan Dibatalkan" ke siswa dan wali kelas | `DELETE /school-activities/{id}` | Tidak perlu perubahan frontend |
| 40 | Teman sekelas hanya melihat nama, jenis, dan status izin (PRD Epic 5 baris 817) | `GET /classes/my/leave-summary` | Frontend hanya memakai nama, jenis, dan status |
| 41 | Bukti izin, sakit, dan surat berupa file gambar atau PDF maksimal 5 MB (PRD Epic 5 baris 542, 734) | `POST /leave-requests`, `POST /permission-letters` | Frontend sudah mengirim file |
| 42 | Guru yang mengganti status izin otomatis bisa mengoreksinya lagi hari itu (PRD Epic 5 baris 122, 295) | Simpan ceklis, `PATCH /attendances/{id}` | Tombol "Ubah" mengikuti `created_by`, jadi otomatis muncul |
| 43 | Ringkasan izin sekelas hanya untuk hari ini (PRD Epic 5 baris 816, 833) | `GET /classes/my/leave-summary?date=` | Tidak perlu perubahan frontend |
| 44 | Menghapus, menonaktifkan, atau memindah hari libur hanya memulihkan jadwal hari ini dan sesudahnya (PRD Epic 4 baris 868) | `DELETE` dan `PATCH /school-holidays/{id}` | Tidak perlu perubahan frontend |
| 46 | Wali kelas tidak bisa diubah pada tahun ajaran nonaktif (PRD Epic 9 baris 98, 117) | `PATCH /classes/{id}/wali-kelas` | Tidak perlu perubahan frontend |

### Ternyata sudah ada sejak awal

| Epic | Data | Letaknya |
|---|---|---|
| 02 | Tanggal akun diarsipkan (sudah dipakai) | `archived_at` di `UserAdminResponse` |
| 06 | Nama pembuat QR (sudah tampil di detail) | `generated_by` di `TeacherAttendanceResponse` |
| 10 | Tanggal mulai dan berakhir tahun ajaran (sudah dipakai) | `GET /academic-years`; `end_date` boleh kosong |

## C. Temuan lain, bukan pekerjaan backend

Dari pemeriksaan PRD, dicek ulang di kode.

| Epic | Prioritas | Tempat | Temuan |
|---|---|---|---|
| 02 | Tinggi | Frontend | **Sudah diperbaiki di kode frontend (`4b5a7ab`), belum dicoba dengan simpan sungguhan.** Admin tidak bisa menonaktifkan akun: formulir mengirim "Lulus", "Keluar / Mutasi", "Lainnya / Manual Admin", sedangkan server hanya menerima `graduated`, `transferred`, `manual_admin`. "Lulus" juga hanya boleh untuk siswa |
| 05 | Tinggi | PRD | Tidak dijelaskan siapa yang mencatat absensi pertama kali setelah lewat 7 hari (baris 209, 298). **Sudah dijawab PRD revisi F5.3**, lihat nomor 67 |
| 01 | Sedang | Bahas dengan tim | Setelah daftar, siswa diminta login lagi; PRD Epic 1 baris 114 langsung masuk |
| 14 | Rendah | Frontend | **Sudah diperbaiki.** Jadwal di Beranda siswa tampil semua; PRD Epic 14 baris 101 hanya 3 sampai 4 baris. Sekarang 4 baris pertama |
| 06 | Rendah | PRD | Status Hadir boleh tanpa ID guru, server mengisinya sendiri (baris 362-365) |
| 07 | Rendah | PRD | Batas materi jurnal 255 karakter belum tertulis (baris 110) |
