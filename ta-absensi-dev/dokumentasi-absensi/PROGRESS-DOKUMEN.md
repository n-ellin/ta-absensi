# Progres dokumentasi E-Absensi

## Inventaris awal

Daftar nama file di `prd/PRD/` sudah diperiksa. Terdapat 32 file Markdown.

| Lokasi | Isi berdasarkan nama file | Jumlah |
|---|---|---:|
| Folder utama | PRD_Utama_Revisi.md, Laporan-Audit-EAbsensi.md, Flowchart_Full_Sistem_EAbsensi.md | 3 |
| PRD EPIC/ | PRD Epic 01–14 | 14 |
| PRD DESAIN/ | PRD desain Epic 1–14 dan design (2).md | 15 |

## Rencana lima putaran

1. ☑ **Inventaris dan rencana.** Periksa daftar file PRD, catat cakupan sumber, lalu tunggu perintah pengguna.
2. ☑ **Pemetaan kebutuhan.** Baca PRD dan susun FITUR-DAN-HAK-AKSES.md. Beri setiap fitur ID tetap seperti E01-F01. Petakan role, layar, prasyarat data, dan alur yang disebut di sumber.
3. ☑ **Penelusuran FE.** Cocokkan fitur dan hak akses dengan rute, layar, serta aksi di kode FE. Lengkapi file pertama dengan rujukan kode, status implementasi, cabang gagal, dan temuan rawan bug. Batasi penilaian pada FE.
4. ☑ **Alur end-to-end.** Turunkan file kedua dari FITUR-DAN-HAK-AKSES.md. Buka kembali PRD hanya jika perlu. Awali dengan ketergantungan antar-epic, lalu rangkai persiapan, pemakaian harian, dan pelaporan. Sajikan setiap bagian sebagai blok flowchart Mermaid kecil dan uraian bernomor bertingkat. Cantumkan role, layar, jalur alternatif, kondisi gagal, dan tanda ⚠ atau ❌ untuk langkah yang belum tersedia di FE.
5. ☐ **Pengujian manual dan pemeriksaan silang.** Susun TESTING-PLAN.md dari file pertama dan kedua. Bagian A memuat urutan uji beserta alasan ketergantungan data. Bagian B memuat kasus per epic untuk alur normal, validasi input, alur gagal, dan hak akses. Gunakan delapan kolom yang diminta, satu aksi per baris, dan status awal ☐. Bagian C mencakup uji lintas fitur dan role, D urutan penyiapan data, dan E area rawan bug dari file pertama. Periksa konsistensi ID di ketiga dokumen.

## Sinkronisasi implementasi FE

FLOW-APLIKASI.md dan FITUR-DAN-HAK-AKSES.md mencatat hak impor dan hapus jadwal, akses kegiatan per kelas, serta riwayat aktivitas dari API. Keduanya juga mencatat halaman Peringatan Alpha, tab Rekap Absensi kegiatan beserta unduhan Excel, hapus slot pola, penyamaan profil dan role dengan server, serta pemantauan status ekspor.

TESTING-PLAN.md memuat regresi role gabungan, detail kelas, pembatasan perangkat dan konflik dua sesi. Enam kasus baru mencakup fitur tersebut: T01-10, T04-10, T05-11, T05-12, T08-06, dan T11-05. Status uji manual menunggu pelaksanaan dengan akun tiap role.
