| 07.7 wali kelas | Complete | Matches | Working | - |

- Mode: `full`. Subsection 07.1 s.d. 07.7 dari peta, 83 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): posisi dan teks lengkap 5 frame default/drill-down, teks 28 frame state, gambar 35 frame perwakilan.
- Semua permintaan tulis dicegat di browser; tidak ada jurnal sungguhan yang dibuat atau diubah.
- Keputusan user: komponen dan token di `src/components/` dan `src/styles/` adalah acuan. Beda warna, font, dan bentuk komponen **bukan temuan**.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 07.1 admin | Complete | Matches | Working | - |
| 07.2 waka kesiswaan | Complete | Matches | Working | - |
| 07.3 guru mata pelajaran | Complete | Matches | Working | - |
| 07.4 siswa inti | Complete | Matches | Working | - |
| 07.5 siswa | Complete | Matches | Working | - |
| 07.6 waka kurikulum | Complete | Matches | Working | - |
| 07.7 wali kelas | Complete | Matches | Working | - |

## B. Temuan

Nilai dalam px, viewport 1440 kecuali ditulis "M" (390). Path relatif ke `src/features/reporting/`.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 07-01 | Semua halaman dan modal 3223:272159, 276219 | Gagal dari server | Pesan di halaman, "Coba Lagi" | Dilempar ke `/error/500`, tulisan di form hilang dari layar | High | `src/core/api/api.ts` | Fixed | Pesan "Gagal memuat…" + "Coba lagi" di halaman; simpan 500 tetap di form, tulisan utuh |
| 07-02 | Ringkasan rekap 3223:262848, 276988 | Hitungan | Terisi 209, Belum Diisi 10, Tidak Mengisi 21 (jumlah 240) | Terisi 28, Belum Diisi 11, Tidak Mengisi 5 dari 39: yang tidak mengisi dihitung dua kali. Filter "Terisi" membuat rekap selalu 100% | Critical | `Journals.tsx:553` | Fixed | 28 / 6 / 5 dari 39 (72%); rekap selalu dihitung dari semua status |
| 07-03 | Tabel 3223:263090, 268462 | Kolom Aksi | Terlihat utuh di 1440 | Guru: tabel 1468 di kotak 1090, tombol Isi/Ubah/Unduh di luar layar; admin: Koreksi/Isi Manual di luar layar | High | `Journals.tsx:648` | Fixed | Kolom Aksi utuh: guru dan admin berakhir di x=1403, tabel 1130 |
| 07-04 | Guru pengganti 3223:268798, 275445, 268462 | Keterangan untuk guru yang menggantikan | "Guru Pengganti", "Menggantikan Agus Setiawan" | Guru3 melihat "Diisi oleh Guru Pengganti: Guru Tiga", namanya sendiri; detail berkata jurnal tanggung jawab orang lain | High | `Journals.tsx:741`, `JournalModals.tsx:95` | Fixed | Guru3: badge "Guru Pengganti"; detail "Menggantikan Guru Empat (Asal)" |
| 07-05 | Form 3223:265419, 265823, 266226, 266629, 272626, 273789, 272044, 272083, 272121 | Gagal simpan | Pesan per sebab; "Muat Ulang" untuk data basi, simpan nonaktif; jadwal tidak ditemukan/libur/hari depan punya tampilan sendiri | Satu pesan server untuk semua sebab, tanpa jalan keluar | High | `Journals.tsx:231` | Fixed | Data basi: "Muat Ulang", simpan nonaktif; tidak ditemukan/libur: tampilan sendiri; 422 admin: pesan di form |
| 07-06 | Form 3223:269184, 274664 | Lewat 23.59 | Isian terkunci, pesan batas waktu, "Salin Teks Draft", tombol Tutup | Pesan server, isian dan Simpan tetap aktif | High | `JournalModals.tsx:112` | Fixed | Isian terkunci, "Salin Teks Draft" (isi papan klip dicek), hanya tombol Tutup |
| 07-07 | Drill-down 3223:263427, 277225 | Badge di panel | Badge berwarna, angka terpisah | Badge tanpa gaya ("Terisi4"), karena CSS-nya hanya berlaku di dalam halaman | High | `reporting.css:343` | Fixed | Badge berwarna, angka terpisah |
| 07-08 | Drill-down 3223:263427 | Halaman di belakang | Tidak berubah; Esc menutup | Ringkasan dan tabel ikut tersaring ke satu guru (72% jadi 67%); Esc tidak menutup | Medium | `Journals.tsx:148` | Fixed | Data halaman tidak berubah; Esc menutup; 5 kartu per halaman |
| 07-09 | Export 3223:267687, 267233, 266985 | Rekap admin/waka | Langsung dari tombol, "Menyiapkan file…"; toast "Tidak ada data pada rentang ini untuk diekspor" | Membuka modal tanggal; tombol mati saat kosong | Medium | `Journals.tsx:349` | Fixed | Unduh langsung dari tombol sesuai rentang; tidak ada modal |
| 07-10 | Export guru 3223:269783, 272235, 275609 | Isian tanggal | Dua `DatePicker`; "Rentang tanggal tidak valid" di bawah isian | Input tanggal bawaan peramban (12/01/2026); gagal unduh hanya toast | Medium | `JournalModals.tsx:415` | Fixed | Dua `DatePicker`; galat rentang di bawah isian, tombol mati; gagal unduh tampil di modal |
| 07-11 | Tidak punya akses 3223:268333, 274625, 276854, 276893, 276921, 276960, 278849, 278889, 278928 | Teks | Menyebut siapa yang boleh | "Anda tidak memiliki izin untuk membuka halaman ini." | Low | `routes.tsx:13` | Fixed | Teks per halaman menyebut siapa yang boleh |
| 07-12 | Semua halaman 3223:262848 | Jarak antar bagian; isi kartu filter; label | 20; 12/16; tanpa label "Periode" | 16; 20; ada label "Periode" | Medium | `reporting.css:131`, `shared.tsx:76` | Fixed | 20; 12/16; label "Periode" hanya untuk pembaca layar |
| 07-13 | Kartu tabel 3223:262848, 263090, 268462 | Susunan | Tabel menempel ke tepi kartu, halaman di dalam kartu | Tabel berjarak 20 dari tepi, halaman di luar kartu | Medium | `Journals.tsx:575` | Fixed | Tabel lebar 1130 di kartu 1132, halaman di dalam kartu |
| 07-14 | Tab 3223:263090 | Bentuk | Dua tombol lepas, jarak 8 | Dua tombol di dalam satu kotak, jarak 4 | Low | `reporting.css:405` | Fixed | Dua tombol lepas, jarak 8 |
| 07-15 | Jam 3223:268462, 263427, 263813 | Format | 07.00–08.30 | 07:00–08:30 | Low | `Journals.tsx:674` | Fixed | 07.00–08.30 |
| 07-16 | Tabel guru 3223:268462 | Aksi | "Isi Jurnal" tombol utama; Ubah hanya ikon; "—" untuk Tidak Mengisi | Isi Jurnal tombol garis; Ubah dengan teks; Detail kosong untuk Tidak Mengisi | Low | `Journals.tsx:758` | Fixed | Sesuai Figma |
| 07-17 | Kosong 3223:268176, 268250, 274172 | Teks | "Belum ada data jurnal pada filter ini", cara memperbaiki; rekap tanpa kartu ringkasan | "Tidak ada jurnal pada rentang ini."; ringkasan 0% tetap tampil | Medium | `Journals.tsx:638` | Fixed | Teks sesuai; rekap kosong tanpa ringkasan |
| 07-18 | Validasi 3223:264607, 265016, 274244 | Teks | "Materi wajib diisi", "Deskripsi kegiatan wajib diisi", "Alasan koreksi wajib diisi untuk keperluan audit" | Kalimat berbeda; materi lebih dari 255 huruf baru ditolak server; validasi manual, bukan skema | Medium | `JournalModals.tsx:146` | Fixed | Skema Zod; 256 huruf ditolak sebelum kirim (0 permintaan tulis) |
| 07-19 | Modal 3223:263813, 270510 | Susunan | Tombol di bagian bawah bergaris; jarak isian 16; tanggal satu baris | Tombol ikut tergulung bersama isi; jarak 28; tanggal pecah dua baris | Medium | `JournalModals.tsx:269` | Fixed | Tombol di footer `Modal`; jarak 16; tanggal satu baris |
| 07-20 | Detail 3223:273007, 273397 | Terkunci lewat hari | "Sudah tidak dapat diubah (lewat hari pengisian)" | Tidak tampil untuk jurnal yang sudah terisi | Medium | `JournalModals.tsx:323` | Fixed | Banner tampil |
| 07-21 | Pemberitahuan di modal 3223:263813, 271652 | Komponen | Alert | Kotak buatan sendiri, menduplikasi `Alert` | Medium | `JournalModals.tsx:186` | Fixed | Memakai `Alert`; strip abu-abu tetap lokal karena `Alert` tidak punya varian itu |
| 07-22 | M Riwayat 3223:275141 | Susunan | Kartu per jurnal | Tabel digeser ke samping, hanya 3 kolom terlihat | High | `Journals.tsx:646` | Fixed | Kartu per jurnal di bawah 768 |
| 07-23 | Draft 3223:270887, 275953 | Koneksi terputus | Pesan draft lokal, dikirim ulang otomatis | Dilempar ke `/error/500`; tertulis "akan disinkronkan" padahal tidak ada pengiriman ulang | High | `JournalModals.tsx:271` | Closed | Keputusan user: guru menekan Simpan sendiri. Pesan tidak menjanjikan kirim otomatis; setelah online lagi 0 permintaan tulis; isian tetap ada setelah halaman dimuat ulang |
| 07-24 | M Filter dan form 3223:275264, 275905, 276059 | Bentuk | Lembar filter dari bawah; form satu halaman penuh dengan tombol menempel di bawah | Filter tampil langsung; form memakai `Modal` di tengah layar | Low | `Journals.tsx:391` | Fixed | HP: tombol "Filter" dengan lembar bawah; form dan detail satu halaman penuh, "Batal" 104x48 dan "Simpan" 242x48 menempel di bawah (sama dengan Figma). Desktop tetap modal |
| 07-25 | Jadwal Mengajar 3223:268373, 275040, 275098 | Tombol "Isi Jurnal" | Membuka form jadwal itu; nonaktif untuk hari depan | Hanya membuka daftar jurnal | Medium | `src/features/schedule/pages/TeachingSchedulePage.tsx:101` | Fixed | Membuka form jadwal itu (Kamis, 10.34–11.14, X Uji 1); hari depan nonaktif dengan keterangan "Jurnal baru dapat diisi pada hari pelaksanaan jadwal" |
| 07-26 | Struktur kode | sop-react | Logika di hook | `Journals.tsx` 712 baris: state, panggilan API, dan simpan di halaman | Low | `Journals.tsx` | Fixed | Halaman tanpa state/API; logika di hook, API di service |

