# Section 11 · Laporan Absensi dan Jurnal

- Mode: `full`. Subsection 11.1 s.d. 11.7, 116 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): teks semua frame kecuali 11.4 dan 11.5, gambar 23 frame perwakilan, ukuran lengkap 2 frame (3223:374940, 3223:377378).
- Semua permintaan tulis dan export/unduhan dicegat sejak awal skrip. Tidak ada file yang benar-benar diunduh atau job yang dibuat.
- PRD tidak dicocokkan (urutan kerja di `LANJUTAN.md`).

## A. Status

Sesudah perbaikan. Yang masih terbuka hanya bisa diselesaikan di backend atau perlu disamakan di Figma.

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 11.1 admin | Complete | Match | Partial | 11-19 s.d. 11-21 (backend) |
| 11.2 waka kesiswaan | Complete | Match | Partial | 11-19, 11-20 (backend) |
| 11.3 guru mata pelajaran | Complete | Match | Partial | 11-20, 11-21 (backend) |
| 11.4 siswa inti | Complete | Ditunda (No. 15) | Working | - |
| 11.5 siswa | Complete | Ditunda (No. 15) | Working | - |
| 11.6 waka kurikulum | Complete | Match | Partial | 11-19 s.d. 11-21 (backend) |
| 11.7 wali kelas | Complete | Match | Partial | 11-20 (backend) |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/reporting/`. Nomor baris adalah posisi sebelum perbaikan.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 11-01 | Gagal server, semua halaman | Alur | Pesan di halaman | Gagal memuat atau export melempar pengguna ke `/error/500` | High | `src/core/api/api.ts:59` | Fixed | Gagal memuat, export, riwayat, dan unduhan tampil di halaman dengan "Coba lagi"; alamat tidak berpindah |
| 11-02 | Persentase 3223:374940, 378102 | Format | "92%" | "86.95652173913044%", keluar dari kartu | High | `Reports.tsx:417` | Fixed | "89,6%", paling banyak satu angka di belakang koma |
| 11-03 | Tabel per tab 3223:374940, 375129, 375300, 375467 | Rincian | Tabel per siswa, per jadwal guru, per guru dan mapel, per kegiatan, dengan halaman | Tidak ada tabel, hanya angka | Critical | `Reports.tsx:402` | Fixed | Empat tabel dengan halaman, kepala kolom sama dengan Figma |
| 11-04 | Persentase Hadir | Hitungan | Hadir 92 + Izin 3 + Sakit 2 + Alpha 2 + Dispensasi 1 = 100 | Memakai `attendance_percent`, yang menghitung dispensasi sebagai hadir, jadi jumlahnya lebih dari 100 | High | `Reports.tsx:32` | Fixed | Dihitung dari jumlah tiap status; kelimanya berjumlah 100% |
| 11-05 | Kartu ringkasan 3223:374940, 375129, 375300, 375467 | Isi | Siswa 6 kartu (5 persen + Jumlah Alpha), Guru 4, Jurnal 2, Kegiatan 2 | 7, 5, 4, dan 8 angka mentah; "Alpa" bukan "Alpha" | Medium | `Reports.tsx:22` | Fixed | 6, 4, 2, dan 2 kartu, istilah "Alpha" |
| 11-06 | Filter tanggal 3223:375129, M 379471 | Isian | Tanggal mulai dan Tanggal selesai terpisah | Satu isian rentang | Medium | `Reports.tsx:328` | Fixed | Dua isian tanggal terpisah |
| 11-07 | Galat periode 3223:374874, 376056, 376122 | Teks dan tempat | "Periode wajib diisi", "Rentang periode maksimal 1 tahun ajaran", "Rentang tanggal tidak valid" di bawah isian | Satu kalimat umum di panel data; tombol export mati tanpa alasan | High | `Reports.tsx:383` | Fixed | Tiga teks Figma di bawah isian; tombol export aktif dan memunculkan "Periode wajib diisi" |
| 11-08 | Riwayat Export 3223:373746, M 378327 | Bentuk dan isi | Panel samping (HP: lembar bawah); kartu berisi nama rekap, rentang, waktu diminta, sisa waktu, status, tombol | Panel di dalam halaman; hanya waktu diminta dan status | High | `Reports.tsx:283` | Fixed | Panel samping 480, di HP lembar bawah, kartu lengkap, status diperbarui tiap 4 detik selama ada yang diproses |
| 11-09 | Riwayat Export 3223:374190, 374359, 374525, 374024 | Gagal unduh | Kedaluwarsa dan gagal punya "Export Ulang"; pesan per sebab (kedaluwarsa, tidak berhak, sedang diproses) | Satu toast "Export gagal. Coba lagi." untuk semua sebab; tidak ada "Export Ulang" | High | `Reports.tsx:247` | Fixed | Pesan per sebab dan "Export Ulang" memakai filter job yang sama |
| 11-10 | Export kosong 3223:375754 | Alur | Toast "Tidak ada data pada rentang ini untuk diekspor" | Toast benar, tetapi riwayat ikut terbuka karena dianggap sedang diproses | Medium | `Reports.tsx:245` | Fixed | Hanya toast |
| 11-11 | Teks export 3223:375636, 375872 | Teks | "Sedang memproses export, Anda akan menerima notifikasi begitu selesai", "Rekap berhasil diunduh" | Pesan server "Permintaan export sedang diproses di latar belakang", "File berhasil diunduh." | Low | `Reports.tsx:243` | Fixed | Sama dengan Figma |
| 11-12 | Kosong 3223:375056, 375231, 375396, 375564 | Teks | Kepala tabel tetap ada, "Belum ada data ... pada rentang ini" per tab | "Tidak ada data pada rentang ini." tanpa tabel | Low | `Reports.tsx:399` | Fixed | Kepala tabel tetap ada, teks per tab |
| 11-13 | Struktur kode | sop-react | Logika di hook, API di service, validasi dengan skema | `Reports.tsx` 430 baris: state, panggilan API, validasi, export | Low | `Reports.tsx` | Fixed | Dipecah ke skema, service, hook, dan komponen; halaman tanpa state dan API |
| 11-14 | Filter per tab 3223:375129, 375300, 375467 | Pilihan | Kehadiran Guru: Guru. Jurnal: Guru, Kelas, Mapel. Kegiatan: Kelas, Siswa | Kelas, Siswa, Mapel di semua tab; tidak ada filter Guru | High | `Reports.tsx:332` | Fixed | Sama dengan Figma; hanya filter yang terlihat yang dikirim ke ringkasan, tabel, dan export |
| 11-15 | Filter Mapel waka kesiswaan 3223:376486 | Hak akses | Ada | `GET /subjects` ditolak 403; tampil tombol "Muat ulang mapel" yang selalu gagal | Medium | `Reports.tsx:350` | Fixed | Filter Mapel disembunyikan untuk waka kesiswaan |
| 11-16 | Rekap guru dan wali 3223:378102, 382393, 377378, 377496, 381657, 381778 | Susunan | Dua kartu berdampingan (persen besar, rincian, "Lihat detail") dan tabel detail | Tab dan kumpulan angka; tidak ada detail | Critical | `Reports.tsx:366` | Fixed | Dua kartu dan tabel detail, satu detail terbuka |
| 11-17 | M Rekap guru dan wali 3223:379320, 382694 | Susunan | Periode dan tanggal dalam satu kartu; tabel detail di dalam kartunya; tombol unduh dan riwayat di bawah | Tombol di atas, periode di luar kartu | High | `Reports.tsx:262` | Fixed | Urutan sama dengan Figma, tanpa luberan di 390 |
| 11-18 | Rekap Kelas 3223:382393, 382525 | Identitas kelas | "XI RPL 1 — TA 2026/2027"; tanpa kelas aktif: pesan "Anda belum ditugaskan sebagai Wali Kelas ..." dan unduh mati | Nama kelas tidak ada; tanpa kelas aktif tampil "Tidak ada data" | High | `Reports.tsx:263` | Fixed | "X Uji 1 — TA 2026/2027"; pesan tanpa kelas aktif dan unduh mati |
| 11-19 | Filter Mapel di Absensi Siswa, filter Siswa di Kegiatan Sekolah 3223:374940, 375467 | Isi tabel | Tabel ikut tersaring | Belum ada tabel | High | `hooks/useReport.ts` | Open (backend) | Kartu ringkasan ikut tersaring; tabel diganti keterangan, karena server belum bisa menyaring rinciannya |
| 11-20 | Riwayat Export | Isi | Semua export tercatat | Export kecil langsung terunduh dan tidak masuk riwayat | Medium | `services/reportService.ts` | Open (backend) | Sama |
| 11-21 | Jurnal yang diambil alih guru pengganti 3223:375300, 377496 | Jumlah | - | - | Medium | `services/reportService.ts` | Open (backend) | Kartu guru "12/17" tetapi detailnya 19 baris: 2 jadwal yang digantikan ikut tampil dengan keterangannya, sesuai Figma. Di tab Jurnal admin guru yang sama 13/19, sedangkan file export memakai 12/17 |
| 11-22 | Kegiatan yang belum diabsen 3223:375467, 381778 | Isi baris | Tidak digambar | - | Low | `services/reportService.ts` | Fixed | "Belum diabsen" dan "-", bukan 0% |
| 11-23 | Keterangan jurnal guru 3223:377496 | Teks | "Terisi" | Kosong (ditemukan saat verifikasi perbaikan 11-16) | High | `services/reportService.ts` | Fixed | "Terisi" |

## C. Perubahan kode

Path relatif ke `src/features/reporting/`, kecuali `api.ts`.

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | Halaman rekap dan endpoint `/reports` masuk daftar yang menampilkan galat sendiri | 11-01 |
| `Reports.tsx` | Ditulis ulang, hanya menyusun tampilan | 11-13, 11-16, 11-17, 11-18 |
| `reportData.ts`, `schemas/reportSchema.ts`, `utils/report.ts` | Tipe, kolom tabel, tab, aturan periode, hitungan persen | 11-02, 11-04, 11-05, 11-07 |
| `services/reportService.ts` | Ringkasan, isi delapan tabel, export, riwayat, unduhan | 11-03, 11-09, 11-10, 11-23 |
| `hooks/useReport.ts`, `hooks/useReportExport.ts` | Periode, filter per tab, detail, export, riwayat | 11-06 s.d. 11-15 |
| `components/ReportFilters.tsx`, `ReportSummary.tsx`, `ReportTable.tsx`, `ExportHistory.tsx` | Kartu filter, kartu angka, tabel, panel riwayat | 11-03, 11-05, 11-08, 11-16 |
| `report.css` | Gaya khusus halaman rekap | 11-08, 11-16, 11-17 |
| `shared.tsx`, `reporting.css` | `Dates` dan gayanya dihapus, tidak ada pemakai lagi | 11-06 |

## D. Kepatuhan

- `src/components/`, `src/styles/`, Figma, PRD, dan backend tidak diubah. Tidak ada dependency baru.
- Hak akses peran tidak berubah. `ReportFilter` dan komponen jurnal tidak diubah.
- Perubahan `error:returnTo` di `api.ts`, `ErrorPage.tsx`, dan `features/errors/hooks/` bukan dari section ini.

## E. Regresi

- Angka 1 Jul s.d. 24 Des 2026 cocok dengan tabel: siswa 30 baris (299 catatan), guru 48 baris (39 + 2 + 7), jurnal 37 dari 48, kegiatan 4 (18 hadir dari 22).
- Filter kelas, siswa, mapel, dan guru dicek dari permintaan yang dikirim ke ringkasan, tabel, dan export. Klik ganda export dan "Export Ulang" hanya mengirim satu permintaan.
- Respons tiruan: export 202, 500, koneksi putus, file, kosong; unduh 410, 403, 202, 409, 500; riwayat gagal dan kosong; ringkasan 500; wali tanpa kelas.
- Periode kosong, terbalik, dan lebih dari setahun: pesan muncul dan tidak ada permintaan export.
- Ditolak: siswa dan siswa inti di ketiga alamat; guru di `/rekap-terpadu` dan `/rekap-kelas`.
- Halaman lain yang dibuka ulang dan tampil tanpa galat konsol: `/kelola-jurnal`, `/rekap-jurnal`, `/jurnal-mengajar`, `/kegiatan-sekolah`, `/peringatan-alpha`, `/kehadiran-guru`, `/log-aktivitas`.
- Mode contoh (server diputus di browser uji): admin, guru, dan wali tampil, unduhan CSV jalan, tanpa permintaan rekap ke server.
- Build lulus. Tipe: 11 galat (batas awal 11). Lint: 58 peringatan (batas awal 65).

## F. Belum dicek

- Export dan unduhan sungguhan ke server, termasuk isi file Excel. Semua dicegat.
- Perbandingan dengan Figma lewat gambar perwakilan dan ukuran, bukan semua 116 frame satu per satu.
- Akun rangkap (guru + wali): tidak ada di data uji.
- Rentang tahun ajaran lama setelah kenaikan kelas, karena data uji hanya satu tahun ajaran.

## G. Pertanyaan untuk user

Semua dijawab user (24 Des 2026).

1. **Filter Mapel untuk waka kesiswaan.** Buka akses baca di backend (KEKURANGAN-BE 30). Sampai itu selesai, filternya tetap disembunyikan. Sesudahnya tampilkan lagi di Rekap Terpadu dan Daftar Jadwal (04-47).
2. **Jurnal yang diambil alih.** Dihitung milik guru pengganti (KEKURANGAN-BE 26). Tab Jurnal admin di frontend sudah disesuaikan (`services/reportService.ts`); jumlah per guru dicocokkan dengan `GET /reports/summary` untuk empat guru uji, Desember 2026, dan semuanya sama.
