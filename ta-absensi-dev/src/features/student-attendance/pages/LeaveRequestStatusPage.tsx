import { History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { LeaveRequestCard } from '../components/LeaveRequestCard';
import { SectionCard } from '../components/SectionCard';
import { LeaveStatusBadge } from '../components/StatusBadge';
import { useMyLeaveRequests } from '../hooks/useMyLeaveRequests';
import { useOpenedLeaveRequest } from '../hooks/useOpenedLeaveRequest';
import { fileUrl, formatShortDate, LEAVE_TYPE_LABEL } from '../utils';

export default function LeaveRequestStatusPage() {
  const { setFilter, data, items, today, loading, error, reload } = useMyLeaveRequests();
  const { opened, close } = useOpenedLeaveRequest();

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
          {opened && opened.id !== today?.id && <LeaveRequestCard item={opened} onClose={close} />}
          {today && <LeaveRequestCard item={today} isToday />}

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
