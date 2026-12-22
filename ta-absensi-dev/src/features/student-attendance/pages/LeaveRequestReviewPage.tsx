import { DatePicker } from "@/components/ui/DatePicker";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { useMemo, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';
import { useLeaveRequests } from '../hooks/useLeaveRequests';
import { fileUrl, getErrorMessage, todayIso } from '../utils';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { LeaveRequestResponse } from '../interface';

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = { draft: 'text-bg-warning', disetujui: 'text-bg-success', ditolak: 'text-bg-danger' };
  const label: Record<string, string> = { draft: 'Draft', disetujui: 'Disetujui', ditolak: 'Ditolak' };
  return <span className={`badge ${map[status] ?? 'text-bg-secondary'}`}>{label[status] ?? status}</span>;
}

export default function LeaveRequestReviewPage() {
  const today = todayIso();
  const [date, setDate] = useState(today);
  const { classToday, loading, error, reload } = useLeaveRequests({ date, page: 1, limit: 100 }, 'classToday');
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const toast = useToast((s) => s.show);

  const items = classToday?.items ?? [];
  const sorted = useMemo(() => [...items].sort((a, b) => (a.status === 'draft' ? -1 : 1) - (b.status === 'draft' ? -1 : 1)), [items]);

  const act = async (item: LeaveRequestResponse, kind: 'approve' | 'reject') => {
    setBusyId(item.id);
    setActionError(null);
    try {
      const res = kind === 'approve'
        ? await StudentAttendanceService.approveLeaveRequest(item.id)
        : await StudentAttendanceService.rejectLeaveRequest(item.id);
      if (res.success) {
        toast(res.message || (kind === 'approve' ? 'Pengajuan disetujui.' : 'Pengajuan ditolak.'), 'success');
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
    <div className="d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Verifikasi Izin/Sakit Kelas</h1>
          <p className="page-header__subtitle">
            Pengajuan izin/sakit siswa kelas perwalian pada tanggal dipilih. Draft perlu disetujui atau ditolak.
          </p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {actionError && <Alert variant="danger">{actionError}</Alert>}

      <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-4">
              <label className="form-label" htmlFor="date-tanggal">Tanggal</label>
              <DatePicker clearable id="date-tanggal" value={date} onChange={(value) => setDate(value)} />
            </div>
            <div className="col-12 col-md-8">
              <div className="d-flex gap-3 flex-wrap small" style={{ color: 'var(--color-text-subtle)', fontVariantNumeric: 'tabular-nums' }}>
                <span>Draft: <strong style={{ color: 'var(--color-brand-primary)' }}>{classToday?.total_draft ?? 0}</strong></span>
                <span>Izin: <strong style={{ color: 'var(--color-brand-primary)' }}>{classToday?.total_izin ?? 0}</strong></span>
                <span>Sakit: <strong style={{ color: 'var(--color-brand-primary)' }}>{classToday?.total_sakit ?? 0}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border rounded-3 overflow-hidden" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-0">
          {loading ? <div className="p-4 small" style={{ color: 'var(--color-text-subtle)' }}>Memuat pengajuan...</div> : (
            <Table
              data={sorted}
              rowKey={(item) => item.id}
              emptyText="Tidak ada pengajuan izin/sakit pada tanggal ini."
              columns={[
                { key: "Siswa", header: "Siswa", render: (item) => (
                      <>
                        <div className="fw-medium">{item.student?.name ?? `#${item.student_id}`}</div>
                        <div className="small" style={{ color: 'var(--color-text-subtle)' }}>{item.student?.nisn ?? '-'}</div>
                      </>
                    ) },
                { key: "Tipe", header: "Tipe", render: (item) => item.type },
                { key: "Tanggal", header: "Tanggal", render: (item) => item.date },
                { key: "Alasan / Bukti", header: "Alasan / Bukti", render: (item) => (
                      <>
                        <div>{item.reason || <span style={{ color: 'var(--color-text-subtle)' }}>-</span>}</div>
                        {item.evidence_file_url && <a href={fileUrl(item.evidence_file_url)} target="_blank" rel="noreferrer">Lihat bukti</a>}
                      </>
                    ) },
                { key: "Status", header: "Status", render: (item) => (<><StatusBadge status={item.status} /></>) },
                { key: "Aksi", header: "Aksi", align: "right" as const, render: (item) => (
                      <>
                        {item.status === 'draft' ? (
                          <div className="d-inline-flex gap-2">
                            <Button variant="custom" className="btn btn-sm btn-dark" disabled={busyId === item.id} onClick={() => void act(item, 'approve')}>Setujui</Button>
                            <Button variant="custom" className="btn btn-sm btn-outline-danger" disabled={busyId === item.id} onClick={() => void act(item, 'reject')}>Tolak</Button>
                          </div>
                        ) : (
                          <span className="small" style={{ color: 'var(--color-text-subtle)' }}>Selesai</span>
                        )}
                      </>
                    ) },
              ]}
            />
          )}
        </div>
      </div>
      <p className="small mb-0" style={{ color: 'var(--color-text-subtle)' }}>Catatan: keputusan setujui/tolak bersifat final sesuai kontrak backend.</p>
    </div>
  );
}
