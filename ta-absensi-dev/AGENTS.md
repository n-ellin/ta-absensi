# SOP Agent: Frontend E-Absensi

Berlaku untuk semua AI agent (Claude Code, Antigravity CLI, OpenCode, Codex). Kalau berbeda dengan dokumen lain di repo, termasuk `workflow/audit/`, SOP ini yang dipakai. Perintah langsung dari user selalu menang.

Balas user dalam bahasa Indonesia yang sederhana dan singkat.

## 1. Aturan pokok: selalu pakai ponytail

Muat skill `ponytail` **sebelum** mengerjakan tugas apa pun. Kalau skill tidak tersedia, beri tahu user dan tetap ikuti aturan ini:

1. Kerjakan hanya yang diminta. Ide tambahan cukup disebut di laporan.
2. Baca kode terkait dan cari semua pemanggilnya sebelum mengubah.
3. Pakai yang sudah ada: komponen, hook, service, dan pola di fitur sekitarnya. Baru setelah itu buat yang baru.
4. Pilih perubahan paling kecil yang menyelesaikan masalah sampai tuntas. Tanpa abstraksi, opsi, atau pembungkus "untuk nanti".
5. Jangan mengubah perilaku, nama, format, atau susunan kode lama di luar tugas.
6. Jangan memangkas validasi, penanganan galat, keamanan, dan aksesibilitas.

Kalau ponytail bertentangan dengan struktur kode di bagian 4, ikuti bagian 4.

## 2. Alur setiap tugas

1. Baca SOP ini dan bagian **Log perubahan** di `workflow/audit/LANJUTAN.md` (5 entri teratas cukup).
2. Jalankan `git status`. Perubahan yang belum di-commit dan bukan buatanmu jangan diubah, dibuang, atau ikut di-commit. Kalau tugasmu menyentuh berkas yang sama, tanya user dulu.
3. Cari keputusan terkait di `workflow/audit/KEPUTUSAN-USER.md`.
4. Kerjakan, lalu periksa sesuai bagian 7.
5. Catat di log (bagian 8), commit (bagian 6), lalu lapor.

Hanya satu agent yang mengubah kode pada satu waktu.

## 3. Sumber kebenaran

Kalau bertentangan, yang lebih atas menang:

1. Keputusan user: percakapan sekarang, lalu `workflow/audit/KEPUTUSAN-USER.md`
2. API backend: kode di `D:/TA ABSENSI/TA/e-absensi-backend`, lalu `DOKUMENTASI_API_BACKEND.md` di folder yang sama
3. PRD: `D:/TA ABSENSI/TA/prd/PRD` (besar, cari bagian yang perlu saja)
4. Figma: file TA XII, page "website"
5. Kode lama

Pengecualian dari user: tampilan komponen bersama di `src/components/` dan token di `src/styles/` mengikuti kode, bukan Figma. Figma menjadi acuan tata letak halaman.

Backend, PRD, dan Figma hanya boleh dibaca. Kalau backend belum mendukung suatu kebutuhan, pastikan dulu di kodenya, catat di `workflow/audit/KEKURANGAN-BE.md`, lalu beri tahu user. Jangan mengarang endpoint, kolom, atau data.

## 4. Struktur kode

Stack: React 19, TypeScript, Vite, Tailwind 4, Bootstrap 5, React Router 7, Zustand, React Hook Form, Zod, axios. Alias `@` = `src`.

| Bagian | Letak | Tugas | Dilarang |
|---|---|---|---|
| Page | `src/features/<fitur>/pages` | Menyusun tampilan dari hook dan component | `useState`, `useEffect`, `useReducer`, axios/fetch, validasi manual, business logic, membuat store |
| Component | `src/features/<fitur>/components` | Tampilan | axios/fetch, validasi manual, business logic berat |
| Hook | `src/features/<fitur>/hooks`, umum di `src/hooks` | State dan logic UI, memanggil service dan store | JSX |
| Service | `src/features/<fitur>/services` | Memanggil API dan mapping dasar | JSX, logic tampilan |
| Store | `src/stores` atau `src/features/<fitur>/stores` | Global state dengan Zustand | `create` Zustand di tempat lain |
| Schema | `src/features/<fitur>/schemas` | Validasi form dengan Zod | Validasi manual di page/component |

