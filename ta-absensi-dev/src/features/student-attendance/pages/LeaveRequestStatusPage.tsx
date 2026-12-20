import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useLeaveRequests } from '../hooks/useLeaveRequests';

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = { draft: 'text-bg-warning', disetujui: 'text-bg-success', ditolak: 'text-bg-danger' };
  const label: Record<string, string> = { draft: 'Menunggu Verifikasi', disetujui: 'Disetujui', ditolak: 'Ditolak' };
  return <span className={`badge ${map[status] ?? 'text-bg-secondary'}`}>{label[status] ?? status}</span>;
}

export default function LeaveRequestStatusPage() {
  const { data, loading, error, reload } = useLeaveRequests({ page: 1, limit: 20 }, 'list');

  return (
    <div className="min-vh-100" style={{ background: 'var(--color-bg-main)' }}>
      <div className="container py-3 py-md-4" style={{ maxWidth: 900 }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
          <div>
            <Link to="/" className="text-decoration-none small" style={{ color: 'var(--color-brand-secondary)' }}>← Dashboard</Link>
            <h1 className="h4 fw-bold mb-1 mt-1">Status Pengajuan Izin/Sakit</h1>
            <p className="text-secondary small mb-0">Riwayat pengajuan Anda. Status draft menunggu verifikasi Wali Kelas.</p>
          </div>
          <Link to="/leave-requests/new" className="btn btn-dark" style={{ minHeight: 44 }}>Ajukan Izin/Sakit</Link>
        </div>

        {error && <div className="mb-3"><Alert variant="danger">{error} <button className="btn btn-link btn-sm p-0 ms-1" onClick={() => void reload()}>Coba lagi</button></Alert></div>}

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            {loading ? <div className="p-4 text-secondary">Memuat status pengajuan...</div> : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="px-3">Tanggal</th>
                      <th>Tipe</th>
                      <th>Alasan</th>
                      <th>Status</th>
                      <th className="px-3">Bukti</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.items ?? []).map((item) => (
                      <tr key={item.id}>
                        <td className="px-3">{item.date}</td>
                        <td className="text-capitalize">{item.type}</td>
                        <td className="small">{item.reason || <span className="text-secondary">-</span>}</td>
                        <td><StatusBadge status={item.status} /></td>
                        <td className="px-3">{item.evidence_file_url ? <a href={item.evidence_file_url} target="_blank" rel="noreferrer">Lihat</a> : <span className="text-secondary small">-</span>}</td>
                      </tr>
                    ))}
                    {!loading && (data?.items?.length ?? 0) === 0 && (
                      <tr><td colSpan={5} className="text-center text-secondary py-4">Belum ada pengajuan izin/sakit.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
