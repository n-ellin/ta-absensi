# Jalankan PostgreSQL, backend E-Absensi, lalu frontend.
$ErrorActionPreference = 'Stop'

$Root    = Split-Path -Parent $MyInvocation.MyCommand.Path
$Runtime = 'D:\e-absensi-runtime'
$PgBin   = Join-Path $Runtime 'pgsql\bin'
$Logs    = Join-Path $Runtime 'logs'
$Backend = Join-Path $Root 'e-absensi-backend'
$Exe     = Join-Path $Runtime 'bin\e-absensi-backend.exe'

New-Item -ItemType Directory -Force -Path $Logs | Out-Null

# 1) PostgreSQL
& (Join-Path $PgBin 'pg_isready.exe') -h 127.0.0.1 -p 5432 *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host 'Menjalankan PostgreSQL...'
    & (Join-Path $PgBin 'pg_ctl.exe') -D (Join-Path $Runtime 'pgdata') `
        -l (Join-Path $Logs 'postgres.log') -o '"-p 5432"' -s -w start
    for ($i = 0; $i -lt 15; $i++) {
        & (Join-Path $PgBin 'pg_isready.exe') -h 127.0.0.1 -p 5432 *> $null
        if ($LASTEXITCODE -eq 0) { break }
        Start-Sleep -Seconds 1
    }
    if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL gagal dijalankan.' }
}

if (-not (Test-Path $Exe)) {
    Write-Host 'Membangun backend Go...'
    $env:TMP = Join-Path $Runtime 'tmp'
    $env:TEMP = $env:TMP
    $env:GOPATH = Join-Path $Runtime 'gopath'
    $env:GOMODCACHE = Join-Path $env:GOPATH 'pkg\mod'
    $env:GOCACHE = Join-Path $env:GOPATH 'cache'
    $env:GOTOOLCHAIN = 'local'
    $env:PATH = (Join-Path $Runtime 'go\bin') + ';' + $env:PATH
    Push-Location $Backend
    try { go build -o $Exe . } finally { Pop-Location }
    if ($LASTEXITCODE -ne 0) { throw 'Build backend gagal.' }
}

# 2) Backend (port 8080)
if (-not (Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue)) {
    Write-Host 'Menjalankan backend di http://localhost:8080 ...'
    Start-Process -FilePath $Exe -WorkingDirectory $Backend `
        -RedirectStandardOutput (Join-Path $Logs 'backend.out.log') `
        -RedirectStandardError (Join-Path $Logs 'backend.err.log') `
        -WindowStyle Hidden | Out-Null
    Start-Sleep -Seconds 2
}

# 3) Frontend (port 8000)
if (-not (Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue)) {
    Write-Host 'Menjalankan frontend di http://localhost:8000 ...'
    $node = Get-Command node -ErrorAction SilentlyContinue
    if (-not $node) { $node = @{ Source = 'D:\Brian\node.exe' } }
    Start-Process -FilePath $node.Source -ArgumentList 'serve-frontend.js' -WorkingDirectory $Root `
        -RedirectStandardOutput (Join-Path $Logs 'frontend.out.log') `
        -RedirectStandardError (Join-Path $Logs 'frontend.err.log') `
        -WindowStyle Hidden | Out-Null
    Start-Sleep -Seconds 2
}

Write-Host ''
Write-Host 'E-Absensi siap:' -ForegroundColor Green
Write-Host '  Frontend : http://localhost:8000'
Write-Host '  Backend  : http://localhost:8080/api/status'
Write-Host '  Login    : admin@sekolah.sch.id / Admin123!'
Write-Host '  Log      : D:\e-absensi-runtime\logs'
Write-Host ''
