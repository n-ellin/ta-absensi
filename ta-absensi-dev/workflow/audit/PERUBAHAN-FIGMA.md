# Perubahan desain Figma, 27 Des 2026

File TA XII, page "website", mengikuti PRD revisi. Jumlah: 189 frame diubah, 33 frame baru.

## Epic 01 · Authentication & Account

### Semua role, bagian Lupa Kata Sandi (Step 1 Surel → Step 2 Verifikasi → Step 3 Sandi Baru)

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E1-70 · Verifikasi kode otp - default · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-71 · Verifikasi kode otp - aktif · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-72 · Verifikasi kode otp - setengah diisi · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-73 · Verifikasi kode otp - full ke isi · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-74 · Verifikasi kode otp · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-75 · Verifikasi kode otp · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-76 · Verifikasi kode - kode verifikasi tidak valid · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-77 · Verifikasi kode otp · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-78 · Verifikasi kode otp · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-79 · Verifikasi kode otp · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-80 · Verifikasi kode otp · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-83 · otp - default (Mobile) · Mobile | "6 digit" menjadi "6 karakter" |
| Diubah | E1-84 · verifikasi kode - kode verifikasi tidak valid (Mobile) · Mobile | "6 digit" menjadi "6 karakter" |
| Diubah | E1-85 · otp - kedaluwarsa (Mobile) · Mobile | "6 digit" menjadi "6 karakter" |
| Diubah | E1-86 · otp - batas percobaan habis (Mobile) · Mobile | "6 digit" menjadi "6 karakter" |

### Semua role, bagian Ganti Kata Sandi

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E1-107 · ganti sandi - tahap 1 · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-110 · ganti sandi - tahap 2 otp · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-110b · ganti sandi - tahap 2 kode verifikasi tidak valid · Desktop | "6 digit" menjadi "6 karakter" |
| Diubah | E1-113 · ganti sandi - tahap 1 (Mobile) · Mobile | "6 digit" menjadi "6 karakter" |
| Diubah | E1-115 · ganti sandi - tahap 2 otp (Mobile) · Mobile | "6 digit" menjadi "6 karakter" |
| Diubah | E1-115b · ganti sandi - tahap 2 kode verifikasi tidak valid (Mobile) · Mobile | "6 digit" menjadi "6 karakter" |

### Semua role, bagian Logout & Sesi Berakhir

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E1-123 · logout - gagal menghubungi server (TIDAK DIPAKAI, diganti E1-130) · Desktop | Hanya nama frame: ditandai TIDAK DIPAKAI |
| Diubah | E1-127 · logout - gagal menghubungi server (TIDAK DIPAKAI, diganti E1-131) (Mobile) · Mobile | Hanya nama frame: ditandai TIDAK DIPAKAI |
| Baru | E1-130 · login - peringatan logout, server tidak dapat dihubungi · Desktop | Halaman login dengan peringatan bahwa sesi di server mungkin masih aktif |
| Baru | E1-131 · login - peringatan logout, server tidak dapat dihubungi (Mobile) · Mobile | Halaman login dengan peringatan bahwa sesi di server mungkin masih aktif |

## Epic 03 · Master Data Management

### Admin

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E3-50 · tambah tahun ajaran - default · Desktop | Isian "Awal Semester 2" |
| Diubah | E3-51 · tambah tahun ajaran - dropdown terbuka · Desktop | Isian "Awal Semester 2" |
| Diubah | E3-52 · tambah tahun ajaran - nonaktif · Desktop | Isian "Awal Semester 2" |
| Diubah | E3-53 · tambah tahun ajaran - error nama & semester wajib · Desktop | Isian "Awal Semester 2" |
| Diubah | E3-54 · tambah tahun ajaran - error nama sudah terdaftar (409) · Desktop | Isian "Awal Semester 2" |
| Diubah | E3-55 · ubah tahun ajaran - default · Desktop | Isian "Awal Semester 2" dan keterangan "Pindah ke Semester 2 hanya lewat Migrasi Tahun Ajaran" |
| Diubah | E3-56 · ubah tahun ajaran - error data usang · Desktop | Isian "Awal Semester 2" dan keterangan "Pindah ke Semester 2 hanya lewat Migrasi Tahun Ajaran" |
| Baru | E3-142 · ubah tahun ajaran - kembali ke Semester 1 (alasan wajib) · Desktop | Isian "Alasan" wajib saat semester dikembalikan dari 2 ke 1 |

