# Lingkungan uji Enjellina. Jalankan: powershell -ExecutionPolicy Bypass -File dokumentasi-absensi\data-uji\uji.ps1 [-Reset] [-HP]
# Laptop memakai `npm run dev` biasa (http://localhost:5173). -HP menambah server HTTPS di 5174, syarat kamera HP.
# -Reset menghapus HANYA database absensi_uji_enjellina (termasuk hasil uji di dalamnya) lalu mengisinya ulang dengan jam terbaru.
param([switch]$Reset, [switch]$HP)
$ErrorActionPreference = 'Stop'
$db = 'absensi_uji_enjellina'
$here = $PSScriptRoot
$fe = (Resolve-Path "$here\..\..").Path
$be = (Resolve-Path "$fe\..\..\e-absensi-backend").Path

# Mengalahkan .env untuk `npm run dev`. Diabaikan git (*.local). Hapus berkas ini untuk kembali ke backend 8080.
$envFile = "$fe\.env.development.local"
$mark = '# Dibuat uji.ps1: npm run dev memakai backend uji'
if ((Test-Path $envFile) -and (Get-Content $envFile -TotalCount 1) -ne $mark) { throw "$envFile sudah ada dan bukan buatan skrip ini. Pindahkan dulu isinya." }

# Koneksi memakai .env backend; hanya nama DB dan port yang diganti.
$envBe = @{}
Get-Content "$be\.env" | Where-Object { $_ -match '^\s*(DB_\w+)\s*=(.*)$' } | ForEach-Object { $null = $_ -match '^\s*(DB_\w+)\s*=(.*)$'; $envBe[$Matches[1]] = $Matches[2].Trim().Trim('"') }
$env:PGPASSWORD = $envBe.DB_PASSWORD
$env:PGCLIENTENCODING = 'UTF8'
$conn = @('-U', $envBe.DB_USER, '-h', $envBe.DB_HOST, '-p', $envBe.DB_PORT)
function Assert-Exit($what) { if ($LASTEXITCODE -ne 0) { throw "Gagal: $what" } }

$exists = & psql @conn -d postgres -Atc "SELECT 1 FROM pg_database WHERE datname='$db'"
Assert-Exit 'menghubungi PostgreSQL'
if ($Reset -or -not $exists) {
  Write-Host "Menyiapkan database $db ..."
  # Dasar: dump tim DB dan akun gabungan 051. Database absensi tidak disentuh.
  $src = (Resolve-Path "$be\..\database").Path
  try {
  & psql @conn -d postgres -q -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS $db WITH (FORCE)" -c "CREATE DATABASE $db ENCODING 'UTF8' TEMPLATE template0"; Assert-Exit 'membuat database uji'
  # DEFAULT ACL dilewati: isinya hak default untuk role akyrr milik pembuat dump.
  $list = Join-Path $env:TEMP 'absensi-uji.list'
  & pg_restore -l "$src\dump\absensi.dump" | Where-Object { $_ -notmatch 'DEFAULT ACL' } | Set-Content $list -Encoding ascii
  & pg_restore @conn --no-owner --exit-on-error -L $list -d $db "$src\dump\absensi.dump"; Assert-Exit 'memulihkan absensi.dump'
  & psql @conn -d $db -q -v ON_ERROR_STOP=1 -f "$src\sql\051_dummy_guru_wali_account.sql"; Assert-Exit 'menambah akun gabungan (051)'
  $out = & psql @conn -d $db -q -v ON_ERROR_STOP=1 -f "$here\seed.sql"
  Assert-Exit 'mengisi data uji (seed.sql)'
  } catch {
    # Jangan sisakan database setengah jadi: jalankan berikutnya akan menganggapnya siap.
    & psql @conn -d postgres -q -c "DROP DATABASE IF EXISTS $db WITH (FORCE)"
    throw
  }

  $up = New-Item -ItemType Directory -Force "$be\uploads\uji-enjellina"
  Copy-Item "$here\berkas\bukti-izin.png" $up.FullName -Force

  # Berkas impor C02: satu slot untuk X Uji 4 yang sedang berlangsung.
  $xlsx = "$here\berkas\pola-C02.xlsx"
  if (Test-Path $xlsx) { Remove-Item $xlsx }
  $line = $out | Where-Object { $_ -like 'IMPOR|*' }
  if ($line) {
    $p = $line.Split('|')
    $rows = @(@('Hari', 'Jam Mulai', 'Jam Selesai', 'Nama Kelas', 'Kode Mapel', 'Email Guru'), @($p[1], $p[2], $p[3], 'X Uji 4', 'UJI-MTK', 'guru5@uji.local'))
    $r = 0
    $sheet = -join ($rows | ForEach-Object { $r++; $c = 0; "<row r=`"$r`">" + (-join ($_ | ForEach-Object { $ref = [char](65 + $c) + "$r"; $c++; "<c r=`"$ref`" t=`"inlineStr`"><is><t>$_</t></is></c>" })) + '</row>' })
    $x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    $ox = 'http://schemas.openxmlformats.org'
    $parts = [ordered]@{
      '[Content_Types].xml'        = "$x<Types xmlns=`"$ox/package/2006/content-types`"><Default Extension=`"rels`" ContentType=`"application/vnd.openxmlformats-package.relationships+xml`"/><Default Extension=`"xml`" ContentType=`"application/xml`"/><Override PartName=`"/xl/workbook.xml`" ContentType=`"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml`"/><Override PartName=`"/xl/worksheets/sheet1.xml`" ContentType=`"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml`"/></Types>"
      '_rels/.rels'                = "$x<Relationships xmlns=`"$ox/package/2006/relationships`"><Relationship Id=`"rId1`" Type=`"$ox/officeDocument/2006/relationships/officeDocument`" Target=`"xl/workbook.xml`"/></Relationships>"
      'xl/workbook.xml'            = "$x<workbook xmlns=`"$ox/spreadsheetml/2006/main`" xmlns:r=`"$ox/officeDocument/2006/relationships`"><sheets><sheet name=`"Pola`" sheetId=`"1`" r:id=`"rId1`"/></sheets></workbook>"
      'xl/_rels/workbook.xml.rels' = "$x<Relationships xmlns=`"$ox/package/2006/relationships`"><Relationship Id=`"rId1`" Type=`"$ox/officeDocument/2006/relationships/worksheet`" Target=`"worksheets/sheet1.xml`"/></Relationships>"
      'xl/worksheets/sheet1.xml'   = "$x<worksheet xmlns=`"$ox/spreadsheetml/2006/main`"><sheetData>$sheet</sheetData></worksheet>"
    }
    Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
    $zip = [IO.Compression.ZipFile]::Open($xlsx, 'Create')
    try { foreach ($k in $parts.Keys) { $s = New-Object IO.StreamWriter($zip.CreateEntry($k).Open()); $s.Write($parts[$k]); $s.Dispose() } } finally { $zip.Dispose() }
  }
}

