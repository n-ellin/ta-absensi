import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useAttendanceRecap } from '../hooks/useAttendanceRecap';
import { formatPercent } from '../utils';
import { useAuth } from '@/features/auth/hooks/useAuth';

function defaultRange() {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const to = now.toISOString().slice(0, 10);
  return { from, to };
}

export default function AttendanceRecapPage() {
  const { user } = useAuth();
  const role = user?.roles?.[0] ?? '';
  const canSeeClassFilter = role !== 'wali_kelas'; // wali_kelas auto-scoped backend; still allow manual but backend will enforce
  const range = defaultRange();
  const { filter, setFilter, data, loading, exporting, error, exportExcel } = useAttendanceRecap({
    page: 1, limit: 20, date_from: range.from, date_to: range.to,
  });

  return (
    <div className="min-vh-100" style={{ background: 'var(--color-bg-main)' }}>
      <div className="container py-3 py-md-4" style={{ maxWidth: 1200 }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
          <div>
            <Link to="/attendance" className="text-decoration-none small" style={{ color: 'var(--color-brand-secondary)' }}>← Absensi</Link>
            <h1 className="h4 fw-bold mb-1 mt-1">Rekap Absensi Siswa</h1>
            <p className="text-secondary small mb-0">Ringkasan per siswa per periode. Ekspor menghasilkan file Excel (.xlsx).</p>
          </div>
          <button className="btn btn-dark" style={{ minHeight: 44 }} onClick={() => void exportExcel()} disabled={exporting || loading}>
            {exporting ? 'Mengekspor...' : 'Ekspor Excel'}
          </button>
        </div>

        {error && <div className="mb-3"><Alert variant="danger">{error}</Alert></div>}

        <div className="card border-0 shadow-sm rounded-4 mb-3">
          <div className="card-body p-3 p-md-4">
            <div className="row g-2 align-items-end">
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">Dari Tanggal</label>
                <input type="date" className="form-control" value={filter.date_from ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, date_from: e.target.value || undefined, preset: '' }))} />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">Sampai Tanggal</label>
                <input type="date" className="form-control" value={filter.date_to ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, date_to: e.target.value || undefined, preset: '' }))} />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">Preset</label>
                <select className="form-select" value={filter.preset ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, preset: (e.target.value as 'this_week' | 'this_month' | '') || undefined, date_from: undefined, date_to: undefined }))}>
                  <option value="">Manual</option>
                  <option value="this_week">Minggu Ini</option>
                  <option value="this_month">Bulan Ini</option>
                </select>
              </div>
              {canSeeClassFilter && (
                <div className="col-12 col-md-3">
                  <label className="form-label small fw-semibold">ID Kelas (opsional)</label>
                  <input type="number" className="form-control" placeholder="Mis. 10" value={filter.class_id ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, class_id: e.target.value ? Number(e.target.value) : undefined }))} />
                </div>
              )}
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
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-3"><div className="small text-secondary">{label}</div><div className="fs-4 fw-bold">{val}</div></div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            {loading ? <div className="p-4 text-secondary">Memuat rekap...</div> : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="px-3">Siswa</th>
                      <th>Kelas</th>
                      <th className="text-center">H</th>
                      <th className="text-center">I</th>
                      <th className="text-center">S</th>
                      <th className="text-center">A</th>
                      <th className="text-center">D</th>
                      <th className="text-center">Total Sesi</th>
                      <th className="text-center">% Hadir</th>
                      <th className="px-3 text-center">Alpha (Hari/TA)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.items ?? []).map((item) => (
                      <tr key={item.student_id}>
                        <td className="px-3">
                          <div className="fw-semibold">{item.student_name}</div>
                          <div className="small text-secondary">{item.nisn || '-'}</div>
                        </td>
                        <td>{item.class_name}</td>
                        <td className="text-center">{item.hadir_sessions}</td>
                        <td className="text-center">{item.izin_sessions}</td>
                        <td className="text-center">{item.sakit_sessions}</td>
                        <td className="text-center">{item.alpha_sessions}</td>
                        <td className="text-center">{item.dispensasi_sessions}</td>
                        <td className="text-center">{item.total_sessions}</td>
                        <td className="text-center fw-semibold">{formatPercent(item.attendance_rate_percent)}</td>
                        <td className="px-3 text-center">
                          <span>{item.total_alpha_days_academic_year}</span>
                          {item.latest_warning_threshold ? (
                            <span className={`badge ms-2 ${item.latest_warning_threshold >= 9 ? 'text-bg-danger' : 'text-bg-warning'}`}>
                              Ambang {item.latest_warning_threshold}
                            </span>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                    {!loading && (data?.items?.length ?? 0) === 0 && (
                      <tr><td colSpan={10} className="text-center text-secondary py-4">Tidak ada data rekap untuk periode ini.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {data?.meta && (
            <div className="card-footer bg-white border-0 d-flex justify-content-between align-items-center gap-2 px-3 py-3">
              <div className="small text-secondary">Periode {data.date_from} s/d {data.date_to} • Total {data.meta.total_items} siswa</div>
              <div className="d-flex gap-2">
                <button className="btn btn-outline-secondary btn-sm" disabled={(filter.page ?? 1) <= 1} onClick={() => setFilter((f) => ({ ...f, page: Math.max(1, (f.page ?? 1) - 1) }))}>Sebelumnya</button>
                <button className="btn btn-outline-secondary btn-sm" disabled={(filter.page ?? 1) >= (data.meta.total_pages || 1)} onClick={() => setFilter((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}>Berikutnya</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