## Epic 04 · Schedule Management

### Admin

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E4-01 · Import Download Template · Desktop | Semester 1 berakhir 3 Jan 2027 (layer tersembunyi, tampilan tetap) |
| Diubah | E4-02 · Import Download Template - gagal mengunduh template · Desktop | Semester 1 berakhir 3 Jan 2027 (layer tersembunyi, tampilan tetap) |
| Diubah | E4-Err-01 · Import — TA Aktif / End Date Belum Diatur · Desktop | Peringatan meminta tanggal awal Semester 2 dan tanggal selesai |

## Epic 05 · Student Attendance

### Admin

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E5-13 · Surat yang Diunggah — Admin — default · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-14 · Surat yang Diunggah — Admin — preview · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-15 · Surat yang Diunggah — Admin — empty · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Baru | E5-236 · Riwayat Dispensasi — Admin — default · Desktop | Halaman lihat-saja: status, tanggal, lama, pengaju, surat tugas |
| Baru | E5-237 · Riwayat Dispensasi — Admin — empty · Desktop | Halaman lihat-saja: status, tanggal, lama, pengaju, surat tugas |

### Waka Kesiswaan

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E5-24 · Surat yang Diunggah — Waka Kesiswaan — default · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-25 · Surat yang Diunggah — Waka Kesiswaan — preview · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-26 · Surat yang Diunggah — Waka Kesiswaan — empty · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Baru | E5-238 · Riwayat Dispensasi — Waka Kesiswaan — default · Desktop | Halaman lihat-saja: status, tanggal, lama, pengaju, surat tugas |

### Guru Mata Pelajaran

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E5-30 · Form Ceklis Guru (web) — kosong · Desktop | Penanda "Dispensasi menunggu persetujuan" dan "Ada surat pulang" |
| Diubah | E5-31 · Form Ceklis Guru (web responsif, mobile) — kosong · Mobile | Penanda "Dispensasi menunggu persetujuan" dan "Ada surat pulang" |
| Diubah | E5-34 · Form Ceklis Guru (web) — terisi · Desktop | Contoh status Dispensasi dengan penanda "Otomatis dari dispensasi disetujui" |
| Diubah | E5-35 · Form Ceklis Guru (web responsif, mobile) — terisi · Mobile | Contoh status Dispensasi dengan penanda "Otomatis dari dispensasi disetujui" |
| Diubah | E5-61 · Surat yang Diunggah — Guru — default · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-62 · Surat yang Diunggah — Guru (web responsif, mobile) — default · Mobile | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-63 · Surat yang Diunggah — Guru — preview · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-64 · Surat yang Diunggah — Guru (web responsif, mobile) — preview · Mobile | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-65 · Surat yang Diunggah — Guru — empty · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-66 · Surat yang Diunggah — Guru (web responsif, mobile) — empty · Mobile | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Baru | E5-239 · Riwayat Dispensasi — Guru — default · Desktop | Halaman lihat-saja: status, tanggal, lama, pengaju, surat tugas |
| Baru | E5-240 · Riwayat Dispensasi — Guru (web responsif, mobile) — default · Mobile | Halaman lihat-saja: status, tanggal, lama, pengaju, surat tugas |

