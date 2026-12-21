import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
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
    <div className="d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Status Pengajuan Izin/Sakit</h1>
          <p className="page-header__subtitle">
            Riwayat pengajuan Anda. Status draft menunggu verifikasi Wali Kelas.
          </p>
        </div>
        <div className="page-header__action-row">
          <Link to="/leave-requests/new" className="btn btn-dark">Ajukan Izin/Sakit</Link>
        </div>
      </div>

      {error && <Alert variant="danger">{error} <Button variant="custom" className="btn btn-link btn-sm p-0 ms-1" onClick={() => void reload()}>Coba lagi</Button></Alert>}

      <div className="card border rounded-3 overflow-hidden" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-0">
          {loading ? <div className="p-4 small" style={{ color: 'var(--color-text-subtle)' }}>Memuat status pengajuan...</div> : (
            <Table
              data={data?.items ?? []}
              rowKey={(item) => item.id}
              emptyText="Belum ada pengajuan izin/sakit."
              columns={[
                { key: "Tanggal", header: "Tanggal", render: (item) => item.date },
                { key: "Tipe", header: "Tipe", render: (item) => item.type },
                { key: "Alasan", header: "Alasan", render: (item) => item.reason || <span style={{ color: 'var(--color-text-subtle)' }}>-</span> },
                { key: "Status", header: "Status", render: (item) => (<><StatusBadge status={item.status} /></>) },
                { key: "Bukti", header: "Bukti", align: "right" as const, render: (item) => item.evidence_file_url ? <a href={item.evidence_file_url} target="_blank" rel="noreferrer">Lihat</a> : <span style={{ color: 'var(--color-text-subtle)' }}>-</span> },
              ]}
            />
          )}
        </div>
      </div>
    </div>
  );
}