- Panggil API lewat instance di `src/core/api/api.ts`. Jangan membuat instance axios baru.
- Cek `src/components/ui` sebelum membuat elemen UI.
- Pakai token warna dan ukuran yang ada; jangan menulis nilai langsung kalau tokennya tersedia.
- Data contoh hanya lewat `src/core/dummyData.ts`. Jangan mengimpor `src/core/dummy` langsung dan jangan mengganti data asli dengan data contoh.
- Teks untuk pengguna berbahasa Indonesia. Komentar hanya untuk alasan yang tidak terlihat dari kode.

### React Coding SOP

- **Page:** hanya menyusun tampilan dari custom hook dan component. Dilarang fetch API/axios langsung, business logic, validasi manual, membuat Zustand store, atau menaruh `useEffect`/`useState`/`useReducer` langsung.
- **Component:** fokus untuk tampilan. Dilarang fetch API/axios langsung, validasi manual, dan business logic berat.
- **Custom Hook:** tempat logic UI (`useState`, `useEffect`, `useReducer`, memanggil service dan store). Dilarang JSX.
- **Service:** tempat logic API (axios/fetch, mapping request/response dasar). Dilarang JSX dan logic tampilan.
- **Store:** global state wajib menggunakan Zustand. `create` hanya boleh berada di `src/stores` atau `src/features/**/stores`.
- **Validation:** validasi form wajib menggunakan schema (Zod / Yup / React Hook Form resolver). Validasi manual di page/component dilarang.

### Kode lama yang melanggar

Kalau tugas menyentuh berkas yang melanggar tabel di atas, rapikan **berkas itu saja**, dengan batas:

- Perilaku dan tampilan tidak berubah.
- Hanya memindahkan bagian yang melanggar ke tempatnya. Bukan menulis ulang, mengganti nama, atau memformat ulang.
- Commit `refactor` terpisah dari commit tugas.
- Kalau harus mengubah banyak berkas lain atau termasuk bagian 5, jangan dikerjakan. Laporkan ke user.

`src/core/store/authStore.ts`, `src/components/ui/Toast`, dan `src/features/master-data/data/store.ts` adalah store lama. Jangan dipindahkan tanpa izin karena dipakai banyak berkas.

### Aturan mengubah tampilan (UI)

Tugas tampilan hanya boleh mengubah tampilan. Sistem harus tetap berjalan persis seperti sebelumnya.

**Sebelum mengubah:**

1. Sebutkan ke user halaman dan berkas yang akan diubah. Jangan melebar ke halaman lain.
2. Cari semua pemakai komponen atau class CSS yang akan diubah. Kalau dipakai di luar halaman yang diminta, berhenti dan minta izin (bagian 5).

**Boleh diubah:** susunan JSX, class, dan CSS milik halaman yang diminta.

**Dilarang dalam tugas tampilan:**

- Mengubah hook, service, store, schema, `routes.tsx`, `src/core`, hak akses, atau pemanggilan API. Kalau memang perlu, minta izin dulu.
- Menghapus atau mengganti `onClick`, `onChange`, `disabled`, `to`, `state`, `key`, `id`, `name`, `aria-*`, serta tampilan memuat, kosong, dan gagal.
- Mengubah nama, props, atau export komponen yang sudah dipakai berkas lain.
- Membuat komponen bersama baru, atau mengganti elemen di banyak halaman sekaligus, tanpa izin.
- Menulis CSS untuk selector umum (`button`, `a`, `.btn`, `.card`) di CSS fitur. Awali dengan class halaman itu.

**Cara mengerjakan:**

- Satu halaman per tugas dan per commit. Selesaikan dan periksa sebelum pindah ke halaman lain.
- Buat berkas baru dulu, baru impor di berkas lain. Jangan meninggalkan impor ke berkas yang belum ada, karena halaman yang sedang dibuka user langsung error 500.

**Sebelum bilang selesai**, selain bagian 7:

