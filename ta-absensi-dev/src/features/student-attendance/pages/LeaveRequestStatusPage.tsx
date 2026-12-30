import { Calendar, FileText, History, Paperclip, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { PRD_REVISI } from '@/core/prdRevisi';
import { LeaveRequestCard } from '../components/LeaveRequestCard';
import { SectionCard } from '../components/SectionCard';
import { LeaveStatusBadge } from '../components/StatusBadge';
import { useMyLeaveRequests } from '../hooks/useMyLeaveRequests';
import { useOpenedLeaveRequest } from '../hooks/useOpenedLeaveRequest';
import { fileUrl, formatPeriod, LEAVE_TYPE_LABEL } from '../utils';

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
        <div className="d-flex flex-wrap gap-2">
          {PRD_REVISI && <Link to="/dispensasi" className="btn btn-outline-secondary">Dispensasi Saya</Link>}
          <Link to="/leave-requests/new" className="btn btn-dark d-inline-flex align-items-center gap-2">
            <Plus size={16} aria-hidden="true" />
            Ajukan Izin/Sakit
          </Link>
        </div>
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
              <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="d-flex flex-column flex-sm-row align-items-sm-center gap-3 p-3 border rounded-3"
                    style={{ borderColor: 'var(--color-border-light)', backgroundColor: 'var(--color-bg-card)' }}
                  >
                    <div className="d-flex align-items-start gap-3 me-auto min-w-0">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                        style={{
                          width: 38,
                          height: 38,
                          backgroundColor: 'var(--color-bg-soft)',
                          color: 'var(--color-brand-primary)',
                        }}
                        aria-hidden="true"
                      >
                        <FileText size={18} />
                      </span>
                      <div className="min-w-0">
                        <div className="fw-semibold" style={{ fontSize: '0.875rem', color: 'var(--color-text-primary)' }}>
                          {LEAVE_TYPE_LABEL[item.type]}
                        </div>
                        <div className="d-flex align-items-center gap-1 text-secondary mt-1" style={{ fontSize: '0.78rem' }}>
                          <Calendar size={13} aria-hidden="true" />
                          <span>{formatPeriod(item)}</span>
                        </div>
                        {item.reason && (
                          <div className="text-secondary mt-1 text-truncate" style={{ fontSize: '0.8125rem' }}>
                            {item.reason}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      {item.evidence_file_url && (
                        <a
                          className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 text-nowrap"
                          href={fileUrl(item.evidence_file_url)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Paperclip size={14} aria-hidden="true" />
                          Lihat bukti
                        </a>
                      )}
                      <LeaveStatusBadge status={item.status} />
                    </div>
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
