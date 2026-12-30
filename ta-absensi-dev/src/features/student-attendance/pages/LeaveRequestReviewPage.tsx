import { FileText } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { StateBox } from '@/components/ui/StateBox';
import { PRD_REVISI } from '@/core/prdRevisi';
import { AttendanceTabs } from '../components/AttendanceTabs';
import { EvidencePreview } from '../components/EvidencePreview';
import { FilterCard, FilterField } from '../components/FilterCard';
import { LeaveDecisionModal } from '../components/LeaveDecisionModal';
import { ReviewTabs } from '../components/ReviewTabs';
import { SectionCard } from '../components/SectionCard';
import { SickLeaveToday } from '../components/SickLeaveToday';
import { LeaveStatusBadge } from '../components/StatusBadge';
import { useLeaveReview } from '../hooks/useLeaveReview';
import { formatPeriod, formatShortDate, LEAVE_TYPE_LABEL } from '../utils';

export default function LeaveRequestReviewPage() {
  const review = useLeaveReview();
  const { items, selected, drafts } = review;
  const name = selected?.student?.name ?? `Siswa #${selected?.student_id}`;

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Tinjau Pengajuan Izin/Sakit</h1>
          <p className="page-header__subtitle">{drafts > 0 ? `${drafts} pengajuan menunggu ditinjau` : 'Tidak ada pengajuan yang menunggu'}</p>
        </div>
      </div>
      <AttendanceTabs />
      {PRD_REVISI && <ReviewTabs />}

      <FilterCard>
        <FilterField label="Tanggal" htmlFor="tinjau-tanggal">
          <DatePicker id="tinjau-tanggal" value={review.date} onChange={review.setDate} />
        </FilterField>
      </FilterCard>

      {review.error ? (
        <StateBox kind="error" text={review.error} onRetry={() => void review.reload()} />
      ) : review.loading ? (
        <StateBox kind="loading" />
      ) : (
        <div className="row g-3">
          <div className={selected ? 'col-12 col-lg-5' : 'col-12'}>
            <SickLeaveToday
              title={review.isToday ? undefined : `Izin/Sakit ${formatShortDate(review.date)}`}
              items={items}
              emptyText="Tidak ada pengajuan yang menunggu ditinjau. Pengajuan baru dari siswa akan tampil di sini."
              action={(item) => (
                <Button variant="custom" type="button" className={`btn btn-sm ${item.id === selected?.id ? 'btn-dark' : 'btn-outline-secondary'}`} aria-pressed={item.id === selected?.id} onClick={() => review.select(item.id)}>
                  {item.status === 'draft' ? 'Tinjau' : 'Lihat'}
                </Button>
              )}
            />
          </div>
          {selected && (
            <div className="col-12 col-lg-7">
              <SectionCard icon={<FileText size={18} />} title={`Pratinjau bukti — ${name}`} aside={<LeaveStatusBadge status={selected.status} />}>
                <p className="small text-secondary mb-1">
                  {[selected.class?.name, LEAVE_TYPE_LABEL[selected.type], (selected.start_time || selected.end_date) && formatPeriod(selected), `Diajukan ${formatShortDate(selected.created_at, true)}`].filter(Boolean).join(' · ')}
                </p>
                <p className="small mb-3">Keterangan: {selected.reason || '-'}</p>
                {selected.evidence_file_url
                  ? <EvidencePreview path={selected.evidence_file_url} alt={`Bukti ${name}`} />
                  : <Alert variant="warning">Pengajuan ini tidak memiliki bukti.</Alert>}
                {selected.status === 'draft' && (
                  <div className="d-flex gap-2 justify-content-end mt-3">
                    <Button variant="custom" type="button" className="btn btn-outline-danger" onClick={() => review.ask('reject')}>Tolak</Button>
                    <Button variant="custom" type="button" className="btn btn-dark" onClick={() => review.ask('approve')}>Setujui</Button>
                  </div>
                )}
              </SectionCard>
            </div>
          )}
        </div>
      )}

      <LeaveDecisionModal review={review} />
    </div>
  );
}