### Siswa Inti

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E5-82 · Unggah Surat (Siswa Inti, web) — default · Desktop | Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus |
| Diubah | E5-83 · Unggah Surat (Siswa Inti, web responsif, mobile) — default · Mobile | Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus |
| Diubah | E5-84 · Unggah Surat (Siswa Inti, web) — galat · Desktop | Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus |
| Diubah | E5-85 · Unggah Surat (Siswa Inti, web responsif, mobile) — galat · Mobile | Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus |
| Diubah | E5-86 · Unggah Surat (Siswa Inti, web) — kelas · Desktop | Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus |
| Diubah | E5-87 · Unggah Surat (Siswa Inti, web responsif, mobile) — kelas · Mobile | Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus |
| Diubah | E5-88 · Unggah Surat (Siswa Inti, web) — sukses · Desktop | Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus |
| Diubah | E5-89 · Unggah Surat (Siswa Inti, web responsif, mobile) — sukses · Mobile | Judul "Unggah Surat Pulang", isian "Jam pulang", pilihan jenis surat dihapus |
| Diubah | E5-90 · Ajukan Izin/Sakit (Siswa Inti, web) — default · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-91 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — default · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-92 · Ajukan Izin/Sakit (Siswa Inti, web) — terisi · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-93 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — terisi · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-94 · Ajukan Izin/Sakit (Siswa Inti, web) — galat · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-95 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — galat · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-96 · Ajukan Izin/Sakit (Siswa Inti, web) — bukti · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-97 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — bukti · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-98 · Ajukan Izin/Sakit (Siswa Inti, web) — telat · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-99 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — telat · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-114 · Menu laci — Siswa Inti (web responsif, mobile) · Mobile | Menu "Ajukan Dispensasi" ditambah |
| Diubah | E5-117 · Ajukan Izin/Sakit (Siswa Inti, web) — ajukan ulang · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-118 · Ajukan Izin/Sakit (Siswa Inti, web) — validasi kosong · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-121 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — ajukan ulang · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-122 · Ajukan Izin/Sakit (Siswa Inti, web responsif, mobile) — validasi kosong · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Baru | E5-241 · Ajukan Dispensasi (Siswa Inti, web) — default · Desktop | Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat |
| Baru | E5-242 · Ajukan Dispensasi (Siswa Inti, web) — terisi · Desktop | Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat |
| Baru | E5-243 · Ajukan Dispensasi (Siswa Inti, web) — galat · Desktop | Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat |
| Baru | E5-244 · Ajukan Dispensasi (Siswa Inti, web) — lewat batas · Desktop | Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat |
| Baru | E5-245 · Ajukan Dispensasi (Siswa Inti, web responsif, mobile) — default · Mobile | Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat |
| Baru | E5-246 · Ajukan Dispensasi (Siswa Inti, web responsif, mobile) — terisi · Mobile | Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat |
| Baru | E5-247 · Ajukan Dispensasi (Siswa Inti, web responsif, mobile) — galat · Mobile | Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat |
| Baru | E5-248 · Ajukan Dispensasi (Siswa Inti, web responsif, mobile) — lewat batas · Mobile | Form dispensasi: siswa, tanggal mulai-selesai, sehari penuh/jam tertentu, keperluan, surat tugas, riwayat |

### Siswa

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E5-129 · Ajukan Izin/Sakit (Siswa, web) — default · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-130 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — default · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-131 · Ajukan Izin/Sakit (Siswa, web) — terisi · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-132 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — terisi · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-133 · Ajukan Izin/Sakit (Siswa, web) — galat · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-134 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — galat · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-135 · Ajukan Izin/Sakit (Siswa, web) — bukti · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-136 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — bukti · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-137 · Ajukan Izin/Sakit (Siswa, web) — telat · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-138 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — telat · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-156 · Ajukan Izin/Sakit (Siswa, web) — ajukan ulang · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-157 · Ajukan Izin/Sakit (Siswa, web) — validasi kosong · Desktop | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-160 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — ajukan ulang · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Diubah | E5-161 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — validasi kosong · Mobile | Tanggal pengajuan dan pilihan sehari penuh/jam tertentu |
| Baru | E5-249 · Ajukan Izin/Sakit (Siswa, web) — jam tertentu · Desktop | Contoh izin 1 hari untuk jam tertentu |
| Baru | E5-250 · Ajukan Izin/Sakit (Siswa, web responsif, mobile) — jam tertentu · Mobile | Contoh izin 1 hari untuk jam tertentu |
| Baru | E5-251 · Dispensasi Saya (Siswa, web) — default · Desktop | Halaman status dispensasi milik siswa |
| Baru | E5-252 · Dispensasi Saya (Siswa, web responsif, mobile) — default · Mobile | Halaman status dispensasi milik siswa |

