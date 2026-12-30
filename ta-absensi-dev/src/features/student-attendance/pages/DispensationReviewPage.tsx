import { ClipboardList, FileText } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { AttendanceTabs } from '../components/AttendanceTabs';
import { DispensationDecisionModal } from '../components/DispensationDecisionModal';
import { EvidencePreview } from '../components/EvidencePreview';
import { ReviewTabs } from '../components/ReviewTabs';
import { SectionCard } from '../components/SectionCard';
import { LeaveStatusBadge } from '../components/StatusBadge';
import { useDispensationReview } from '../hooks/useDispensationReview';
import { formatPeriod, formatShortDate } from '../utils';

export default function DispensationReviewPage() {
  const review = useDispensationReview();
  const { list, items, selected } = review;
  const meta = list.data?.meta;

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Tinjau Pengajuan</h1>
          <p className="page-header__subtitle">{meta?.total ? `${meta.total} dispensasi menunggu ditinjau` : 'Dispensasi dari Siswa Inti kelas Anda'}</p>
        </div>
      </div>
      <AttendanceTabs />
      <ReviewTabs />

      {list.error ? (
        <StateBox kind="error" text={list.error} onRetry={list.retry} />
      ) : !meta ? (
        <StateBox kind="loading" />
      ) : !selected ? (
        <StateBox kind="empty" text="Tidak ada dispensasi yang menunggu ditinjau." />
      ) : (
        <div className="row g-3">
          <div className="col-12 col-lg-5">
            <SectionCard icon={<ClipboardList size={18} />} title="Pengajuan Dispensasi">
              <ul className="list-group list-group-flush">
                {items.map((item) => (
                  <li key={item.id} className="list-group-item bg-transparent d-flex align-items-center gap-2 px-0">
                    <div className="me-auto">
                      <div className="small fw-medium">{item.student?.name ?? `#${item.student_id}`}</div>
                      <div className="small text-secondary">{formatPeriod(item)}</div>
                    </div>
                    <LeaveStatusBadge status={item.status} />
                    <Button variant="custom" type="button" className={`btn btn-sm ${item.id === selected.id ? 'btn-dark' : 'btn-outline-secondary'}`} aria-pressed={item.id === selected.id} onClick={() => review.select(item.id)}>Tinjau</Button>
                  </li>
                ))}
              </ul>
              {meta.total_pages > 1 && (
                <Pagination page={meta.page} pages={meta.total_pages} total={meta.total} offset={(meta.page - 1) * meta.limit} shown={items.length} unit="dispensasi" onPage={(page) => list.change({ page })} />
              )}
            </SectionCard>
          </div>
          <div className="col-12 col-lg-7">
            <SectionCard icon={<FileText size={18} />} title={`Surat tugas — ${selected.student?.name ?? `Siswa #${selected.student_id}`}`} aside={<LeaveStatusBadge status={selected.status} />}>
              <p className="small text-secondary mb-1">
                {[formatPeriod(selected), !selected.start_time && 'Sehari penuh', `Diajukan ${selected.requester_name ?? ''} ${formatShortDate(selected.created_at, true)}`.replace(/ +/g, ' ')].filter(Boolean).join(' · ')}
              </p>
              <p className="small mb-3">Keperluan: {selected.purpose}</p>
              {selected.evidence_file_url
                ? <EvidencePreview path={selected.evidence_file_url} alt="Surat tugas" />
                : <Alert variant="warning">Pengajuan ini tidak memiliki surat tugas.</Alert>}
              <div className="d-flex gap-2 justify-content-end mt-3">
                <Button variant="custom" type="button" className="btn btn-outline-danger" onClick={() => review.ask('reject')}>Tolak</Button>
                <Button variant="custom" type="button" className="btn btn-dark" onClick={() => review.ask('approve')}>Setujui</Button>
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      <DispensationDecisionModal review={review} />
    </div>
  );
}
