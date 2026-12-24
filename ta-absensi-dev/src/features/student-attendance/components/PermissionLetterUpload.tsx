import { DoorOpen, FileBadge, History } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { usePermissionLetterUpload } from '../hooks/usePermissionLetterUpload';
import { EVIDENCE_ACCEPT } from '../schemas/evidenceSchema';
import { fileUrl, formatShortDate, LETTER_TYPE_LABEL } from '../utils';
import { ChoiceButtons } from './ChoiceButtons';
import { SectionCard } from './SectionCard';

const TYPES = [
  { value: 'pulang_tatib' as const, label: LETTER_TYPE_LABEL.pulang_tatib, icon: <DoorOpen size={20} /> },
  { value: 'dispensasi' as const, label: LETTER_TYPE_LABEL.dispensasi, icon: <FileBadge size={20} /> },
];

export function PermissionLetterUpload() {
  const form = usePermissionLetterUpload();
  const { data, error, loading, reload, change } = form.letters;

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Unggah Surat</h1>
          <p className="page-header__subtitle">Surat untuk siswa di kelas Anda</p>
        </div>
      </div>

      <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
        <form onSubmit={(e) => void form.submit(e)} className="card-body p-3 p-md-4 d-grid gap-3" noValidate>
          {form.failure && <Alert variant="danger">{form.failure}</Alert>}
          <ChoiceButtons label="Jenis surat" options={TYPES} value={form.type} onChange={form.setType} />
          <div className="-mb-4">
            <Dropdown label="Siswa" searchable placeholder="Pilih siswa" options={form.studentOptions} value={form.studentId} onChange={form.setStudent} error={form.errors.studentId?.message} />
          </div>
          <Input label="Tanggal surat" required containerClassName="" type="date" error={form.errors.letterDate?.message} {...form.dateField} />
          <Input
            key={form.fileKey}
            label="Bukti"
            required
            containerClassName=""
            type="file"
            accept={EVIDENCE_ACCEPT}
            helperText="JPG, PNG, WEBP, atau PDF, maksimal 5 MB"
            error={form.errors.evidence?.message}
            onChange={(e) => form.setEvidence(e.target.files?.[0])}
          />
          <Input label="Catatan (opsional)" containerClassName="" placeholder="Contoh: Dijemput orang tua pukul 10.00" error={form.errors.note?.message} {...form.noteField} />
          <div className="d-flex justify-content-end">
            <Button variant="custom" type="submit" className="btn btn-dark" disabled={form.submitting}>
              {form.submitting ? 'Mengunggah...' : 'Unggah'}
            </Button>
          </div>
        </form>
      </div>

      <SectionCard icon={<History size={18} />} title="Riwayat unggahan">
        {error ? (
          <StateBox kind="error" text={error} onRetry={() => void reload()} />
        ) : loading || !data ? (
          <StateBox kind="loading" />
        ) : data.items.length === 0 ? (
          <StateBox kind="empty" text="Belum ada surat yang diunggah." />
        ) : (
          <>
            <ul className="list-group list-group-flush">
              {data.items.map((item) => (
                <li key={item.id} className="list-group-item bg-transparent d-flex align-items-center gap-3 px-0">
                  <div className="me-auto">
                    <div className="small fw-medium">{item.student?.name ?? `#${item.student_id}`}</div>
                    <div className="small text-secondary">
                      {LETTER_TYPE_LABEL[item.type]} · Tgl surat {formatShortDate(item.letter_date)} · Unggah {formatShortDate(item.created_at, true)}
                      {item.note && ` · ${item.note}`}
                    </div>
                  </div>
                  {item.evidence_file_url && <a className="small" href={fileUrl(item.evidence_file_url)} target="_blank" rel="noreferrer">Lihat</a>}
                </li>
              ))}
            </ul>
            <Pagination
              page={data.meta.page}
              pages={data.meta.total_pages}
              total={data.meta.total}
              offset={(data.meta.page - 1) * data.meta.limit}
              shown={data.items.length}
              unit="surat"
              onPage={(page) => change({ page })}
            />
          </>
        )}
      </SectionCard>
    </div>
  );
}