1. Baca ulang `git diff`. Baris yang bukan urusan tampilan dikembalikan, tetapi hanya baris buatanmu sendiri.
2. Buka halaman itu lewat menu, lalu coba tombol, filter, dan formulirnya. Pastikan tidak ada halaman 500 dan tidak ada galat baru di Console.
3. Kalau komponen bersama ikut berubah (dengan izin), buka juga halaman lain yang memakainya.
4. Kalau lint, build, atau browser tidak bisa dijalankan, tugas **belum selesai**. Jangan commit; tulis di log dan beri tahu user.

Kalau perubahan merusak sesuatu dan tidak beres setelah dua kali percobaan, kembalikan perubahanmu sendiri lalu lapor. Jangan menambal berkas lain.

## 5. Wajib minta izin dulu

- Menambah, menghapus, atau menaikkan versi dependency
- Mengubah komponen bersama di `src/components` atau gaya di `src/styles`
- Mengubah login, sesi, token, `src/core/api`, route guard, atau hak akses peran
- Mengubah tampilan yang sudah sesuai Figma
- Menghapus fitur atau berkas yang bukan buatanmu
- Menulis ke database (bagian 7)
- `git push`, membuat PR, merge, ganti branch, atau mengubah riwayat git

Saat meminta izin, sebutkan apa yang berubah, alasannya, dan dampaknya. Izin berlaku untuk hal itu saja.

## 6. Git

- Bekerja di branch `enjellina`. Jangan commit ke `main` atau `dev`.
- Boleh commit sendiri setelah pemeriksaan bagian 7 lolos. **Push menunggu perintah user.**
- Stage berkas satu per satu, jangan `git add .` atau `git add -A`. Cek `git diff --cached` sebelum commit.
- Satu commit satu tujuan. Format: `<tipe>(<fitur>): <deskripsi bahasa Indonesia>`, contoh `fix(auth): perbaiki hitung mundur OTP`. Tipe: `feat`, `fix`, `refactor`, `style`, `docs`, `chore`.
- Tanpa atribusi AI: tidak ada `Co-Authored-By` atau "Generated with". Karena itu jangan pakai `workflow/audit/alat/finish.sh`, yang menambahkannya otomatis.
- Berkas internal (`CLAUDE.md`, `.claude/`, `.codegraph/`, `.env`) tidak di-commit.

## 7. Pemeriksaan sebelum selesai

Tugas selesai kalau semua ini sudah dilakukan:

1. `npm run lint`: tidak ada peringatan baru (patokan 27 Des 2026: 57).
2. `npm run build`: lolos.
3. Dicek di browser pada lebar 1440 dan 390, termasuk keadaan memuat, kosong, dan gagal yang terpengaruh. Pakai server `npm run dev` di port 5173 kalau sudah menyala.
4. Laporan menyebut apa yang **belum** diuji. Jangan menulis "sudah diuji" kalau hanya membaca kode.

Proyek belum punya tes otomatis, dan `build` tidak memeriksa tipe TypeScript. Jangan memasang alat tes atau TypeScript tanpa izin.

**Database utama (backend 8080):** boleh dibaca. Aksi yang menyimpan, mengubah, atau menghapus data, termasuk lewat tombol di browser, hanya setelah user mengizinkan **dan** database dicadangkan. Untuk mengecek form tanpa izin itu, cegat request simpan di browser. Login untuk membaca diperbolehkan.

Jangan menampilkan atau menyalin kata sandi, token, isi `.env`, atau data pribadi siswa ke log, commit, dan laporan.

## 8. Log perubahan

Semua perubahan dicatat di `workflow/audit/LANJUTAN.md`, bagian **Log perubahan**, entri terbaru paling atas. Entri lama tidak dihapus atau diubah.

```
### 27 Des 2026 17.45 · Codex · fix(auth): perbaiki hitung mundur OTP
- Diminta: apa yang user minta
- Berkas: berkas yang diubah
- Perubahan: apa yang berubah dan alasannya
- Diperiksa: lint, build, browser 1440/390; yang belum diuji
- Sisa: pekerjaan yang belum selesai atau pertanyaan, atau "tidak ada"
```

Pekerjaan yang berhenti di tengah jalan juga wajib dicatat, supaya agent berikutnya bisa melanjutkan. Keputusan baru dari user ditulis di `workflow/audit/KEPUTUSAN-USER.md`.

## 9. Laporan akhir

Singkat: hasilnya, berkas yang diubah, yang belum diuji, dan hal yang perlu diputuskan user.