### Waka Kurikulum

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E5-171 · Surat yang Diunggah — Waka Kurikulum — default · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-172 · Surat yang Diunggah — Waka Kurikulum — preview · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-173 · Surat yang Diunggah — Waka Kurikulum — empty · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Baru | E5-253 · Riwayat Dispensasi — Waka Kurikulum — default · Desktop | Halaman lihat-saja: status, tanggal, lama, pengaju, surat tugas |

### Wali Kelas

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E5-198 · Tinjau Pengajuan Izin/Sakit (web) — default · Desktop | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-199 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — default · Mobile | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-200 · Tinjau Pengajuan Izin/Sakit (web) — setujui · Desktop | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-201 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — setujui · Mobile | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-202 · Tinjau Pengajuan Izin/Sakit (web) — tolak · Desktop | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-203 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — tolak · Mobile | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-204 · Tinjau Pengajuan Izin/Sakit (web) — empty · Desktop | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-205 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — empty · Mobile | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-206 · Tinjau Pengajuan Izin/Sakit (web) — race · Desktop | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-207 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — race · Mobile | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-208 · Tinjau Pengajuan Izin/Sakit (web) — notfound · Desktop | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-209 · Tinjau Pengajuan Izin/Sakit (web responsif, mobile) — notfound · Mobile | Judul "Tinjau Pengajuan" dan tab Izin/Sakit | Dispensasi |
| Diubah | E5-217 · Surat yang Diunggah — Wali Kelas — default · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-218 · Surat yang Diunggah — Wali Kelas (web responsif, mobile) — default · Mobile | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-219 · Surat yang Diunggah — Wali Kelas — preview · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-220 · Surat yang Diunggah — Wali Kelas (web responsif, mobile) — preview · Mobile | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-221 · Surat yang Diunggah — Wali Kelas — empty · Desktop | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Diubah | E5-222 · Surat yang Diunggah — Wali Kelas (web responsif, mobile) — empty · Mobile | Khusus surat pulang, jam pulang ditampilkan, jenis surat dihapus |
| Baru | E5-254 · Tinjau Dispensasi (web) — default · Desktop | Tab Dispensasi: tinjau, setujui, tolak |
| Baru | E5-255 · Tinjau Dispensasi (web) — setujui · Desktop | Tab Dispensasi: tinjau, setujui, tolak |
| Baru | E5-256 · Tinjau Dispensasi (web) — tolak · Desktop | Tab Dispensasi: tinjau, setujui, tolak |
| Baru | E5-257 · Tinjau Dispensasi (web) — empty · Desktop | Tab Dispensasi: tinjau, setujui, tolak |
| Baru | E5-258 · Tinjau Dispensasi (web responsif, mobile) — default · Mobile | Tab Dispensasi: tinjau, setujui, tolak |
| Baru | E5-259 · Tinjau Dispensasi (web responsif, mobile) — setujui · Mobile | Tab Dispensasi: tinjau, setujui, tolak |
| Baru | E5-260 · Tinjau Dispensasi (web responsif, mobile) — tolak · Mobile | Tab Dispensasi: tinjau, setujui, tolak |
| Baru | E5-261 · Tinjau Dispensasi (web responsif, mobile) — empty · Mobile | Tab Dispensasi: tinjau, setujui, tolak |

## Epic 08 · School Activity Attendance

