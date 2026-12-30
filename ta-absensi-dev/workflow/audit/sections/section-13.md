# Section 13 · Log Aktivitas

- Mode: `full`. Subsection 13.1 s.d. 13.7. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): 15 gambar dari 21 frame 13.1, ukuran lengkap 8 frame, teks 6 frame lainnya.
- Semua permintaan tulis dan unduhan dicegat sejak awal skrip. Data asli: 23 catatan, 7 jenis kejadian. Jenis lain dan pelaku terhapus diuji dengan jawaban API tiruan.
- Tidak ada export dan kotak kata kunci di Figma maupun FE.
- PRD tidak dicocokkan (urutan kerja di `LANJUTAN.md`).

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 13.1 admin | Complete | Match | Working | 13-04, 13-25, 13-26 |
| 13.2 waka kesiswaan | Complete | Not verified (ditunda, no. 15) | Working | - |
| 13.3 guru mata pelajaran | Complete | Not verified (ditunda, no. 15) | Working | - |
| 13.4 siswa inti | Complete | Not verified (ditunda, no. 15) | Working | - |
| 13.5 siswa | Complete | Not verified (ditunda, no. 15) | Working | - |
| 13.6 waka kurikulum | Complete | Not verified (ditunda, no. 15) | Working | - |
| 13.7 wali kelas | Complete | Not verified (ditunda, no. 15) | Working | - |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/activity-log/`. Nomor baris adalah posisi sebelum perbaikan.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 13-01 | Ringkasan aktivitas 3223:405251 | Teks | "Mengirim 128 notifikasi pengingat jurnal mengajar" | Kode mentah: "schedule:4", "JOURNAL_REMINDER#11", "ACTIVITY_ATTENDANCE" | High | `data/loadActivityLogs.ts:33` | Fixed | "Mengirim 1 notifikasi pengingat jurnal mengajar", "Mencatat guru tidak hadir". Semua kode kejadian backend punya kalimat; kode baru tampil sebagai kalimat biasa ("Fitur baru dibuat") |
| 13-02 | Isi detail 3223:407844, 404908, 407494 | Isi | Label Indonesia, nilai lama → baru | Kunci mentah ("recipient_count") dan JSON; nilai lama dan baru tidak pernah dipasangkan | High | `data/loadActivityLogs.ts:41` | Fixed | Label dan nilai Indonesia; pasangan dari `before`/`after` dan `*_before`/`*_after`, hanya yang berubah |
| 13-03 | Gagal memuat 3223:410108, 410194 | Alur | Pesan di halaman dan di panel, "Coba Lagi" | Server 500 melempar ke `/error/500` | High | `src/core/api/api.ts:56` | Fixed | Tetap di `/log-aktivitas`, pesan di tempat, "Coba Lagi" memuat ulang |
| 13-04 | "Menampilkan 30 hari terakhir" 3223:405251 | Data | Tanpa filter tanggal hanya 30 hari terakhir | Teksnya ada, tetapi yang tampil semua catatan | High | `components/ActivityLogFilterBar.tsx:93` | Open | Teks yang tidak benar dihapus; semua catatan tetap tampil. Membatasi 30 hari mengubah data yang terlihat dan butuh filter tanggal di server (KEKURANGAN-BE 33). Pertanyaan 1 |
| 13-05 | Waktu 3223:405251, 408203 | Format | "9 Des 2026, 08.42"; panel dengan detik | "24/12/2026, 15.34.02", mengikuti zona waktu perangkat, bukan WIB | Medium | `data/loadActivityLogs.ts:26` | Fixed | "24 Des 2026, 15.34", panel "15.34.02"; tetap WIB pada browser berzona New York |
| 13-06 | Peran pelaku 3223:405251 | Teks | "Admin", "Guru Mapel + Wali Kelas" | "admin", "guru_mapel, wali_kelas" | Medium | `data/loadActivityLogs.ts:38` | Fixed | "Admin", "Guru Mapel + Wali Kelas" |
| 13-07 | Akun dihapus atau diarsipkan 3223:408203, 408463 | Isi | Kotak info biru "Akun ini sudah dihapus permanen ..." | Tidak pernah muncul untuk data asli (status selalu "unknown"); kotaknya abu-abu | High | `data/loadActivityLogs.ts:39`, `components/ActivityLogDetailPanel.tsx:114` | Fixed | Status dicek ke `GET /users/{id}` saat panel dibuka: 404 = dihapus, `archived` = diarsipkan. `Alert` info, 438 lebar |
| 13-08 | Memuat 3223:409652 | Bentuk | Kepala tabel dan 8 baris kerangka | Teks "Memuat log aktivitas…" di atas filter | Medium | `pages/ActivityLogPage.tsx:136` | Fixed | Kepala tabel dan 8 baris kerangka |
| 13-09 | Gagal memuat 3223:410108 | Bentuk | Kepala tabel, ikon, "Gagal memuat log aktivitas. Coba lagi.", tombol, tinggi 420 | Paragraf dan tombol tanpa gaya di atas filter | Medium | `pages/ActivityLogPage.tsx:135` | Fixed | Sama dengan Figma, tinggi 420, tombol 36 |
| 13-10 | Kosong 3223:410557 | Isi | Ilustrasi sekolah, "Tidak ada aktivitas yang sesuai filter", tinggi 420, kepala tabel tetap | Dua baris teks, tombol gelap, tanpa kepala tabel | Medium | `pages/ActivityLogPage.tsx:147` | Fixed | Ilustrasi dari 3223:410633, tinggi 420, tombol 118x32. Tanpa filter: "Belum ada aktivitas" |
| 13-11 | Panel detail gagal 3223:409288, 410194 | Isi | Kepala hanya tombol tutup; "Gagal memuat detail aktivitas"; di tengah panel | Badge dan waktu tetap ada, teks lain, di atas, tombol gelap | Low | `components/ActivityLogDetailPanel.tsx:73` | Fixed | Kepala 69, teks sama, tombol 130x36, di tengah |
| 13-12 | Pelaku Sistem 3223:409049 | Isi | Kotak ikon radius 12, badge "Sistem", "Dijalankan otomatis oleh sistem" | Lingkaran, nama "Sistem", "Role saat kejadian" dan badge Sistem | Medium | `components/ActivityLogDetailPanel.tsx:95` | Fixed | Kotak 40 radius 12, badge Sistem, "Dijalankan otomatis oleh sistem" |
| 13-13 | Baris yang sedang dibuka 3223:408203 | Gaya | Latar #eae8ed, garis kiri 3 #282333 | Tidak ada tanda | Low | `pages/ActivityLogPage.tsx:176` | Fixed | #eae8ed, garis kiri 3 |
| 13-14 | Jenis aktivitas 3223:406223 | Teks, ikon | "Absensi Kegiatan Sekolah" dan "Kelas & Wali Kelas" berwarna dan berikon; Sistem ikon gerigi; Rekap ikon lembar; Migrasi ikon panah berulang | "Absensi Kegiatan" dan "Perwalian" abu-abu tanpa ikon; ikon cip, unduh, putar | Medium | `components/ActivityBadge.tsx:24` | Fixed | Nama, ikon, dan warna sama. Latar "Kelas & Wali Kelas" (#f7e5e3, garis #e6c0bc) dipilih sendiri karena badge-nya tidak digambar di Figma |
| 13-15 | Filter pengguna dan tipe 3223:405548, 405894, 406223 | Komponen | Daftar dengan kotak cari, peran di tiap nama | `<select>` bawaan, tanpa cari dan peran, bukan `ui/Dropdown` | Medium | `components/ActivityLogFilterBar.tsx:34` | Fixed | `ui/Dropdown`, bisa dicari, peran di bawah nama. Ikon dan avatar di pilihan tidak ada karena `Dropdown` tidak mendukungnya (ikut kode) |
| 13-16 | "Reset Filter" 3223:407002 | Gaya | Tinggi 32, ikon, garis #282333, 13/500 | "Reset filter" tanpa ikon, garis #d1c7d1, 11,5 | Low | `components/ActivityLogFilterBar.tsx:87` | Fixed | 118x32, ikon, garis #282333, 13/500 |
| 13-17 | Panel detail 3223:408203 | Gaya | Sudut kiri 20, label 12, nilai 13/500, nama 14/600, waktu 13 | Sudut 0, label 16, nilai 13/400, nama 14/500 | Medium | `activityLog.css:308`, `:462` | Fixed | Sudut 20, label 12, nilai 13/500, nama 14/600, waktu 13 |
| 13-18 | Badge nilai lama dan baru 3223:407844, 404556 | Warna | Menurut arti: hijau Disetujui, kuning Sakit, merah Alpha, putih netral | Lama selalu hijau, baru selalu merah | Medium | `activityLog.css:479` | Fixed | Draft kuning, Disetujui hijau, nilai lain putih |
| 13-19 | "Nilai lama → nilai baru" 3223:408203 | Isi | Hanya kalau ada pasangan nilai | Selalu tampil | Low | `components/ActivityLogDetailPanel.tsx:133` | Fixed | Hanya muncul kalau ada pasangan |
| 13-20 | Panel detail, papan ketik | Akses | - | Fokus tetap di halaman belakang dan tidak kembali ke tombol | Medium | `components/ActivityLogDetailPanel.tsx:54` | Fixed | `<dialog>`: fokus di dalam panel, kembali ke tombol "Detail", Escape dan klik latar menutup |
| 13-21 | Filter pengguna | Data | Pengguna asli | Akun contoh ikut tampil sebelum daftar akun dimuat atau kalau gagal dimuat | Medium | `pages/ActivityLogPage.tsx:62` | Fixed | Akun contoh tidak dipakai untuk akun asli |
| 13-22 | Tabel dan nomor halaman | Komponen | - | Tabel lokal, gaya `Pagination` ditimpa; di M tombol halaman keluar layar | Medium | `activityLog.css:236` | Fixed | `ui/Table` dan `Pagination` tanpa ditimpa; M: halaman tidak melebar (390), tabel digeser ke samping |
| 13-23 | Struktur kode | sop-react | Logika di hook | State, efek, dan pengambilan data di halaman | Low | `pages/ActivityLogPage.tsx:33` | Fixed | `hooks/useActivityLog.ts`; halaman tanpa state dan API |
| 13-24 | Export selesai, detail | Data | - | Letak file di server (`detail`) ikut tampil | Medium | `data/loadActivityLogs.ts:43` | Fixed | Letak file, tautan bukti, dan kunci seperti password, token, OTP tidak ditampilkan. Backend tetap mengirim letak file dan tautan bukti (KEKURANGAN-BE 35) |
| 13-25 | Filter pengguna dan tanggal | Kinerja | - | Server tidak menerima filter ini, jadi FE menelusuri semua halaman log satu per satu | Medium | Backend `services/audit_logger.go` `ListActivityLogs` | Open | Hasil benar, tetapi filter pengguna tanpa tanggal membaca seluruh log. KEKURANGAN-BE 33 |
| 13-26 | Kelas, mapel, guru, siswa di ringkasan dan detail 3223:408203, 408463 | Data | "XI RPL 1", "Agus Setiawan" | Server hanya menyimpan nomor (`schedule_id`, `class_id`) | Medium | Backend, semua `marshalAuditSnapshot` | Open | Nama tampil kalau ada di isi log; selain itu "Nomor jadwal 4". KEKURANGAN-BE 34 |

## C. Perubahan kode

Path relatif ke `src/features/activity-log/`.

| File | Change | Reason |
|---|---|---|
| `utils/describeActivity.ts` (baru) | Kalimat ringkasan, label, nilai, pasangan lama dan baru, waktu WIB, penyaring data rahasia | 13-01, 13-02, 13-05, 13-06, 13-24 |
| `hooks/useActivityLog.ts` (baru) | Logika halaman dipindah dari page | 13-21, 13-23 |
| `components/ActivityLogTable.tsx` (baru) | Tabel, memuat, gagal, kosong, baris terpilih | 13-08 s.d. 13-10, 13-13, 13-22 |
| `components/ActivityLogFilterBar.tsx` | `Dropdown`, "Reset Filter"; pesan rentang terbalik dihapus karena `DatePicker` selalu mengurutkan tanggal | 13-04, 13-15, 13-16 |
| `components/ActivityLogDetailPanel.tsx` | `<dialog>`, pelaku Sistem, akun dihapus, keadaan gagal, warna nilai | 13-07, 13-11, 13-12, 13-17 s.d. 13-20 |
| `components/ActivityBadge.tsx` | Ikon dan dua jenis baru | 13-14 |
| `data/loadActivityLogs.ts`, `interface/activityLog.ts` | Pemetaan log, status akun pelaku | 13-01, 13-05 s.d. 13-07, 13-14 |
| `data/mockActivityLogs.ts` | Daftar tipe ganda dihapus | 13-14 |
| `pages/ActivityLogPage.tsx` | Hanya menyusun tampilan | 13-23 |
| `activityLog.css` | Token warna, gaya panel; gaya yang menimpa komponen dihapus | 13-17, 13-18, 13-22 |
| `assets/empty-school.svg` (baru) | Ilustrasi dari Figma | 13-10 |
| `src/core/api/api.ts` | `log-aktivitas` masuk `INLINE_ERROR_PAGES` | 13-03 |

## D. Kepatuhan

| Rule | File | Pass / Fail | Note |
|---|---|---|---|
| Halaman tanpa state dan API | `pages/ActivityLogPage.tsx` | Pass | |
| API di service | `data/loadActivityLogs.ts` | Pass | Letak lama dipertahankan |
| Komponen bersama | semua | Pass | `Table`, `Pagination`, `Dropdown`, `DatePicker`, `Button`, `Alert`. `StateBox` tidak dipakai karena tidak punya ilustrasi |
| `src/components/`, `src/styles/`, `reporting/shared.tsx` tidak diubah | - | Pass | |

## E. Regresi

- Filter terkirim dan kembali ke halaman 1: dari halaman 2, tipe mengirim `epic_source=rekap_export&page=1`. Pengguna dan tanggal disaring di browser. Reset kembali ke halaman 1.
- Data asli: 10 detail di halaman 1 dan 4 di halaman 2 dibuka. Tiruan: 10 kejadian, teks 200 huruf tanpa spasi, isi kosong, jenis tidak dikenal, akun dihapus dan diarsipkan, detail 404 dan 500, daftar 500, memuat, kosong, 1.248 catatan.
- Data rahasia: tidak ada di 23 log asli dan di kode pencatat log backend. Password, token, dan OTP tiruan tidak tampil.
- Akses: enam peran lain mendapat "Tidak Punya Akses" tanpa permintaan log; backend menjawab 403 untuk daftar dan detail.
- Build lulus. Tipe: 11 galat (batas awal 11). Lint: tidak bertambah dari 58. Konsol: hanya 404 dan 500 dari tiruan.

## F. Belum dicek

- Akun contoh (demo): sesi tiruannya ditolak halaman login, jadi tampilannya tidak dibuka.
- Log asli untuk jenis kejadian selain 7 yang ada di data uji. Bentuk isinya dibaca dari kode backend.
- Jumlah permintaan pada log yang sangat banyak.

## G. Pertanyaan untuk user

1. **Batas 30 hari.** Dijawab user (24 Des 2026): ikut backend, semua catatan tampil (KEPUTUSAN-USER 29). Tulisan di Figma sudah dihapus (14 frame).
