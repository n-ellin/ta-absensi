import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal/Modal';
import type { useDispensationReview } from '../hooks/useDispensationReview';
import { formatPeriod } from '../utils';

export function DispensationDecisionModal({ review }: { review: ReturnType<typeof useDispensationReview> }) {
  const { selected, confirming, saving, failure } = review;
  if (!selected || !confirming) return null;
  const approve = confirming === 'approve';
  const name = selected.student?.name ?? `Siswa #${selected.student_id}`;

  return (
    <Modal
      open
      onClose={review.cancel}
      variant="dialog"
      size="md"
      title={approve ? 'Setujui dispensasi?' : 'Tolak dispensasi?'}
      description={`${name} · ${formatPeriod(selected)}`}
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
            ? `Menyetujui akan mengisi status Dispensasi untuk ${name} pada waktu yang diajukan, lalu mengirim notifikasi ke siswa dan Siswa Inti.`
            : `Menolak tidak mengisi status absensi apa pun. ${name} dianggap tetap mengikuti pelajaran, dan notifikasi dikirim ke siswa dan Siswa Inti.`}
        </p>
        {approve && <Alert variant="warning">Status Hadir, Izin, atau Sakit yang sudah tercatat tidak akan ditimpa.</Alert>}
      </div>
    </Modal>
  );
}
