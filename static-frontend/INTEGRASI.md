# Integrasi Frontend E-Absensi dengan Backend

Frontend statis di folder `static-frontend` sekarang memakai API backend
`https://github.com/chrizz111-gz/e-absensi-backend.git`. Data akun tidak lagi
diambil dari `localStorage`/data contoh.

## File baru / yang diubah

| File | Fungsi |
| --- | --- |
| `config.js` | Alamat backend (`API_BASE_URL`). Ubah di sini bila backend tidak berjalan di `http://localhost:8080`. |
| `api.js` | API client terpusat: login, refresh token, envelope `{success, code, message, data}`, CRUD user, dan error `ApiError`. |
| `login.html` + `login.js` | Halaman masuk Admin. Menyimpan access/refresh token di `localStorage`. |
| `index.html` | Pengalihan otomatis ke `login.html`. |
| `beranda.js` | Daftar akun dari `GET /api/v1/users` (pagination, pencarian, filter peran/status/arsip). |
| `tambahakun.js` | Tambah akun staf lewat `POST /api/v1/users`. |
| `detailakun.js` | Detail, aktif/nonaktif, kelola peran, dan hapus akun lewat API. |
| `ubahakun.js` | Ubah profil lewat `PATCH /api/v1/users/{id}` dengan optimistic locking. |

> `dataakun.js` sudah tidak dimuat lagi oleh halaman mana pun. File lama
> dibiarkan agar tidak merusak apa pun, tetapi boleh dihapus.

## 1. Siapkan backend

```powershell
git clone https://github.com/chrizz111-gz/e-absensi-backend.git
cd e-absensi-backend
Copy-Item .env.example .env
./scripts/gen-secrets.ps1
```

Sesuaikan `.env` dengan database PostgreSQL yang dipakai:

```ini
DB_USER=postgres
DB_PASSWORD=password_database_anda
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=absensi
DB_SSLMODE=disable
APP_PORT=8080
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

> **Penting:** jangan biarkan `DB_PASSWORD` kosong. Driver PostgreSQL
> menggabungkan DSN `password= dbname=...`; nilai kosong dapat membuat nama
> database tidak terbaca dan backend malah terhubung ke database default.

Jalankan migrasi dari repo skema database (`https://github.com/Akyrr/absensi.git`,
folder `sql/`), lalu:

```powershell
go run .
```

Cek backend:

```powershell
Invoke-RestMethod http://localhost:8080/api/status
```

## 2. Buat Admin pertama

Backend tidak menyediakan seed akun Admin. Buat satu akun Admin lewat `psql`
(memerlukan extension `pgcrypto` untuk hash bcrypt):

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (name, email, password_hash, is_active)
VALUES (
  'Admin Sekolah',
  'admin@sekolah.sch.id',
  crypt('Admin#12345', gen_salt('bf', 10)),
  true
);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.email = 'admin@sekolah.sch.id' AND r.name = 'admin';
```

Ganti surel dan kata sandi sebelum dipakai di lingkungan nyata.

## 3. Jalankan frontend

Frontend harus dibuka lewat HTTP, bukan `file://`, agar `fetch`, CORS, dan
`localStorage` berjalan normal. Contoh memakai Node:

```powershell
npx serve "static-frontend" -l 5173
```

Atau server statis apa pun (Live Server, Nginx, GitHub Pages) selama origin-nya
terdaftar di `CORS_ALLOWED_ORIGINS` backend. Buka:

```
http://localhost:5173/login.html
```

Masuk dengan akun Admin yang dibuat pada langkah 2.

## 4. Pemetaan endpoint

| Aksi frontend | Endpoint backend |
| --- | --- |
| Login | `POST /api/v1/auth/login` |
| Perpanjang sesi | `POST /api/v1/auth/refresh` |
| Logout | `POST /api/v1/auth/logout` |
| Daftar akun | `GET /api/v1/users?page=&limit=&q=&role[]=&status=&include_archived=` |
| Detail akun | `GET /api/v1/users/{id}` |
| Tambah staf | `POST /api/v1/users` |
| Ubah profil | `PATCH /api/v1/users/{id}` |
| Aktif/nonaktif | `PATCH /api/v1/users/{id}/status` |
| Ganti peran | `PUT /api/v1/users/{id}/roles` |
| Hapus akun | `DELETE /api/v1/users/{id}` |
| Daftar peran | `GET /api/v1/roles` |

Peran dikirim sebagai **nama role** (`admin`, `waka_kurikulum`,
`waka_kesiswaan`, `guru_mapel`, `wali_kelas`, `siswa_inti`, `siswa`), bukan ID.
Label tampilan tetap memakai teks Indonesia yang sudah ada.

## 5. Perilaku yang perlu diketahui

- Access token berlaku 15 menit. `api.js` otomatis mencoba refresh sekali saat
  menerima `401 AUTH_TOKEN_EXPIRED`, lalu mengarahkan ke login bila gagal.
- Refresh token berotasi: token baru selalu disimpan dan token lama dicabut.
- Alasan nonaktif yang diterima backend: `graduated` (hanya siswa),
  `transferred`, dan `other`. UI menampilkan label `Lulus`,
  `Keluar / Mutasi`, dan `Lainnya`.
- `PATCH /users/{id}` memakai `updated_at` untuk optimistic locking. Bila data
  sudah berubah, backend mengembalikan `409 STALE_DATA` dan halaman menampilkan
  tombol **Muat Ulang**.
- Akun siswa tidak dapat diubah/dihapus lewat halaman manajemen akun
  (`422 ACCOUNT_TYPE_NOT_EDITABLE`). Kelola lewat Data Master Siswa.
- Admin tidak dapat menonaktifkan/menghapus akunnya sendiri, dan sistem
  melindungi Admin aktif terakhir.
- Akun yang memiliki riwayat data tidak dapat dihapus
  (`409 ACCOUNT_HAS_HISTORY`); UI menawarkan nonaktifkan sebagai gantinya.

## 6. Troubleshooting

| Gejala | Penyebab umum |
| --- | --- |
| `Tidak dapat terhubung ke server` | Backend belum berjalan, port salah, atau `config.js` belum disesuaikan. |
| CORS error di console | Origin frontend belum ada di `CORS_ALLOWED_ORIGINS`; restart backend setelah mengubah `.env`. |
| Login selalu `401` | Akun belum punya `password_hash`, atau kata sandi salah. |
| `relation "users" does not exist` | Migrasi belum dijalankan, atau backend terhubung ke database lain (lihat catatan `DB_PASSWORD` di atas). |
| `403` saat membuka daftar akun | Akun login bukan role `admin`. |
| Token terus expired | Jam server/komputer tidak sinkron, atau refresh token lama dipakai ulang. |