## C. Perubahan kode

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | Tiga halaman jurnal masuk daftar halaman dengan galat di tempat; `journals` masuk daftar tulis. Hanya baris regex; blok "error:returnTo" milik pihak lain tidak disentuh | 07-01, 07-23 |
| `src/features/reporting/Journals.tsx` | Ditulis ulang, hanya menyusun tampilan | 07-08, 07-09, 07-12, 07-13, 07-17, 07-26 |
| `src/features/reporting/JournalModals.tsx` | Dihapus, dipecah ke `components/` | 07-26 |
| `src/features/reporting/components/` (baru, 10 file) | Badge, aksi, tabel/kartu, rekap, panel samping, filter, dan modal isi/detail/export | 07-03 s.d. 07-10, 07-15, 07-16, 07-19 s.d. 07-22 |
| `src/features/reporting/hooks/` (baru, 3 file) | Data dan filter, simpan dan draft, export | 07-02, 07-05, 07-06, 07-08, 07-09, 07-23, 07-26 |
| `src/features/reporting/schemas/journalSchema.ts` (baru) | Validasi Zod untuk guru dan admin | 07-18 |
| `src/features/reporting/services/journalService.ts` (baru) | Panggilan API jurnal | 07-26 |
| `src/features/reporting/utils/journal.ts` (baru) | Format tanggal/jam, status, hitungan | 07-02, 07-15 |
| `src/features/reporting/journalData.ts` | Tipe `Named` ditambah `user_id` | 07-04 |
| `src/features/reporting/reporting.css` | Gaya jurnal disesuaikan, gaya mati dihapus | 07-03, 07-07, 07-12 s.d. 07-14, 07-19, 07-22 |
| `src/features/reporting/routes.tsx` | Teks "Tidak Punya Akses" per halaman | 07-11 |
| `components/JournalDialog.tsx` (baru), `JournalFormModal`, `JournalDetailModal` | Satu wadah: modal di desktop, halaman penuh di HP. Isian dan simpan tetap satu hook | 07-24 |
| `components/JournalFilterSheet.tsx` (baru), `JournalToolbar`, `ReportFilter.tsx`, `Journals.tsx`, `utils/journal.ts` | Filter HP memakai `FilterSheet` | 07-24 |
| `hooks/useJournals.ts` | Filter HP; membuka form dari Jadwal Mengajar | 07-24, 07-25 |
| `src/hooks/useMediaQuery.ts` (baru) | Mengenali layar HP | 07-24 |
| `src/features/schedule/`: `TeachingSchedulePage`, `TeachingGrid`, `TeachingDayList`, `teachingService`, `interface/schedule` | Tombol "Isi Jurnal" membawa jadwalnya; nonaktif untuk hari depan | 07-25 |
| `components/JournalExportModal.tsx` | Catatan "diproses di latar belakang" dihapus | Pertanyaan 6 |
| `src/components/ui/Modal/Modal.css` (izin user) | Ukuran sm 400, md 560, lg 720 berlaku. Sebelumnya `.modal-dialog` Bootstrap (500) menang karena dimuat sesudahnya | Pertanyaan 5 |

