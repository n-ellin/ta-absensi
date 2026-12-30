# Section 09 · Manajemen Wali Kelas dan Kelas

- Mode: `full`. Subsection 09.1 s.d. 09.7, 83 frame. FE `localhost:5173`, backend uji `localhost:8081`.
- Figma dibaca lewat `localfig` (page "website"): teks 67 frame manajemen, undang siswa, siswa inti, dan akses ditolak; ukuran 4 frame utama; gambar 20 frame. Frame memuat (E9-02, 34, 93, 51, 70-an) dan tab Anggota tidak dibuka satu per satu.
- Semua permintaan tulis dicegat di browser; tidak ada data uji yang diubah.
- **Keputusan user:** `/kelas` mengikuti section 03, termasuk kolom Posisi dan ringkasan "Siswa Inti terisi". Bedanya dengan section 09 (judul "Kelas" di atas tab, isi tab Anggota, state halaman kelas, nama kelas sebagai judul) adalah **ikut section 03**, bukan temuan.

## A. Status

| Subsection | Completeness | Visual | Function | Open findings |
|---|---|---|---|---|
| 09.1 waka kesiswaan | Complete | Minor | Working | - |
| 09.2 guru mata pelajaran | Complete | Minor | Working | - (kartu akses ditolak: pertanyaan 6 section 03) |
| 09.3 siswa inti | Complete | Ikut section 03 | Working | - |
| 09.4 siswa | Complete | Ikut section 03 | Working | - |
| 09.5 waka kurikulum | Complete | Minor | Working | - |
| 09.6 wali kelas | Complete | Minor | Working | 09-12 |
| 09.7 admin | Complete | Minor | Working | - |

## B. Temuan

Path relatif ke `src/features/homeroom/`. "M" = 390.

| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |
|---|---|---|---|---|---|---|---|---|
| 09-01 | Manajemen gagal memuat 3223:325016, 313587, 316077 | State gagal | Pesan di tabel + "Coba lagi" | Pengguna dilempar ke `/error/500` | High | `src/core/api/api.ts:59` | Fixed | Pesan di tempat tabel + "Coba lagi", halaman tidak berpindah (admin, waka kesiswaan) |
| 09-02 | Simpan gagal karena server (manajemen, undang, siswa inti) | Alur | Pesan di tempatnya | Pengguna dilempar ke `/error/500`, pilihan hilang | High | `src/core/api/api.ts:61` | Fixed | Tetap di halaman: pesan di modal (pilihan utuh) atau toast |
| 09-03 | Modal wali kelas 3223:322153, 323114 | Calon | Semua akun staf aktif | Hanya yang punya profil guru; backend menerima semua akun staf. Akun dicari dengan `g.id === id` atau `g.userId === id`, jadi ID profil bisa tertukar dengan ID akun orang lain | High | `views/Management.tsx:50`, `services/homeroomService.ts:51` | Fixed | Calon dari `GET /users` (staf aktif); "waka" menemukan akun waka tanpa profil guru; yang dikirim selalu ID akun |
| 09-04 | Modal siswa inti 3223:316604, 316806 | Calon | Hanya anggota yang belum memegang posisi | Pemegang posisi lain ikut tampil lalu ditolak | Medium | `components/Officers.tsx:19` | Fixed | Hanya anggota aktif tanpa posisi |
| 09-05 | Tabel kosong 3223:323024, 313330, 315822 | Isi | "Tidak ada kelas yang cocok dengan filter ini" + "Atur ulang filter" | "Kelas tidak ditemukan", tanpa tombol | Medium | `views/Management.tsx:97` | Fixed | Teks sama; "Atur ulang filter" mengembalikan 6 baris. Kepala tabel tidak ikut tampil |
| 09-06 | Filter dan jarak 3223:322443, 313113 | Padding; antar field; antar blok; teks | 12/16; 16; 20; "(Tidak Aktif)"; "Tahun Ajaran" untuk waka | 14; 12; 16; tahun lama tanpa keterangan; "TA" untuk semua | Low | `homeroom.css:47`, `views/Management.tsx:80` | Fixed | 12/16; 16; 20; "(Tidak Aktif)"; "Tahun Ajaran" untuk waka |
| 09-07 | Tahun ajaran lama 3223:324585 | Tanda dan tombol | "TA Tidak Aktif — Hanya Baca" per baris; tombol bergembok; penjelasan | Hanya "Hanya lihat" di judul; ikon pensil; penjelasan umum | Medium | `views/Management.tsx:67` | Fixed | Tanda per baris, tombol bergembok, penjelasan saat disorot (data tahun lama tiruan) |
| 09-08 | Belum Ditugaskan 3223:321888 | Ikon | Tanda seru | Tidak ada | Low | `views/Management.tsx:62` | Fixed | Ada |
| 09-09 | Modal tetapkan/ubah 3223:322153, 322443, 323716 | Isi | "Tetapkan Wali Kelas — X"; kotak pemegang dengan surel; label "Wali Kelas baru"; petunjuk; pilihan tampil di isian; ikon hapus | "Wali Kelas: X"; satu baris nama; "Akun staf"; tanpa petunjuk; pilihan di kotak terpisah | Medium | `components/AssignmentDialog.tsx:47` | Fixed | Isi sama dengan Figma |
| 09-10 | Modal akun sudah jadi wali 3223:325106, 325657 | Pesan gagal | Di bawah isian, menyebut kelasnya | Toast di belakang latar modal, hampir tidak terbaca (M: tertutup modal); modal tertahan di konfirmasi | High | `hooks/useHomeroom.ts:16` | Fixed | Di bawah isian: "Akun ini sudah menjadi Wali Kelas di kelas aktif X Uji 2"; pilihan tetap ada. Akun nonaktif juga di sini, bukan toast |
| 09-11 | Konfirmasi 3223:324020, 324302, 317224, 317413 | Judul, isi, tombol | Menjelaskan akses yang hilang; "Ya, Ganti Wali Kelas", "Ya, Hapus Penugasan" | "Ganti Wali Kelas: X?"; tidak menyebut hilangnya akses | Medium | `components/AssignmentDialog.tsx:53` | Fixed | Teks sama dengan Figma |
| 09-12 | Toast 3223:325955, 326226, 326498, 319118, 319230, 319410, 319589, 318074, 318203, 318459, 318639, 325400 | Teks | Menyebut nama, posisi, dan notifikasi; pesan gagal per sebab | "Ketua Kelas berhasil diubah."; pesan server apa adanya | Medium | `hooks/useHomeroom.ts:14`, `views/Classroom.tsx:50` | Partial | Teks sama, kecuali ganti dan cabut posisi tidak menyebut pemegang lama diberi notifikasi, karena backend tidak mengirimnya (KEKURANGAN-BE 13) |
| 09-13 | Undang siswa 3223:316372; M 319895 | State awal | "Cari siswa untuk diundang" + penjelasan | Kosong | Medium | `views/Classroom.tsx:113` | Fixed | Teks dan ikon sama |
| 09-14 | Undang siswa 3223:317749, 317807, 318332; M 320436, 320640, 321010 | Tidak ditemukan, memuat, gagal | Teks khusus; kerangka tabel; pesan + "Coba lagi" | "Siswa tidak ditemukan"; "Mencari siswa…"; satu baris teks | Medium | `views/Classroom.tsx:119` | Fixed | Teks sama; memuat memakai `ui/StateBox` |
| 09-15 | Undang siswa 3223:318999; M 321275 | Teks; kartu HP | "Cari nama, NISN, atau surel siswa"; menyebut notifikasi. M: tombol di kanan nama | Tanpa surel (backend sudah bisa) dan notifikasi; M: tombol di bawah, kartu 142 | Low | `views/Classroom.tsx:116` | Fixed | Teks sama. M: tombol di kanan nama, kartu 82 |
| 09-16 | Siswa Inti 3223:316434; M 319940 | Kartu ringkasan | Nama kelas, tahun ajaran, jumlah anggota, terisi, lengkap/belum | Tidak ada, hanya di tab Anggota | High | `views/Classroom.tsx:123` | Fixed | Kartu 1132x78,5 (Figma 81); jarak ke bawah 20. M: baris label dan nilai |
| 09-17 | Kartu posisi 3223:316434; M 319940 | Tata letak | Ikon berkotak; padding 20; tombol berjarak 8; avatar kosong. M: tanpa kotak abu, ikon tombol, dan "Posisi Siswa Inti"; padding 14; jarak 12 | Ikon polos; 18; 10; teks saja. M: sama seperti desktop | Low | `components/Officers.tsx:23`, `homeroom.css:44` | Fixed | Ikon 36 (`md-icon-box`), padding 20, jarak 8. M: 14, 12, tanpa kotak abu dan ikon tombol. |
| 09-18 | Tidak punya akses 3223:313680, 319767; M 313719 | Teks | Menyebut siapa yang boleh | "Anda tidak memiliki izin untuk membuka halaman ini." | Low | `routes.tsx:8` | Fixed | Teks menyebut siapa yang boleh |
| 09-19 | Modal HP 3223:321408, 320168 | Tombol | Bertumpuk selebar layar, tombol utama di atas | Berdampingan | Low | `homeroom.css:108` | Fixed | Bertumpuk, tombol utama di atas |
| 09-20 | Modal penugasan | Komponen | - | `<dialog>` lokal, padahal ada `ui/Modal` | Medium | `components/AssignmentDialog.tsx:44` | Keputusan user | Web: modal di tengah (520x347, jarak atas dan bawah 423,5). HP: dari bawah (390x451, menempel ke tepi bawah). Sudah begitu, kode tidak diubah |
| 09-21 | Jejak halaman 3223:321888, 316434 | Teks | "Data master › Kelas"; "Kelas › Siswa inti" | "Manajemen Wali Kelas"; "Kelas" | Low | `src/core/config/navigation.ts:428` | Keputusan user | Ikut pola aplikasi, bukan Figma. Sudah sama, tidak diubah: "Manajemen Wali Kelas" dan "Kelas" (sebelum = sesudah) |

