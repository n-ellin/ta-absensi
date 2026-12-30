import { History } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { Dropdown } from '@/components/ui/Dropdown';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { TimeInput } from '@/components/ui/TimeInput';
import { PRD_REVISI } from '@/core/prdRevisi';
import { usePermissionLetterUpload } from '../hooks/usePermissionLetterUpload';
import type { PermissionLetterType } from '../interface';
import { dotTime, fileUrl, formatShortDate } from '../utils';
import { EvidenceField } from './EvidenceField';
import { SectionCard } from './SectionCard';

const TEXT = {
  pulang_tatib: {
    title: 'Unggah Surat Pulang', subtitle: 'Surat pulang tatib untuk siswa di kelas Anda', submit: 'Unggah', submitting: 'Mengunggah...',
    note: 'Catatan (opsional)', placeholder: 'Contoh: Dijemput orang tua pukul 10.00', history: 'Riwayat unggahan', empty: 'Belum ada surat yang diunggah.',
  },
  dispensasi: {
    title: 'Ajukan Dispensasi', subtitle: 'Untuk siswa sekelas yang bertugas mewakili sekolah. Lampirkan surat tugas.', submit: 'Ajukan', submitting: 'Mengajukan...',
    note: 'Keperluan', placeholder: 'Contoh: Mewakili sekolah di Lomba Kompetensi Siswa', history: 'Riwayat pengajuan', empty: 'Belum ada dispensasi yang diajukan.',
  },
};

export function PermissionLetterUpload({ type }: { type: PermissionLetterType }) {
  const text = TEXT[type];
  const form = usePermissionLetterUpload(type);
  const { data, error, loading, reload, change } = form.letters;

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{text.title}</h1>
          <p className="page-header__subtitle">{text.subtitle}</p>
        </div>
      </div>

      <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
        <form onSubmit={(e) => void form.submit(e)} className="card-body p-3 p-md-4 d-grid gap-3" noValidate>
          {form.failure && <Alert variant="danger">{form.failure}</Alert>}
          <div className="-mb-4">
            <Dropdown label="Siswa" searchable placeholder="Pilih siswa" options={form.studentOptions} value={form.studentId} onChange={form.setStudent} error={form.errors.studentId?.message} />
          </div>
          <div>
            <label htmlFor="permission-letter-date" className="form-label small fw-medium mb-1">
              Tanggal surat <span className="text-danger">*</span>
            </label>
            <DatePicker
              id="permission-letter-date"
              value={form.letterDate}
              onChange={form.setLetterDate}
              error={form.errors.letterDate?.message}
            />
          </div>
          {PRD_REVISI && type === 'pulang_tatib' && (
            <TimeInput label="Jam pulang" required containerClassName="" value={form.leaveTime} onChange={form.setLeaveTime} error={form.errors.leaveTime?.message} />
          )}
          <EvidenceField file={form.evidence} onChange={form.setEvidence} error={form.errors.evidence?.message} />
          <Input label={text.note} required={type === 'dispensasi'} containerClassName="" placeholder={text.placeholder} error={form.errors.note?.message} {...form.noteField} />
          <div className="d-flex justify-content-end">
            <Button variant="custom" type="submit" className="btn btn-dark" disabled={form.submitting}>
              {form.submitting ? text.submitting : text.submit}
            </Button>
          </div>
        </form>
      </div>

      <SectionCard icon={<History size={18} />} title={text.history}>
        {error ? (
          <StateBox kind="error" text={error} onRetry={() => void reload()} />
        ) : loading || !data ? (
          <StateBox kind="loading" />
        ) : data.items.length === 0 ? (
          <StateBox kind="empty" text={text.empty} />
        ) : (
          <>
            <ul className="list-group list-group-flush">
              {data.items.map((item) => (
                <li key={item.id} className="list-group-item bg-transparent d-flex align-items-center gap-3 px-0">
                  <div className="me-auto">
                    <div className="small fw-medium">{item.student?.name ?? `#${item.student_id}`}</div>
                    <div className="small text-secondary">
                      Tgl surat {formatShortDate(item.letter_date)}{item.leave_time && ` · pulang ${dotTime(item.leave_time)}`} · Unggah {formatShortDate(item.created_at, true)}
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