## D. Kepatuhan

- Di `src/components/` hanya `Modal.css` yang diubah, dengan izin user. `src/styles/` tidak diubah. Tidak ada dependensi baru.
- Page tanpa state, API, atau validasi. Nomor halaman panel samping disimpan di komponennya (state tampilan).

## E. Regresi

- Type-check 13 galat, sama dengan sebelumnya; tidak ada dari kode section ini. Lint tidak bertambah (67 baris peringatan, baseline 68). Build berhasil.
- 1440: semua state jurnal untuk 8 akun uji. 390: state utama saja. Tanpa galat halaman; satu pesan konsol berasal dari putus koneksi yang disengaja.
- `/rekap-terpadu` dan `/rekap` (memakai CSS yang sama) terbuka normal pada keadaan awal.
- Unduh PDF jurnal dan export Excel rekap dicoba terhadap backend uji. Semua simpan memakai respons tiruan.

## Yang belum dicek

- Simpan sungguhan ke backend uji (dilarang mengubah data uji).
- `/rekap-terpadu` dan `/rekap` setelah rentang dipilih (tabel terisi).
- Teks materi yang sangat panjang di tabel; lebar antara 390 dan 1440.
- Respons "jadwal belum dimulai" (hari depan) di form guru; teks tombol "Menyiapkan file…" saat unduh berjalan.
- Isi file Excel hasil export. Tidak ada tes otomatis yang ditambahkan karena proyek belum punya perangkat tes.

## Pertanyaan untuk user

Semua sudah dijawab.

1. Draft tidak dikirim otomatis; guru menekan Simpan. (07-23)
2. HP mengikuti Figma. (07-24)
3. "Isi Jurnal" langsung membuka form jadwalnya. (07-25)
4. Filter "Belum Diisi" dan "Tidak Mengisi Jurnal": menunggu backend, dicatat di `audit/KEKURANGAN-BE.md` nomor 9.
5. Lebar `Modal` diperbaiki. Diukur di 1440: sm 400, md 560, lg 720 (sebelumnya md 500). Di 390 semuanya 350, tidak berubah.
6. Catatan export dihapus.
