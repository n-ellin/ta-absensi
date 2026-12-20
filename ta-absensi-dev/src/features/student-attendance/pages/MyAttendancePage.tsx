import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useAttendanceList } from '../hooks/useAttendanceList';
import { formatDateId, formatTime, STATUS_BADGE_CLASS, STATUS_LABEL } from '../utils';
import type { StudentAttendanceResponse } from '../interface';

export default function MyAttendancePage() {
  const { data, loading, error, filter, setFilter } = useAttendanceList({ page: 1, limit: 20 });

  const grouped = useMemo(() => {
    const map = new Map<string, StudentAttendanceResponse[]>();
    for (const item of data?.items ?? []) {
      const key = item.schedule?.date ?? 'unknown';
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [data]);

  return (
    <div className="min-vh-100" style={{ background: 'var(--color-bg-main)' }}>
      <div className="container py-3 py-md-4" style={{ maxWidth: 960 }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
          <div>
            <Link to="/" className="text-decoration-none small" style={{ color: 'var(--color-brand-secondary)' }}>← Dashboard</Link>
            <h1 className="h4 fw-bold mb-1 mt-1">Kehadiran Saya</h1>
            <p className="text-secondary small mb-0">Riwayat kehadiran Anda per jadwal. Data ditampilkan sesuai akses akun Anda.</p>
          </div>
          <Link to="/leave-requests/new" className="btn btn-dark" style={{ minHeight: 44 }}>Ajukan Izin/Sakit</Link>
        </div>

        {error && <div className="mb-3"><Alert variant="danger">{error}</Alert></div>}

        <div className="card border-0 shadow-sm rounded-4 mb-3">
          <div className="card-body p-3 p-md-4">
            <div className="row g-2 align-items-end">
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold">Dari Tanggal</label>
                <input type="date" className="form-control" value={filter.date_from ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, date_from: e.target.value || undefined, date: undefined }))} />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold">Sampai Tanggal</label>
                <input type="date" className="form-control" value={filter.date_to ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, date_to: e.target.value || undefined, date: undefined }))} />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold">Preset</label>
                <select className="form-select" value={filter.preset ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, preset: (e.target.value as 'this_week' | 'this_month' | '') || undefined, date_from: undefined, date_to: undefined, date: undefined }))}>
                  <option value="">Manual</option>
                  <option value="this_week">Minggu Ini</option>
                  <option value="this_month">Bulan Ini</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {data?.summary && (
          <div className="row g-2 mb-3">
            {([
              ['Hadir', data.summary.hadir],
              ['Izin', data.summary.izin],
              ['Sakit', data.summary.sakit],
              ['Alpha', data.summary.alpha],
              ['Dispensasi', data.summary.dispensasi],
            ] as const).map(([label, val]) => (
              <div className="col-6 col-md" key={label}>
                <div className="card border-0 shadow-sm rounded-4"><div className="card-body p-3"><div className="small text-secondary">{label}</div><div className="fs-5 fw-bold">{val}</div></div></div>
              </div>
            ))}
          </div>
        )}

        {loading ? (
          <div className="card border-0 shadow-sm rounded-4"><div className="card-body p-4 text-secondary">Memuat riwayat kehadiran...</div></div>
        ) : grouped.length === 0 ? (
          <div className="card border-0 shadow-sm rounded-4"><div className="card-body p-4 text-secondary">Belum ada riwayat kehadiran untuk periode ini.</div></div>
        ) : (
          <div className="d-grid gap-3">
            {grouped.map(([date, items]) => (
              <div key={date} className="card border-0 shadow-sm rounded-4">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h6 fw-bold mb-3">{formatDateId(date)}</h2>
                  <div className="d-grid gap-2">
                    {items.map((item) => (
                      <div key={item.id} className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 border rounded-3 p-3" style={{ borderColor: 'var(--color-border)' }}>
                        <div>
                          <div className="fw-semibold">{item.schedule?.subject?.name ?? item.schedule?.activity_name ?? 'Jadwal'}</div>
                          <div className="small text-secondary">
                            {formatTime(item.schedule?.start_time)}-{formatTime(item.schedule?.end_time)} • {item.class?.name ?? `Kelas ${item.class_id}`}
                          </div>
                        </div>
                        <span className={`badge ${STATUS_BADGE_CLASS[item.status]} align-self-start align-self-md-center`}>{STATUS_LABEL[item.status]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {data?.meta && data.meta.total_pages > 1 && (
          <div className="d-flex justify-content-between align-items-center gap-2 mt-3">
            <div className="small text-secondary">Halaman {data.meta.page} / {data.meta.total_pages}</div>
            <div className="d-flex gap-2">
              <button className="btn btn-outline-secondary btn-sm" disabled={(filter.page ?? 1) <= 1} onClick={() => setFilter((f) => ({ ...f, page: Math.max(1, (f.page ?? 1) - 1) }))}>Sebelumnya</button>
              <button className="btn btn-outline-secondary btn-sm" disabled={(filter.page ?? 1) >= data.meta.total_pages} onClick={() => setFilter((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}>Berikutnya</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
