import { FileText, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { SectionCard } from '../components/SectionCard';
import { LeaveStatusBadge } from '../components/StatusBadge';
import { useMyLeaveRequests } from '../hooks/useMyLeaveRequests';
import type { LeaveRequestStatus } from '../interface';
import { fileUrl, formatDateId, formatShortDate, LEAVE_TYPE_LABEL, minutesUntilLeaveDeadline } from '../utils';

const RESULT: Record<LeaveRequestStatus, { variant: 'warning' | 'success' | 'danger'; text: string }> = {
  draft: { variant: 'warning', text: 'Menunggu ditinjau Wali Kelas.' },
  disetujui: { variant: 'success', text: 'Absensi Anda pada jadwal pelajaran (dan kegiatan sekolah bila ada) hari ini sudah tercatat sesuai pengajuan.' },
  ditolak: { variant: 'danger', text: 'Pengajuan ditolak. Jam pelajaran hari ini yang belum tercatat Hadir ditandai Alpha.' },
};

export default function LeaveRequestStatusPage() {
  const { setFilter, data, items, today, loading, error, reload } = useMyLeaveRequests();

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Status Pengajuan</h1>
          <p className="page-header__subtitle">Pantau hasil tinjauan Wali Kelas</p>
        </div>
        <Link to="/leave-requests/new" className="btn btn-dark">Ajukan Izin/Sakit</Link>
      </div>

      {error ? (
        <StateBox kind="error" text={error} onRetry={() => void reload()} />
      ) : loading ? (
        <StateBox kind="loading" />
      ) : (
        <>
          {today && (
            <SectionCard icon={<FileText size={18} />} title={`${LEAVE_TYPE_LABEL[today.type]}, ${formatDateId(today.date)}`} aside={<LeaveStatusBadge status={today.status} />}>
              <Alert variant={RESULT[today.status].variant}>{RESULT[today.status].text}</Alert>
              <p className="small my-3">Keterangan: {today.reason || '-'}</p>
              <div className="d-flex flex-wrap align-items-center gap-3">
                {today.evidence_file_url && <a className="small" href={fileUrl(today.evidence_file_url)} target="_blank" rel="noreferrer">Lihat bukti</a>}
                {today.status === 'ditolak' && minutesUntilLeaveDeadline() > 0 && (
                  <>
                    <Link to="/leave-requests/new" className="btn btn-dark">Ajukan Ulang</Link>
                    <span className="small text-secondary">Dapat diajukan ulang sebelum pukul 09.00</span>
                  </>
                )}
              </div>
            </SectionCard>
          )}

          <SectionCard icon={<History size={18} />} title="Riwayat pengajuan">
            {items.length === 0 ? (
              <StateBox kind="empty" text="Belum ada riwayat pengajuan. Ajukan izin atau sakit sebelum pukul 09.00." />
            ) : (
              <ul className="list-group list-group-flush">
                {items.map((item) => (
                  <li key={item.id} className="list-group-item bg-transparent d-flex align-items-center gap-3 px-0">
                    <div className="me-auto">
                      <div className="small fw-medium">{LEAVE_TYPE_LABEL[item.type]}</div>
                      <div className="small text-secondary">{formatShortDate(item.date)}{item.reason && ` · ${item.reason}`}</div>
                    </div>
                    {item.evidence_file_url && <a className="small text-nowrap" href={fileUrl(item.evidence_file_url)} target="_blank" rel="noreferrer">Lihat bukti</a>}
                    <LeaveStatusBadge status={item.status} />
                  </li>
                ))}
              </ul>
            )}
            {data && data.meta.total_pages > 1 && (
              <Pagination
                page={data.meta.page}
                pages={data.meta.total_pages}
                total={data.meta.total}
                offset={(data.meta.page - 1) * data.meta.limit}
                shown={items.length}
                unit="pengajuan"
                onPage={(page) => setFilter((f) => ({ ...f, page }))}
              />
            )}
          </SectionCard>
        </>
      )}
    </div>
  );
}
