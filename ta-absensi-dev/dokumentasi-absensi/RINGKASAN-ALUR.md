# Ringkasan alur dokumentasi E-Absensi

File ini merangkum hubungan antar file di folder `dokumentasi-absensi/` dan alur aplikasi yang mereka gambarkan. Rincian teknis tetap mengacu ke masing-masing file sumber.

## Alur antar file

```mermaid
flowchart LR
    P[PROGRESS-DOKUMEN.md] --> F[FITUR-DAN-HAK-AKSES.md]
    F --> A[FLOW-APLIKASI.md]
    F --> T[TESTING-PLAN.md]
    A --> T
    T --> C[CHECKLIST-TESTING.md]
```

| File | Peran | Isi utama |
|---|---|---|
| [PROGRESS-DOKUMEN.md](PROGRESS-DOKUMEN.md) | Rencana dan progres | Inventaris 32 file PRD, rencana lima putaran (1–4 ☑, putaran 5 pengujian manual ☐), catatan sinkronisasi FE. |
| [FITUR-DAN-HAK-AKSES.md](FITUR-DAN-HAK-AKSES.md) | Sumber tunggal fitur | 82 fitur E01–E14 dengan ID tetap (`E01-F01`…), hak akses per role, layar FE, urutan data, matriks role × epic, area rawan bug, hasil penelusuran FE, pertanyaan terbuka. |
| [FLOW-APLIKASI.md](FLOW-APLIKASI.md) | Alur end-to-end | Diturunkan dari file fitur: 11 tahap berdiagram Mermaid + uraian bernomor (§1–§11), alur per peran (§12), alur rinci per fitur (§13). |
| [TESTING-PLAN.md](TESTING-PLAN.md) | Kasus uji manual | Diturunkan dari file fitur dan alur: pembagian kerja Enjellina/Ema, urutan uji (A), 92 kasus per epic (B), 7 skenario lintas fitur (C), data uji (D), area rawan bug (E), regresi tambahan. |
| [CHECKLIST-TESTING.md](CHECKLIST-TESTING.md) | Lembar centang | 104 checkbox (`- [ ]`) 1:1 dari `TESTING-PLAN.md` untuk dicentang saat eksekusi uji manual. |

## Alur aplikasi

Ketergantungan antar epic:

```mermaid
flowchart LR
    E01 --> E02 --> E03 --> E09 --> E04 --> E14
    E14 --> E06 --> E05 --> E07
    E14 --> E08
    E05 --> E08
    E08 --> E11
    E07 --> E11
    E12 -. mendampingi .-> E11
    E13 -. mencatat .-> E11
    E11 --> E10
    E10 -. ulang persiapan .-> E03
```

- **E01** menyediakan sesi, **E02** akun staf, **E03** data master, **E09** keanggotaan kelas, **E04** jadwal.
- Dari **E14** (Dashboard), slot pelajaran menghubungkan **E06** (kehadiran guru) → **E05** (ceklis siswa) serta **E07** (jurnal); slot kegiatan menghubungkan **E04** dan keputusan izin **E05** ke **E08**.
- **E11** merekap hasil, **E12** menyampaikan notifikasi dan **E13** mencatat aktivitas sepanjang alur, **E10** menutup periode lalu mengembalikan sekolah ke persiapan kelas dan jadwal.

### Sebelas tahap di FLOW-APLIKASI.md

1. Masuk, registrasi, dan pemulihan akses (OTP) — E01.
2. Menyiapkan staf dan data master — E02, E03.
3. Membentuk kelas, wali, dan pengurus sebelum kegiatan harian — E09.
4. Menerbitkan jadwal semester — E04.
5. Membuka pekerjaan hari ini — E14.
6. Memproses izin sebelum memeriksa kehadiran — E05.
7. Slot pelajaran: konfirmasi guru dan ceklis siswa — E06 → E05.
8. Menutup catatan mengajar — E07.
9. Slot kegiatan: menggantikan alur pelajaran — E08.
10. Merekap, mengunduh, dan menelusuri hasil — E11, E12, E13.
11. Pergantian periode dan kembali ke persiapan — E10.

### Konvensi bersama

- `⚠` selisih atau bukti FE parsial; `❌` langkah yang belum tersedia pada layar terkait.
- Status uji manual masih `☐` (belum dijalankan); nilai proses otomatis dari hasil yang terlihat oleh pengguna.
