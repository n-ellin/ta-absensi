import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal/Modal';
import { TextareaField } from '@/components/ui/TextareaField';
import type { useEditAttendance } from '../hooks/useEditAttendance';
import { formatDateId, formatTime } from '../utils';
import { AttendanceStatusChips } from './AttendanceStatusChips';
import { StatusBadge } from './StatusBadge';

export function EditAttendanceModal({ edit }: { edit: ReturnType<typeof useEditAttendance> }) {
  const { editing: item, saving, failure } = edit;
  if (!item) return null;
  const schedule = item.schedule;

  return (
    <Modal
      open
      onClose={edit.close}
      variant="dialog"
      size="md"
      title={`Ubah Absensi — ${item.student?.name ?? `Siswa #${item.student_id}`}, ${formatDateId(schedule?.date)}, ${formatTime(schedule?.start_time)}-${formatTime(schedule?.end_time)}`}
      description={[item.class?.name, schedule?.subject?.name].filter(Boolean).join(' · ')}
      footer={
        <>
          <Button variant="custom" type="button" className="btn btn-outline-secondary" onClick={edit.close} disabled={saving}>Batal</Button>
          <Button variant="custom" type="button" className="btn btn-dark" onClick={() => void edit.save()} disabled={saving || failure?.outdated}>
            {saving ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </>
      }
    >
      <div className="d-flex flex-column gap-3">
        {failure && (
          <Alert variant={failure.outdated ? 'warning' : 'danger'} action={failure.outdated ? { label: 'Muat ulang', onClick: edit.refresh } : undefined}>
            {failure.message}
          </Alert>
        )}
        <div className="d-flex align-items-center gap-2 rounded-3 p-3 small" style={{ backgroundColor: 'var(--color-surface-summary)' }}>
          Sebelumnya: <StatusBadge status={item.status} />
        </div>
        <div className="ui-field">
          <span className="ui-field__label">Status baru</span>
          <AttendanceStatusChips compact value={edit.status} onChange={edit.setStatus} disabled={saving} />
        </div>
        <TextareaField
          label="Catatan (opsional)"
          containerClassName=""
          placeholder="Contoh: Dikonfirmasi lewat telepon orang tua"
          maxLength={500}
          value={edit.note}
          onChange={(e) => edit.setNote(e.target.value)}
        />
      </div>
    </Modal>
  );
}