### Admin

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E8-01 · Absensi Kegiatan Sekolah — Admin — default · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-02 · Absensi Kegiatan Sekolah — Admin — lihat daftar peserta · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-03 · Absensi Kegiatan Sekolah — Admin — rentang tanggal tidak valid · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-07 · Absensi Kegiatan Sekolah — Admin — modal default · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-08 · Absensi Kegiatan Sekolah — Admin — modal terisi · Desktop | Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas" |
| Diubah | E8-09 · Absensi Kegiatan Sekolah — Admin — modal error alasan wajib · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-10 · Absensi Kegiatan Sekolah — Admin — modal data diubah pihak lain · Desktop | Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas" |
| Diubah | E8-11 · Absensi Kegiatan Sekolah — Admin — modal loading · Desktop | Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas" |
| Diubah | E8-12 · Absensi Kegiatan Sekolah — Admin — modal data tidak ditemukan · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-13 · Absensi Kegiatan Sekolah — Admin — file tersimpan · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-14 · Absensi Kegiatan Sekolah — Admin — proses asinkron · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-15 · Absensi Kegiatan Sekolah — Admin — tidak ada data · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-17 · Absensi Kegiatan Sekolah — Admin — modal input absensi (belum diabsen) · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-18 · Absensi Kegiatan Sekolah — Admin — koreksi sukses · Desktop | Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas" |
| Diubah | E8-19 · Absensi Kegiatan Sekolah — Admin — input absensi sukses · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Baru | E8-95 · Absensi Kegiatan Sekolah — Admin — daftar peserta kegiatan lama (Belum tercatat) · Desktop | Bagian "Belum tercatat" untuk siswa yang terlewat |

### Waka Kesiswaan

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E8-20 · Absensi Kegiatan Sekolah — Waka Kesiswaan — default · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-21 · Absensi Kegiatan Sekolah — Waka Kesiswaan — lihat daftar peserta · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-22 · Absensi Kegiatan Sekolah — Waka Kesiswaan — rentang tanggal tidak valid · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-26 · Absensi Kegiatan Sekolah — Waka Kesiswaan — file tersimpan · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-27 · Absensi Kegiatan Sekolah — Waka Kesiswaan — proses asinkron · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-28 · Absensi Kegiatan Sekolah — Waka Kesiswaan — tidak ada data · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Baru | E8-96 · Absensi Kegiatan Sekolah — Waka Kesiswaan — daftar peserta kegiatan lama (Belum tercatat) · Desktop | Bagian "Belum tercatat" untuk siswa yang terlewat |

### Waka Kurikulum

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E8-36 · Absensi Kegiatan Sekolah — Waka Kurikulum — default · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-37 · Absensi Kegiatan Sekolah — Waka Kurikulum — lihat daftar peserta · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-38 · Absensi Kegiatan Sekolah — Waka Kurikulum — rentang tanggal tidak valid · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-42 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal default · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-43 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal terisi · Desktop | Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas" |
| Diubah | E8-44 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal error alasan wajib · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-45 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal data diubah pihak lain · Desktop | Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas" |
| Diubah | E8-46 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal loading · Desktop | Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas" |
| Diubah | E8-47 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal data tidak ditemukan · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-48 · Absensi Kegiatan Sekolah — Waka Kurikulum — file tersimpan · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-49 · Absensi Kegiatan Sekolah — Waka Kurikulum — proses asinkron · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-50 · Absensi Kegiatan Sekolah — Waka Kurikulum — tidak ada data · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-51 · Absensi Kegiatan Sekolah — Waka Kurikulum — modal input absensi (belum diabsen) · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Diubah | E8-52 · Absensi Kegiatan Sekolah — Waka Kurikulum — koreksi sukses · Desktop | Contoh baris "Otomatis dari Dispensasi"; alasan contoh menjadi "sesuai surat tugas" |
| Diubah | E8-53 · Absensi Kegiatan Sekolah — Waka Kurikulum — input absensi sukses · Desktop | Contoh baris "Otomatis dari Dispensasi" |
| Baru | E8-97 · Absensi Kegiatan Sekolah — Waka Kurikulum — daftar peserta kegiatan lama (Belum tercatat) · Desktop | Bagian "Belum tercatat" untuk siswa yang terlewat |

