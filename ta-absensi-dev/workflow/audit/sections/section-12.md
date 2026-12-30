# Section 12 · Notifikasi

- Mode: `full`. Subsection 12.1 s.d. 12.7, 82 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): daftar semua frame, 12 gambar perwakilan, ukuran lengkap 3223:384113, 383482, 386905, 384607, tautan prototype 10 frame, teks 15 frame.
- Semua permintaan tulis dan unduhan dicegat sejak awal skrip. Tampilan 11 jenis notifikasi diuji dengan jawaban API tiruan; data asli hanya ada di akun `guru1` (2) dan `wali1` (6).
- PRD tidak dicocokkan (urutan kerja di `LANJUTAN.md`).

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 12.1 admin | Complete | Match | Working | 12-20 |
| 12.2 waka kesiswaan | Complete | Match | Working | 12-20 |
| 12.3 guru mata pelajaran | Complete | Match (web), Minor (HP) | Working | 12-19, 12-20 |
| 12.4 siswa inti | Complete | Match (web), Minor (HP) | Working | 12-19, 12-20 |
| 12.5 siswa | Complete | Match (web), Minor (HP) | Working | 12-19, 12-20 |
| 12.6 waka kurikulum | Complete | Match | Working | 12-20 |
| 12.7 wali kelas | Complete | Match (web), Minor (HP) | Working | 12-19, 12-20 |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/notifications/`. Nomor baris adalah posisi sebelum perbaikan.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 12-01 | Klik notifikasi, semua peran (prototype 3223:383482, 385586, 390400) | Alur | Membuka halaman tujuan | Hanya menandai dibaca; `guru1` dan `wali1` tetap di `/dashboard`. `link_url` tidak dipakai, dan alamat server (`/teaching-journals/fill`, `/attendance/class/..`, `/my-class`) tidak ada di FE | Critical | `components/NotificationList.tsx:54` | Fixed | Halaman terbuka menurut jenis: jurnal, peringatan alpha, jadwal kelas, izin dan sakit, kelas, rekap. Dicoba 7 peran. Peran yang tidak berhak tetap di halaman dan mendapat pesan |
| 12-02 | Export selesai dan tautan kedaluwarsa 3223:384798, 385395, 386831, 390167, 390786, M 387426, 391000 (E12-19) | Alur | Halaman rekap terbuka dengan banner "Link unduh sudah kedaluwarsa, silakan export ulang" | Tidak mengunduh dan tidak berpindah untuk akun asli; akun demo hanya ke `/notifikasi` | High | `components/NotificationList.tsx:56`, `hooks/useNotifications.ts:52` | Fixed | Halaman rekap menurut scope terbuka dan file diunduh. Kedaluwarsa (410) tampil sebagai banner dengan tombol "Tutup"; pesan 404, 403, 202, 500 tetap toast |
| 12-03 | Gagal menandai dibaca | Alur | - | Server 5xx melempar pengguna ke `/error/500` | High | `services/notificationService.ts:52` | Fixed | Tetap di halaman, badge tidak berubah, toast "Gagal menyimpan status baca. Silakan coba lagi." |
| 12-04 | Badge lonceng saat memuat atau gagal 3223:383743, 384009, 384287, 384365 | Isi | Badge tetap tampil | Hilang; jumlah dan daftar gagal bersama | Medium | `hooks/useNotifications.ts:35`, `:68` | Partial | Badge 2 tetap tampil saat daftar gagal. Saat memuat, badge muncul begitu jumlahnya diterima, tidak menunggu daftar |
| 12-05 | Lonceng dan halaman | Data | Jumlah sama | Lonceng dimuat sekali saja, halaman memuat baru; keduanya bisa berbeda | Medium | `hooks/useNotifications.ts:25` | Fixed | Lonceng memuat ulang saat dibuka, saat masuk halaman, dan setelah menandai. Badge 9 sama dengan halaman |
| 12-06 | Waktu 3223:384113, 386905 | Format | "5 menit lalu", "1 hari lalu" | "24/12/2026, 18.42.23" | Medium | `services/notificationService.ts:29` | Fixed | "5 menit lalu", "1 hari lalu" |
| 12-07 | Kosong 3223:383618, 384410, M 387140 | Isi | Ilustrasi sekolah, "Belum ada notifikasi untuk Anda" 14/600; dropdown tanpa "Lihat Semua" | Ikon lonceng, "Tidak ada notifikasi" 13/400, "Lihat Semua" ada | Medium | `components/NotificationList.tsx:48` | Fixed | Ilustrasi 80 (dropdown 64), 14/600, tinggi panel 211, tanpa "Lihat Semua" |
| 12-08 | Gagal memuat 3223:384009, 384365, M 387122 | Isi | Teks 14/600 dan "Coba Lagi" tanpa ikon | Ikon, teks 13/400 | Low | `components/NotificationList.tsx:38` | Fixed | 14/600 tanpa ikon, panel 157 |
| 12-09 | Memuat 3223:383743, 384287, M 387005 | Bentuk | Kerangka baris (lingkaran dan 4 garis), 4 di dropdown, 5 di halaman | 3 balok 64 | Medium | `components/NotificationList.tsx:35` | Fixed | Kerangka baris 92, 4 dan 5 baris, panel 461. Garis kaki dropdown dan titik kanan tidak dibuat |
| 12-10 | Lonceng di HP M 386905, 387491, 390934 | Alur | Membuka layar penuh | Membuka dropdown | High | `components/NotificationBell.tsx:41` | Fixed | `/notifikasi` terbuka |
| 12-11 | Halaman di HP M 386905 | Susunan | Bar putih: tombol bulat kembali, judul 18, "Tandai Semua Dibaca" teks 12; baris berupa kartu terpisah radius 12 jarak 12 | Tombol "Kembali", judul 21, tombol bergaris; satu panel | High | `views/NotificationsView.tsx:44` | Fixed | Tombol 44 bulat, judul 18/600, kartu x 16 lebar 358 radius 12 jarak 12 |
| 12-12 | Daftar panjang di HP M 386905 | Alur | "Muat Lebih Banyak" tinggi 48 | Halaman "1 / 3" | Medium | `views/NotificationsView.tsx:64` | Fixed | 7, 14, 16 baris, tombol hilang di akhir; tinggi 48 |
| 12-13 | Warna ikon dan teks 3223:384607 | Warna | Token warna: #a47745, #a05252, #5c718a, #4f7a64, #514857, teks #514857, waktu #807583 | #ad680c, #c33636, #456e91, #267049, #554c60, #4c4557, #786f80 | Low | `notifications.css:109-188` | Fixed | Sama dengan token |
| 12-14 | "Posisi Siswa Inti Dicabut" 3223:384607 | Ikon | Orang dengan minus | Orang saja | Low | `components/NotificationList.tsx:12` | Fixed | Ikon orang dengan minus |
| 12-15 | "Tandai Semua Dibaca" 3223:384716, 383482, 384410 | Tampilan | Tinggi 42; nonaktif latar #e2dde2 teks #a39aa5; di dropdown 12/500 | Tinggi 37,5; nonaktif opasitas 45%; di dropdown 13 | Low | `notifications.css:64-90` | Fixed | 42; #e2dde2 dan #a39aa5; 12/500 |
| 12-16 | Dropdown 3223:383482 | Garis tepi | #d1c7d1 | #e8e3e8 | Low | `notifications.css:7` | Fixed | #d1c7d1 |
| 12-17 | Tombol filter aktif 3223:384113 | Garis tepi | #282333 | Putih | Low | `notifications.css:104` | Fixed | #282333 |
| 12-18 | Struktur kode | sop-react | Logika di hook | State dan pengambilan data di halaman | Low | `views/NotificationsView.tsx:14` | Fixed | `useNotificationPage`; halaman tanpa state dan API |
| 12-19 | Kepala aplikasi di HP M 386905 | Susunan | Layar penuh tanpa kepala aplikasi | Kepala aplikasi (menu, lonceng, avatar) tetap ada | Medium | `src/components/layout/MainLayout.tsx:344` | Open | `MainLayout` tidak boleh diubah di section ini; satu pola dengan 01-29 |
| 12-20 | Isi pesan 3223:384607 | Teks | "Jurnal Belum Diisi", "... pada 9 Des 2026", jam kegiatan, "Silakan periksa jadwal terbaru" | Judul dan pesan dari server: "Pengingat Pengisian Jurnal Mengajar", tanpa tanggal jadwal, tanggal "2026-12-24", kode scope export | Medium | Backend `services/notification_service.go` | Open | Teks dari server, KEKURANGAN-BE 31 |
| 12-21 | Klik notifikasi jurnal, kegiatan, izin (keputusan 24) | Alur | Membuka data yang dimaksud | Hanya daftarnya; notifikasi izin membuka formulir pengajuan | High | `utils/notification.ts:8` | Fixed | Lihat bagian H |

## C. Perubahan kode

Path relatif ke `src/features/notifications/`.

| File | Change | Reason |
|---|---|---|
| `utils/notification.ts` (baru) | Halaman tujuan per jenis, cek hak akses dari menu, waktu relatif | 12-01, 12-02, 12-06 |
| `hooks/useNotifications.ts` | Buka notifikasi, unduh export, jumlah terpisah dari daftar, muat ulang diam-diam, data terikat akun | 12-01 s.d. 12-05 |
| `hooks/useNotificationPage.ts` (baru) | Logika halaman, "Muat Lebih Banyak" | 12-12, 12-18 |
| `services/notificationService.ts` | Tujuan dan nomor export dari `metadata`, galat 5xx, unduh | 12-01 s.d. 12-03 |
| `services/fixtures.ts`, `types/notification.ts` | Tujuan untuk data contoh, waktu relatif dipindah | 12-01, 12-06 |
| `components/NotificationBell.tsx` | Di HP membuka halaman; "Lihat Semua" hanya kalau ada isi | 12-07, 12-10 |
| `components/NotificationList.tsx` | Kosong, gagal, kerangka, ikon | 12-07 s.d. 12-09, 12-14 |
| `views/NotificationsView.tsx` | Hanya menyusun tampilan | 12-11, 12-12, 12-18 |
| `notifications.css` | Warna token, tata letak HP, gaya nonaktif; gaya yang tidak dipakai dihapus | 12-09, 12-11, 12-13, 12-15 s.d. 12-17 |
| `assets/empty-school.svg` (baru) | Ilustrasi dari Figma 3223:384452 | 12-07 |

Keputusan 24 dan 25, path relatif ke `src/`:

| File | Change | Reason |
|---|---|---|
| `features/notifications/services/notificationService.ts`, `types/notification.ts` | Nomor data dari `metadata` dibawa sebagai state navigasi | 12-21 |
| `features/notifications/utils/notification.ts`, `core/config/navigation.ts` | Notifikasi izin menuju Status Pengajuan; menu "Izin & Sakit" ikut menyala di halaman itu | 12-21 |
| `features/notifications/hooks/useNotifications.ts` | Mengirim state; 410 menjadi banner, atau toast kalau pengguna sudah pindah halaman | 12-02, 12-21 |
| `features/reporting/hooks/useJournals.ts` | Membuka jurnal pada tanggal lain; form hanya untuk jadwal hari ini | 12-21 |
| `features/reporting/Journals.tsx` | Form diganti baru saat jadwalnya berganti, supaya isian jadwal lama tidak terbawa | 12-21 |
| `features/schedule/hooks/useTeachingSchedule.ts` (baru), `pages/TeachingSchedulePage.tsx` | Logika halaman dipindah ke hook; membuka hari kegiatan dan menampilkan rinciannya | 12-21, sop-react |
| `features/schedule/services/teachingService.ts`, `interface/schedule.ts` | Nomor kegiatan di sel jadwal | 12-21 |
| `features/student-attendance/hooks/useOpenedLeaveRequest.ts`, `components/LeaveRequestCard.tsx` (baru), `pages/LeaveRequestStatusPage.tsx` | Kartu pengajuan yang dibuka dari notifikasi; kartu "hari ini" dipakai ulang | 12-21 |
| `features/reporting/Reports.tsx`, `hooks/useReportExport.ts`, `utils/report.ts` | Banner tautan kedaluwarsa | 12-02 |

## D. Kepatuhan

| Rule | File | Pass / Fail | Note |
|---|---|---|---|
| Halaman tanpa state dan API | `views/NotificationsView.tsx` | Pass | |
| API di service | `services/notificationService.ts` | Pass | `saveFile` dipakai dari `reporting/shared` |
| Komponen bersama | semua | Pass | `Button`, `Pagination`, `Toast`. `StateBox` tidak dipakai karena tidak punya ilustrasi dan kerangka baris |
| `src/components/` dan `src/styles/` tidak diubah | - | Pass | `api.ts` juga tidak diubah |

## E. Regresi

- Endpoint baca sudah ada di backend dan dipakai: `PATCH /notifications/{id}/read` dan `/read-all`. `localStorage` hanya untuk akun contoh; akun asli hanya menyimpan `e-absensi-auth`.
- E12-19 lama (tidak berpindah halaman): masih terjadi sebelum perbaikan, sekarang halaman rekap terbuka.
- Dicoba dengan jawaban tiruan: 7 peran dan semua 11 jenis, jenis tidak dikenal, unduh 200, 202, 403, 404, 410, 500, gagal menandai, 16 notifikasi, kosong, memuat, gagal, notifikasi baru saat lonceng dibuka.
- Akun berganti di browser yang sama: `guru1` lalu `wali1`, badge 6 sesuai data server.
- Build lulus. Tipe: 11 galat (batas awal 11). Lint: 58 peringatan (batas awal 58). Konsol: hanya 500 dari tiruan.

## F. Belum dicek

- Menandai dibaca dan mengunduh sungguhan ke server. Semua dicegat.
- Akun rangkap: tidak dicoba. Notifikasi untuk peran lain di akun yang sama tetap terbuka kalau salah satu peran berhak.
- Koneksi putus saat menandai dibaca: masih memakai halaman galat aplikasi, hanya 5xx yang ditangani di tempat.
- Gambar dibandingkan lewat frame perwakilan, bukan semua 82 frame.

## G. Pertanyaan untuk user

Semua dijawab user dan sudah dikerjakan (24 Des 2026).

1. **Notifikasi jurnal, kegiatan, dan izin.** Langsung ke datanya (KEPUTUSAN-USER 24).
2. **Tautan unduhan kedaluwarsa.** Banner di halaman rekap seperti Figma (KEPUTUSAN-USER 25).

## H. Keputusan 24 dan 25

Nomor data yang dibawa dicek di `services/notification_service.go`.

| Jenis | Yang dibawa server | Yang terbuka | Kalau tidak bisa |
|---|---|---|---|
| Jurnal belum diisi | `schedule_id`, tanpa tanggal. Tanggal dari `created_at`, karena server hanya mengirim pengingat pada hari jadwal itu | Hari ini: form jurnal jadwal itu. Lewat hari atau diganti guru lain: Detail Jurnal, hanya baca | Riwayat Jurnal terbuka, toast "Jadwal ini sudah tidak ada di daftar jurnal Anda" |
| Kegiatan sekolah | `school_activity_id`, `date` | Jadwal Kelas pada hari kegiatan, dengan nama, tanggal, dan jam kegiatan di atas jadwal | "Kegiatan ini sudah dibatalkan" atau "Detail kegiatan belum bisa dimuat", jadwal hari itu tetap tampil |
| Kegiatan dibatalkan | `school_activity_id`, `date` | Jadwal Kelas pada hari itu dengan pesan "Kegiatan ini sudah dibatalkan" | Server belum pernah mengirim jenis ini (KEKURANGAN-BE 39) |
| Izin/sakit disetujui, ditolak | `leave_request_id`, `date` | Status Pengajuan dengan kartu pengajuan itu | Toast "Pengajuan pada notifikasi ini sudah tidak ada", riwayat tetap tampil |

- Notifikasi tanpa nomor data tetap membuka daftarnya.
- Banner: 1440 di x 272 lebar 1132 tinggi 58, HP 358 x 66 (Figma 1116 x 50 dan 358 x 70). Tombol "Tutup" tidak ada di Figma, ditambah supaya banner bisa ditutup. Hilang juga setelah export baru diterima server.
- Banner yang belum ditutup tetap ada setelah halaman dimuat ulang; setelah ditutup tidak muncul lagi.
- Uji di 1440 dan 390: `guru1`, `siswa.a`, `siswa.f`, `inti1`, `wali1`; `admin`, `wakakur`, `wakasis` hanya 1440. Notifikasinya tiruan, tetapi menunjuk data asli: jadwal 6, 1, dan 46, kegiatan 1 dan 4, pengajuan 9 dan 11. Pengajuan 9 bukan milik `inti1`, jadi di akun itu hanya tampilan kartunya yang teruji.
- Tiruan sepenuhnya: unduhan 410 dan 200, export baru, galat 500, kegiatan di tabel jadwal, kegiatan hari Minggu, kegiatan dibatalkan.
- Belum dicek: akun rangkap, mode data contoh (dummy), export baru dari tombol utama Rekap Terpadu (yang dicoba "Export Ulang" di Riwayat Export), jurnal yang diambil alih guru pengganti.
