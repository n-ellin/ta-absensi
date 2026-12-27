import type { ReactNode } from 'react';
import { Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { StateBox } from '@/components/ui/StateBox';
import { TextareaField } from '@/components/ui/TextareaField';
import { useLeaveRequestPeriodForm } from '../hooks/useLeaveRequestPeriodForm';
import type { LeaveRequestType } from '../interface';
import { ChoiceButtons } from './ChoiceButtons';
import { DurationFields } from './DurationFields';
import { EvidenceField } from './EvidenceField';

/** Form izin/sakit PRD revisi: sehari penuh, jam tertentu, atau sakit sampai 3 hari. */
export function LeaveRequestPeriodForm({ types }: { types: Array<{ value: LeaveRequestType; label: string; icon: ReactNode }> }) {
  const form = useLeaveRequestPeriodForm();
  const sick = form.type === 'sakit';

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Ajukan Izin / Sakit</h1>
          <p className="page-header__subtitle">Isi pengajuan sebelum pukul 09.00 pada tanggal mulai</p>
        </div>
        <Link to="/leave-requests/status" className="btn btn-outline-secondary">Status Pengajuan</Link>
      </div>

      {form.loading ? <StateBox kind="loading" /> : (
        <>
          {form.rejected && (
            <Alert variant="warning">
              Pengajuan sebelumnya ditolak. Anda dapat mengajukan ulang dengan bukti yang lebih jelas sebelum pukul 09.00.
            </Alert>
          )}
          {form.timeLeft && (
            <Alert variant="success" icon={<Clock size={18} />}>
              Sisa waktu pengajuan hari ini: <strong>{form.timeLeft}</strong>. Batas pengajuan pukul 09.00.
            </Alert>
          )}
          <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
            <form onSubmit={(e) => void form.submit(e)} className="card-body p-3 p-md-4 d-grid gap-3" noValidate>
              {form.failure && <Alert variant="danger">{form.failure}</Alert>}
              <ChoiceButtons label="Jenis pengajuan" options={types} value={form.type} onChange={form.setType} error={form.errors.type?.message} />
              <DurationFields
                label={sick ? 'Lama sakit' : 'Lama izin'}
                value={form.duration}
                onChange={form.setDuration}
                errors={form.errors.duration}
                periods={form.periods}
                fixedStart={sick}
                singleDay={!sick}
                hint={sick ? 'Mulai hari ini, paling lama 3 hari. Lebih dari 1 hari wajib surat dokter.' : 'Untuk 1 hari. Bisa diajukan dari hari sebelumnya.'}
              />
              {form.blocked && <Alert variant="warning">{form.blocked}</Alert>}
              <TextareaField label="Keterangan" required containerClassName="" rows={3} placeholder="Contoh: Demam sejak semalam" error={form.errors.reason?.message} {...form.reasonField} />
              <EvidenceField file={form.evidence} onChange={form.setEvidence} error={form.errors.evidence?.message} />
              <div className="sticky-action d-flex gap-2 justify-content-end">
                <Link to="/riwayat-absensi" className="btn btn-outline-secondary d-none d-md-inline-flex">Batal</Link>
                <Button variant="custom" type="submit" className="btn btn-dark flex-grow-1 flex-md-grow-0" disabled={form.submitting || !!form.blocked}>
                  {form.submitting ? 'Mengirim...' : 'Ajukan'}
                </Button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