### Wali Kelas

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E8-59 · Form Absensi Kegiatan — Wali Kelas (web) — kosong · Desktop | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-61 · Form Absensi Kegiatan — Wali Kelas (web) —- terisi · Desktop | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-62 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — terisi · Mobile | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-63 · Form Absensi Kegiatan — Wali Kelas (web) — sync · Desktop | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-64 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — sync · Mobile | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-66 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — loading · Mobile | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-68 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — sukses · Mobile | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-91 · Form Absensi Kegiatan — Wali Kelas (web) — data bentrok (409) · Desktop | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-92 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — data bentrok (409) · Mobile | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-93 · Form Absensi Kegiatan — Wali Kelas (web) — catatan lebih dari 255 karakter · Desktop | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |
| Diubah | E8-94 · Form Absensi Kegiatan — Wali Kelas (web responsif, mobile) — catatan lebih dari 255 karakter · Mobile | Contoh status Dispensasi dengan penanda "Dari Dispensasi Disetujui" |

## Epic 09 · Homeroom Management

### Wali Kelas

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E9-57 · Kelas Saya — Wali Kelas — Siswa Inti — Dialog konfirmasi cabut posisi · Desktop | Hak akses menjadi "generate QR, unggah surat pulang, dan ajukan dispensasi" |
| Diubah | E9-80 · Kelas Saya — Wali Kelas (mobile) — Siswa Inti — Konfirmasi cabut posisi · Mobile | Hak akses menjadi "generate QR, unggah surat pulang, dan ajukan dispensasi" |

## Epic 10 · Academic Year Migration

### Waka Kurikulum

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E10-13 · Migrasi Tahun Ajaran — Waka Kurikulum — Semester 1 aktif — default · Desktop | Kolom "Awal Semester 2" di status tahun ajaran |
| Diubah | E10-14 · Migrasi Tahun Ajaran — Waka Kurikulum — Semester 2 aktif — default · Desktop | Kolom "Awal Semester 2" di status tahun ajaran |
| Diubah | E10-15 · Migrasi Tahun Ajaran — Waka Kurikulum — Semester 1 aktif — belum pernah migrasi · Desktop | Kolom "Awal Semester 2" di status tahun ajaran |
| Diubah | E10-23 · 10.06 Semester 2 — normal · Desktop | Isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru |
| Diubah | E10-24 · 10.07 Semester 2 — cooldown · Desktop | Isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru |
| Diubah | E10-25 · 10.08 Semester 2 — digabung dan nama manual · Desktop | Isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru |
| Diubah | E10-26 · 10.09 Semester 2 — galat nama kelas · Desktop | Isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru |
| Diubah | E10-27 · 10.10 Semester 2 — nama tahun ajaran manual dan galat · Desktop | Isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru |
| Diubah | E10-40 · 10.32 Semester 2 — isian lengkap, tombol aktif · Desktop | Isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru |
| Diubah | E10-41 · 10.33 Semester 2 — cooldown dicentang, tombol aktif · Desktop | Isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru |
| Diubah | E10-42 · 10.34 Semester 2 — galat cooldown · Desktop | Isian tanggal mulai, awal Semester 2, dan tanggal selesai tahun ajaran baru |
| Baru | E10-52 · 10.39 Koneksi terputus — periksa riwayat sebelum mencoba lagi · Desktop | Koneksi putus: arahkan ke Riwayat Migrasi sebelum mencoba lagi |

## Epic 12 · Notification

### Admin

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E12-13 · 12.25 Komponen — Varian kartu 13 jenis · Desktop | Kartu Dispensasi Disetujui dan Ditolak ditambah (11 menjadi 13 jenis) |

### Siswa Inti

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E12-58 · 12.17 Siswa Inti Web — Lihat Semua · Desktop | Contoh notifikasi "Dispensasi Ditolak" |
| Diubah | E12-59 · 12.29 Siswa Inti Mobile — Layar penuh notifikasi · Mobile | Contoh notifikasi "Dispensasi Ditolak" |
| Diubah | E12-66 · 12.73 Siswa Inti Mobile — Semua dibaca · Mobile | Contoh notifikasi "Dispensasi Ditolak" |

### Siswa

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E12-69 · 12.19 Siswa Web — Lihat Semua · Desktop | Contoh notifikasi "Dispensasi Disetujui" |
| Diubah | E12-70 · 12.28 Siswa Mobile — Layar penuh notifikasi · Mobile | Contoh notifikasi "Dispensasi Disetujui" |
| Diubah | E12-77 · 12.71 Siswa Mobile — Semua dibaca · Mobile | Contoh notifikasi "Dispensasi Disetujui" |

