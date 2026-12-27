import { History } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { TextareaField } from '@/components/ui/TextareaField';
import { useDispensationForm } from '../hooks/useDispensationForm';
import { DispensationItems } from './DispensationItems';
import { DurationFields } from './DurationFields';
import { EvidenceField } from './EvidenceField';
import { SectionCard } from './SectionCard';

export function DispensationForm() {
  const form = useDispensationForm();
  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Ajukan Dispensasi</h1>
          <p className="page-header__subtitle">Untuk siswa sekelas yang bertugas mewakili sekolah. Ajukan sebelum kegiatan dimulai.</p>
        </div>
      </div>

      <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
        <form onSubmit={(e) => void form.submit(e)} className="card-body p-3 p-md-4 d-grid gap-3" noValidate>
          {form.failure && <Alert variant="danger">{form.failure}</Alert>}
          <div className="-mb-4">
            <Dropdown multiple label="Siswa (bisa lebih dari satu)" searchable placeholder="Pilih siswa" options={form.studentOptions} value={form.studentIds} onChange={form.setStudents} error={form.errors.studentIds?.message} />
          </div>
          <DurationFields label="Lama dispensasi" value={form.duration} onChange={form.setDuration} errors={form.errors.duration} periods={form.periods} />
          <TextareaField label="Keperluan" required containerClassName="" rows={3} placeholder="Contoh: Mewakili sekolah di Lomba Kompetensi Siswa" error={form.errors.purpose?.message} {...form.purposeField} />
          <EvidenceField label="Surat tugas" file={form.evidence} onChange={form.setEvidence} error={form.errors.evidence?.message} />
          <div className="d-flex justify-content-end">
            <Button variant="custom" type="submit" className="btn btn-dark" disabled={form.submitting}>
              {form.submitting ? 'Mengajukan...' : 'Ajukan'}
            </Button>
          </div>
        </form>
      </div>

      <SectionCard icon={<History size={18} />} title="Riwayat pengajuan Anda">
        <DispensationItems list={form.history} title={(item) => item.student?.name ?? `#${item.student_id}`} emptyText="Belum ada dispensasi yang diajukan." />
      </SectionCard>
    </div>
  );
}
