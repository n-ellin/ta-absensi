# E-Absensi — Panduan Instalasi Lokal

Instalasi ini menyambungkan **frontend `TA_Brian_Laravel.zip`** ke **backend**
[`chrizz111-gz/e-absensi-backend`](https://github.com/chrizz111-gz/e-absensi-backend)
**tanpa mengubah satu baris pun kode backend** (hanya file konfigurasi `.env`).

## Alamat & akun

| Layanan | Alamat |
|---|---|
| Frontend | http://localhost:8000 |
| Backend / health check | http://localhost:8080/api/status |
| Database | PostgreSQL 18 di `127.0.0.1:5432`, database `absensi` |

Login admin:

```
Email    : admin@sekolah.sch.id
Username : admin
Password : Admin123!
```

## Cara menjalankan

1. Klik dua kali **`start-e-absensi.bat`** (menjalankan PostgreSQL, backend, dan frontend).
2. Buka http://localhost:8000 dan login.
3. Untuk menghentikan semuanya, klik dua kali **`stop-e-absensi.bat`**.

Bila hanya ingin memakai PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-e-absensi.ps1
powershell -ExecutionPolicy Bypass -File .\stop-e-absensi.ps1
```

## Struktur folder

```
D:\e-absensi\
├── e-absensi-backend\     # hasil clone repo GitHub (kode TIDAK diubah)
│   └── .env               # konfigurasi lokal: DB, JWT, CORS
├── e-absensi-frontend\    # isi TA_Brian_Laravel.zip (views, public, routes)
├── database\              # repo skema DB (sql migrasi + dump)
├── serve-frontend.js      # server statis untuk halaman frontend
├── start-e-absensi.ps1 / .bat
├── stop-e-absensi.ps1 / .bat
└── README-SETUP.md
```

Runtime (Go, PostgreSQL, data DB, build, log) sengaja diletakkan di
`D:\e-absensi-runtime` karena drive C hanya tersisa sedikit ruang.

## Yang dipasang

- **Go 1.27.4** (portable) → build backend `e-absensi-backend`.
- **PostgreSQL 18.7** (portable) → cluster di `D:\e-absensi-runtime\pgdata`.
- **Database `absensi`** → restore `database\dump\absensi.dump` (skema + seed
  terbaru), lalu migrasi `database\sql\002`–`035` dijalankan berurutan.
- **Akun admin** dibuat langsung di database (bcrypt) karena repo tidak menyertakan seed akun.

## Konfigurasi sambungan

- `e-absensi-frontend/public/config.js` sudah menunjuk ke
  `http://localhost:8080` (tidak diubah).
- Backend diizinkan menerima request dari frontend lewat `.env`:
  `CORS_ALLOWED_ORIGINS=http://localhost:8000,http://127.0.0.1:8000`
- `.env` backend memakai kredensial database sesuai `.env.example`
  (`TAabsensi` / `rpl1buatabsensi` / `absensi`).

## Catatan frontend

Paket `TA_Brian_Laravel.zip` hanya berisi `routes/`, `resources/views/`, dan
`public/` — tanpa kerangka Laravel (`composer.json`, `artisan`, `vendor`).
Karena semua view-nya adalah HTML murni tanpa sintaks Blade, frontend disajikan
oleh `serve-frontend.js` (Node.js): `.html` dipetakan ke file view yang sesuai
dan aset diambil dari `public/`. Semua URL, tautan, CSS, dan JavaScript tetap
sama persis seperti aslinya. Jadi PHP/Composer tidak diperlukan.

Bila nanti ingin menjalankan versi Laravel penuh, ikuti `e-absensi-frontend/PETUNJUK.md`
dan arahkan origin `http://localhost:8000` ke `CORS_ALLOWED_ORIGINS` backend.

## Log & troubleshooting

- Log backend: `D:\e-absensi-runtime\logs\backend.out.log` dan `backend.err.log`
- Log frontend: `D:\e-absensi-runtime\logs\frontend.out.log`
- Log PostgreSQL: `D:\e-absensi-runtime\logs\postgres.log`

Jika port 8080/8000 sudah dipakai program lain, hentikan program tersebut atau
ubah `APP_PORT` di `.env` backend dan `API_BASE_URL` di `public/config.js`
(perubahan konfigurasi frontend, bukan kode backend).
