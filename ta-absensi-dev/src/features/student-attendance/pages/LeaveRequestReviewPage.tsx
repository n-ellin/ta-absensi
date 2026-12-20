import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useLeaveRequests } from '../hooks/useLeaveRequests';
import { getErrorMessage } from '../utils';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { LeaveRequestResponse } from '../interface';

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = { draft: 'text-bg-warning', disetujui: 'text-bg-success', ditolak: 'text-bg-danger' };
  const label: Record<string, string> = { draft: 'Draft', disetujui: 'Disetujui', ditolak: 'Ditolak' };
  return <span className={`badge ${map[status] ?? 'text-bg-secondary'}`}>{label[status] ?? status}</span>;
}

export default function LeaveRequestReviewPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const { classToday, loading, error, reload } = useLeaveRequests({ date, page: 1, limit: 100 }, 'classToday');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const items = classToday?.items ?? [];
  const sorted = useMemo(() => [...items].sort((a, b) => (a.status === 'draft' ? -1 : 1) - (b.status === 'draft' ? -1 : 1)), [items]);

  const act = async (item: LeaveRequestResponse, kind: 'approve' | 'reject') => {
    setBusyId(item.id);
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = kind === 'approve'
        ? await StudentAttendanceService.approveLeaveRequest(item.id)
        : await StudentAttendanceService.rejectLeaveRequest(item.id);
      if (res.success) {
        setActionSuccess(res.message || (kind === 'approve' ? 'Pengajuan disetujui.' : 'Pengajuan ditolak.'));
        await reload();
      } else {
        setActionError(res.message || 'Gagal memproses pengajuan.');
      }
    } catch (e) {
      setActionError(getErrorMessage(e, 'Gagal memproses pengajuan.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-vh-100" style={{ background: 'var(--color-bg-main)' }}>
      <div className="container py-3 py-md-4" style={{ maxWidth: 1100 }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
          <div>
            <Link to="/" className="text-decoration-none small" style={{ color: 'var(--color-brand-secondary)' }}>← Dashboard</Link>
            <h1 className="h4 fw-bold mb-1 mt-1">Verifikasi Izin/Sakit Kelas</h1>
            <p className="text-secondary small mb-0">Daftar pengajuan izin/sakit siswa kelas perwalian pada tanggal dipilih. Draft perlu disetujui/ditolak.</p>
          </div>
        </div>

        {error && <div className="mb-3"><Alert variant="danger">{error}</Alert></div>}
        {actionError && <div className="mb-3"><Alert variant="danger">{actionError}</Alert></div>}
        {actionSuccess && <div className="mb-3"><Alert variant="success">{actionSuccess}</Alert></div>}

        <div className="card border-0 shadow-sm rounded-4 mb-3">
          <div className="card-body p-3 p-md-4">
            <div className="row g-2 align-items-end">
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold">Tanggal</label>
                <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="col-12 col-md-8">
                <div className="d-flex gap-3 flex-wrap small text-secondary">
                  <span>Draft: <strong className="text-dark">{classToday?.total_draft ?? 0}</strong></span>
                  <span>Izin: <strong className="text-dark">{classToday?.total_izin ?? 0}</strong></span>
                  <span>Sakit: <strong className="text-dark">{classToday?.total_sakit ?? 0}</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            {loading ? <div className="p-4 text-secondary">Memuat pengajuan...</div> : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="px-3">Siswa</th>
                      <th>Tipe</th>
                      <th>Tanggal</th>
                      <th>Alasan / Bukti</th>
                      <th>Status</th>
                      <th className="px-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3">
                          <div className="fw-semibold">{item.student?.name ?? `#${item.student_id}`}</div>
                          <div className="small text-secondary">{item.student?.nisn ?? '-'}</div>
                        </td>
                        <td className="text-capitalize">{item.type}</td>
                        <td>{item.date}</td>
                        <td className="small">
                          <div>{item.reason || <span className="text-secondary">-</span>}</div>
                          {item.evidence_file_url && <a href={item.evidence_file_url} target="_blank" rel="noreferrer">Lihat bukti</a>}
                        </td>
                        <td><StatusBadge status={item.status} /></td>
                        <td className="px-3">
                          {item.status === 'draft' ? (
                            <div className="d-flex gap-2">
                              <button className="btn btn-sm btn-dark" disabled={busyId === item.id} onClick={() => void act(item, 'approve')}>Setujui</button>
                              <button className="btn btn-sm btn-outline-danger" disabled={busyId === item.id} onClick={() => void act(item, 'reject')}>Tolak</button>
                            </div>
                          ) : (
                            <span className="small text-secondary">Selesai</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {!loading && sorted.length === 0 && (
                      <tr><td colSpan={6} className="text-center text-secondary py-4">Tidak ada pengajuan izin/sakit pada tanggal ini.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        <p className="small text-secondary mt-2">Catatan: approve/reject bersifat final sesuai kontrak backend.</p>
      </div>
    </div>
  );
}
