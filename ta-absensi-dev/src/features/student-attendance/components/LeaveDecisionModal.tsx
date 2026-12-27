import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal/Modal';
import type { useLeaveReview } from '../hooks/useLeaveReview';
import { formatDateId, formatPeriod, LEAVE_TYPE_LABEL, STATUS_LABEL } from '../utils';

export function LeaveDecisionModal({ review }: { review: ReturnType<typeof useLeaveReview> }) {
  const { selected, confirming, saving, failure } = review;
  if (!selected || !confirming) return null;
  const approve = confirming === 'approve';
  const name = selected.student?.name ?? `Siswa #${selected.student_id}`;
  const day = review.isToday ? 'hari ini' : `pada ${formatDateId(selected.date)}`;

  return (
    <Modal
      open
      onClose={review.cancel}
      variant="dialog"
      size="md"
      title={approve ? 'Setujui pengajuan?' : 'Tolak pengajuan?'}
      description={`${name} · ${LEAVE_TYPE_LABEL[selected.type]} · ${selected.start_time || selected.end_date ? formatPeriod(selected) : formatDateId(selected.date)}`}
      footer={
        <>
          <Button variant="custom" type="button" className="btn btn-outline-secondary" onClick={review.cancel} disabled={saving}>Batal</Button>
          <Button variant="custom" type="button" className={`btn ${approve ? 'btn-dark' : 'btn-danger'}`} onClick={() => void review.confirm()} disabled={saving || failure?.outdated}>
            {saving ? 'Memproses...' : approve ? 'Ya, setujui' : 'Ya, tolak'}
          </Button>
        </>
      }
    >
      <div className="d-flex flex-column gap-3">
        {failure && (
          <Alert variant={failure.outdated ? 'warning' : 'danger'} action={failure.outdated ? { label: 'Muat ulang', onClick: review.refresh } : undefined}>
            {failure.message}
          </Alert>
        )}
        <p className="small mb-0">
          {approve
            ? `Menyetujui akan mengisi ${selected.start_time || selected.end_date ? `jadwal pelajaran ${name} pada waktu yang diajukan` : `seluruh jadwal pelajaran ${name} ${day}`} menjadi ${STATUS_LABEL[selected.type]} (kegiatan sekolah ikut disinkronkan) dan mengirim notifikasi ke siswa.`
            : `Menolak akan mencatat ${name} Alpha pada jadwal pelajaran ${day} yang belum tercatat Hadir, dan mengirim notifikasi ke siswa.`}
        </p>
        {!approve && <Alert variant="warning">Status Hadir yang sudah tercatat di kelas tidak akan ditimpa.</Alert>}
      </div>
    </Modal>
  );
}