$age = & psql @conn -d $db -Atc "SELECT (now() AT TIME ZONE 'Asia/Jakarta')::date - date FROM schedules WHERE id = 1"
if ($age -ne '0') { Write-Warning 'Data uji bukan dari hari ini. Slot QR sudah lewat. Jalankan ulang dengan -Reset.' }

if ($HP -and -not (Test-Path "$here\cert.pem")) {
  $openssl = Join-Path (Split-Path (Split-Path (Get-Command git).Source)) 'mingw64\bin\openssl.exe'
  $ErrorActionPreference = 'Continue'
  & $openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj '/CN=e-absensi-uji' -keyout "$here\key.pem" -out "$here\cert.pem" 2>$null
  $ErrorActionPreference = 'Stop'
  Assert-Exit 'membuat sertifikat HTTPS'
}

function Test-Port($port) {
  $tcp = New-Object Net.Sockets.TcpClient
  try { $tcp.Connect('127.0.0.1', $port); $true } catch { $false } finally { $tcp.Dispose() }
}
# Variabel lingkungan ini mengalahkan .env, jadi berkas .env kedua proyek tidak diubah.
$env:APP_PORT = '8081'; $env:DB_NAME = $db
$env:VITE_API_URL = '/api/v1'; $env:VITE_AUTH_DEMO = 'false'; $env:VITE_USE_DUMMY = 'false'; $env:VITE_USE_DUMMY_ATTENDANCE = 'false'
if (-not (Test-Port 8081)) { Start-Process cmd -ArgumentList '/k title Backend uji 8081 && go run .' -WorkingDirectory $be -WindowStyle Minimized }
if ($HP -and -not (Test-Port 5174)) { Start-Process cmd -ArgumentList '/k title Frontend HP 5174 && npx vite --config dokumentasi-absensi/data-uji/vite.uji.config.js' -WorkingDirectory $fe -WindowStyle Minimized }
$need = @(8081); if ($HP) { $need += 5174 }
Write-Host 'Menunggu server ...'
for ($i = 0; $i -lt 90 -and ($need | Where-Object { -not (Test-Port $_) }); $i++) { Start-Sleep 1 }
$down = $need | Where-Object { -not (Test-Port $_) }
if ($down) { throw "Belum hidup setelah 90 detik: port $($down -join ', '). Lihat pesan di jendela servernya, lalu jalankan lagi skrip ini." }
if (-not (Test-Path $envFile)) { Set-Content $envFile -Encoding ascii -Value $mark, 'VITE_API_URL=http://localhost:8081/api/v1', 'VITE_AUTH_DEMO=false' }

Write-Host "`nSiap. Kata sandi semua akun: 12345"
Write-Host 'Laptop : npm run dev, lalu http://localhost:5173'
if ($HP) { Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notmatch '^(127|169\.254)\.' -and $_.AddressState -eq 'Preferred' } | ForEach-Object { Write-Host "HP     : https://$($_.IPAddress):5174  ($($_.InterfaceAlias))" } }
Write-Host 'Panduan: dokumentasi-absensi\data-uji\PANDUAN-UJI-ENJELLINA.md'
