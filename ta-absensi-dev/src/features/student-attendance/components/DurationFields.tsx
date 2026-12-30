import { CalendarDays, Clock } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { DatePicker } from '@/components/ui/DatePicker';
import { Dropdown } from '@/components/ui/Dropdown';
import type { useLessonPeriods } from '../hooks/useLessonPeriods';
import type { DurationValues } from '../schemas/durationSchema';
import { ChoiceButtons } from './ChoiceButtons';

const SPANS = [
  { value: 'penuh' as const, label: 'Sehari penuh', icon: <CalendarDays size={20} /> },
  { value: 'jam' as const, label: 'Jam tertentu', icon: <Clock size={20} /> },
];

type Props = {
  label: string;
  value: DurationValues;
  onChange: (patch: Partial<DurationValues>) => void;
  errors?: Partial<Record<keyof DurationValues, { message?: string }>>;
  periods: ReturnType<typeof useLessonPeriods>;
  /** Tanggal mulai tidak bisa diubah (izin sakit selalu mulai hari ini). */
  fixedStart?: boolean;
  /** Pengajuan hanya untuk satu hari. */
  singleDay?: boolean;
  hint?: string;
};

export function DurationFields({ label, value, onChange, errors, periods, fixedStart, singleDay, hint }: Props) {
  const oneDay = value.date === value.endDate;
  const options = periods.data ?? [];
  const setStart = (date: string) => onChange({ date, endDate: singleDay || value.endDate < date ? date : value.endDate, from: '', to: '' });

  return (
    <>
      <div className="row g-3">
        <div className={singleDay ? 'col-12' : 'col-12 col-md-6'}>
          <div className="ui-field">
            <label className="ui-field__label" htmlFor="pengajuan-mulai">{singleDay ? 'Tanggal' : 'Tanggal mulai'}<span className="ui-field__required" aria-hidden="true">*</span></label>
            <DatePicker id="pengajuan-mulai" value={value.date} disabled={fixedStart} onChange={setStart} error={errors?.date?.message} />
          </div>
        </div>
        {!singleDay && (
          <div className="col-12 col-md-6">
            <div className="ui-field">
              <label className="ui-field__label" htmlFor="pengajuan-selesai">Tanggal selesai<span className="ui-field__required" aria-hidden="true">*</span></label>
              <DatePicker id="pengajuan-selesai" value={value.endDate} onChange={(endDate) => onChange({ endDate })} error={errors?.endDate?.message} />
            </div>
          </div>
        )}
        {hint && <p className="small text-secondary mb-0">{hint}</p>}
      </div>

      {oneDay ? (
        <ChoiceButtons label={label} options={SPANS} value={value.span} onChange={(span) => onChange({ span })} />
      ) : (
        <p className="small text-secondary mb-0">Pengajuan lebih dari satu hari selalu sehari penuh.</p>
      )}

      {oneDay && value.span === 'jam' && (periods.error ? (
        <Alert variant="danger" action={{ label: 'Coba lagi', onClick: periods.retry }}>Jam pelajaran gagal dimuat.</Alert>
      ) : periods.data?.length === 0 ? (
        <Alert variant="warning">Tidak ada jam pelajaran pada tanggal ini.</Alert>
      ) : (
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <Dropdown label="Dari jam ke-" searchable={false} placeholder={periods.data ? 'Pilih jam' : 'Memuat...'} disabled={!periods.data} options={options} value={value.from} onChange={(from) => onChange({ from })} error={errors?.from?.message} />
          </div>
          <div className="col-12 col-md-6">
            <Dropdown label="Sampai jam ke-" searchable={false} placeholder={periods.data ? 'Pilih jam' : 'Memuat...'} disabled={!periods.data} options={options} value={value.to} onChange={(to) => onChange({ to })} error={errors?.to?.message} />
          </div>
        </div>
      ))}
    </>
  );
}