Nomor baris adalah posisi sebelum perbaikan. Judul kolom huruf besar dan letak kolom Aksi mengikuti tabel bersama, jadi bukan temuan.

## C. Perubahan kode

Path relatif ke `src/features/homeroom/` kecuali ditulis lengkap.

| File | Change | Reason |
|---|---|---|
| `src/core/api/api.ts` | `manajemen-wali-kelas` masuk daftar halaman yang menampilkan gagal sendiri; tulis ke `/classes` dari halaman ini dan `/kelas` juga | 09-01, 09-02 |
| `services/homeroomService.ts` | Cari akun staf aktif; kirim ID akun; pesan per kode galat; tanda data basi; surel wali | 09-02, 03, 10, 12 |
| `hooks/useHomeroom.ts` | Pencarian calon, teks berhasil, data basi menutup modal dan memuat ulang, galat lain tetap di modal | 09-03, 10, 12 |
| `types/homeroom.ts` | Bentuk data penugasan mengikuti isi modal baru | 09-09 |
| `components/AssignmentDialog.tsx` | Isi modal, konfirmasi, pesan gagal di bawah isian | 09-09, 10, 11 |
| `components/Officers.tsx` | Kartu ringkasan, ikon berkotak, avatar kosong, calon tanpa posisi | 09-04, 16, 17 |
| `components/Shared.tsx` | `Notice` (kosong/gagal) dan `Completeness` (lengkap/belum), khusus fitur ini | 09-01, 05, 13, 14, 16 |
| `views/Management.tsx` | Gagal, kosong, tahun lama, label filter | 09-01, 05 s.d. 08 |
| `views/Classroom.tsx` | Tab Undang Siswa dan Siswa Inti; tab Anggota tidak berubah | 09-12 s.d. 16 |
| `homeroom.css` | Jarak dan tampilan HP | 09-06, 15 s.d. 17, 19 |
| `routes.tsx` | Teks akses ditolak | 09-18 |
| - | Tidak ada perubahan kode untuk keputusan user 24 Des | 09-20, 09-21 |

Tidak ada file di `src/components/` dan `src/styles/` yang diubah. Berkas `homeroom` tidak dipakai komponen fitur lain.

## D. Kepatuhan

| Rule (sop-react / reusable component) | File | Pass / Fail | Note |
|---|---|---|---|
| API hanya di service | `services/homeroomService.ts` | Pass | Pencarian staf memakai `accountService` yang sudah ada |
| Logika UI di hook | `hooks/useHomeroom.ts` | Pass | |
| Page tanpa state/effect | `views/Management.tsx`, `views/Classroom.tsx` | Fail (lama) | State sudah ada di view sebelum section ini; tidak dipindah |
| Pakai komponen bersama | `components/AssignmentDialog.tsx` | Fail (lama) | `<dialog>` lokal, dipertahankan karena `ui/Modal` belum bisa muncul dari bawah di HP (keputusan user 09-20) |
| Tanpa dependency baru | - | Pass | |

## E. Regresi

| Pemeriksaan | Hasil |
|---|---|
| Build | Lulus (keluaran ke folder sementara) |
| Type-check | 13 galat, sama dengan baseline; tidak ada di berkas section ini |
| Lint | 69 peringatan, sama dengan baseline |
| Console | Tidak ada galat baru |
| Tab Anggota `/kelas` | Posisi, ukuran, dan teks sama dengan sebelum perubahan di 1440 dan 390 (wali1, siswa.a) |
| Render ulang | 1440 semua peran; 390 admin, wali, siswa; tanpa geser horizontal |

Belum dicek:

- Simpan sungguhan ke backend (semua permintaan tulis dicegat dan dijawab tiruan).
- Tahun ajaran lama dengan data asli (data uji hanya punya satu tahun; memakai respons tiruan).
- Akun demo tanpa server.
- Frame memuat dan tab Anggota section 09 tidak dibandingkan lewat gambar.
- Tidak ada tes otomatis, karena project tidak punya cara menjalankannya.

## Pertanyaan untuk user

1. **Modal penugasan (09-20).** Ditutup. Keputusan user: di web modal di tengah, di HP dari bawah. Diukur di 1440 dan 390, sudah begitu.
2. **Jejak halaman (09-21).** Ditutup. Keputusan user: samakan dengan halaman sebelumnya. Polanya: teks menu sidebar, pemisah "›", induk hanya ditulis kalau menunya punya induk ("Data Master › Kelas", "Jadwal › Daftar Jadwal"), tanpa tautan. Menu yang berdiri sendiri hanya menulis namanya ("Manajemen Akun", "Kegiatan Sekolah"), dan kedua halaman section 09 sudah begitu.
