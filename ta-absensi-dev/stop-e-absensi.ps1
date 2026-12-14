# Hentikan frontend, backend, dan PostgreSQL E-Absensi.
$Runtime = 'D:\e-absensi-runtime'

foreach ($port in 8000, 8080) {
    $conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    if ($conn) {
        $conn | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
            try { Stop-Process -Id $_ -Force; Write-Host "Port $port dihentikan (PID $_)." } catch {}
        }
    }
}

& (Join-Path $Runtime 'pgsql\bin\pg_ctl.exe') -D (Join-Path $Runtime 'pgdata') -m fast -w stop
Write-Host 'E-Absensi dihentikan.'