## Epic 13 · Activity Log

### Admin

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E13-06 · Log Aktivitas — Admin — filter aktif (pengguna, tipe, tanggal) · Desktop | Contoh log "Menyetujui dispensasi" |

## Epic 14 · Dashboard

### Siswa Inti

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E14-15 · Dashboard — Siswa Inti — Generate QR aktif · Desktop | Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi" |
| Diubah | E14-16 · Dashboard — Siswa Inti — Generate QR tidak dirender (tanpa jam berjalan) · Desktop | Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi" |
| Diubah | E14-17 · Dashboard — Siswa Inti — hari libur · Desktop | Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi" |
| Diubah | E14-18 · Dashboard — Siswa Inti — loading (skeleton per kartu) · Desktop | Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi" |

### Wali Kelas

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E14-28 · Dashboard — Wali Kelas — default · Desktop | Contoh pengajuan dispensasi di "Perlu Ditinjau" |
| Diubah | E14-29 · Dashboard — Wali Kelas — hari libur (kegiatan wajib tetap tampil) · Desktop | Contoh pengajuan dispensasi di "Perlu Ditinjau" |

### Mobile

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E14-39 · Dashboard (Mobile) — Siswa Inti — Generate QR aktif · Mobile | Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi" |
| Diubah | E14-40 · Dashboard (Mobile) — Siswa Inti — Generate QR tidak dirender · Mobile | Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi" |
| Diubah | E14-41 · Dashboard (Mobile) — Siswa Inti — hari libur · Mobile | Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi" |
| Diubah | E14-42 · Dashboard (Mobile) — Siswa Inti — loading (skeleton per kartu) · Mobile | Pintasan dipisah: "Unggah Surat Pulang" dan "Ajukan Dispensasi" |
| Diubah | E14-43 · Dashboard (Mobile) — Wali Kelas — default · Mobile | Contoh pengajuan dispensasi di "Perlu Ditinjau" |
| Diubah | E14-44 · Dashboard (Mobile) — Wali Kelas — hari libur (kegiatan wajib tetap tampil) · Mobile | Contoh pengajuan dispensasi di "Perlu Ditinjau" |

### Multi-Role

| Status | Nama frame | Perubahan |
|---|---|---|
| Diubah | E14-55 · Multi-role — Wali Kelas + Guru Mapel (desktop, tanpa switcher) · Desktop | Contoh pengajuan dispensasi di "Perlu Ditinjau" |
| Diubah | E14-59 · Multi-role (Mobile) — Wali Kelas + Guru Mapel · Mobile | Contoh pengajuan dispensasi di "Perlu Ditinjau" |


## Tambahan 27 Des 2026: catat absensi lewat 7 hari (6 frame baru)

| Status | Epic / section | Nama frame | Isi |
|---|---|---|---|
| Baru | Epic 4 / admin | E4-37 · daftar jadwal - catat absensi lewat 7 hari - admin · Desktop | Tombol "Catat absensi" di baris jadwal pelajaran |
| Baru | Epic 4 / waka kurikulum | E4-38 · daftar jadwal - catat absensi lewat 7 hari - waka kurikulum · Desktop | Sama seperti E4-37 |
| Baru | Epic 5 / admin | E5-262 · Catat Absensi Lewat 7 Hari — Admin — default · Desktop | Peringatan, kolom Alasan wajib, dan ceklis |
| Baru | Epic 5 / admin | E5-263 · Catat Absensi Lewat 7 Hari — Admin — alasan wajib diisi · Desktop | Galat "Alasan wajib diisi" |
| Baru | Epic 5 / waka kurikulum | E5-264 · Catat Absensi Lewat 7 Hari — Waka Kurikulum — default · Desktop | Sama seperti E5-262 |
| Baru | Epic 5 / waka kurikulum | E5-265 · Catat Absensi Lewat 7 Hari — Waka Kurikulum — alasan wajib diisi · Desktop | Sama seperti E5-263 |
