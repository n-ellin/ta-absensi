import { Eye, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { Dropdown } from '@/components/ui/Dropdown';
import { Modal } from '@/components/ui/Modal/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { Table } from '@/components/ui/Table';
import { PRD_REVISI } from '@/core/prdRevisi';
import { usePermissionLetterListPage } from '../hooks/usePermissionLetterListPage';
import type { PermissionLetterType } from '../interface';
import { dotTime, formatShortDate, LETTER_TYPE_LABEL } from '../utils';
import { AttendanceTabs } from './AttendanceTabs';
import { EvidencePreview } from './EvidencePreview';
import { FilterCard, FilterField } from './FilterCard';
import { LetterTypeBadge } from './StatusBadge';

const TYPE_OPTIONS = [
  { value: '', label: 'Semua jenis' },
  { value: 'pulang_tatib', label: LETTER_TYPE_LABEL.pulang_tatib },
  { value: 'dispensasi', label: LETTER_TYPE_LABEL.dispensasi },
];

export function PermissionLetterList() {
  const page = usePermissionLetterListPage();
  const { filter, data, preview, change } = page;

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Surat yang Diunggah</h1>
          <p className="page-header__subtitle">{page.subtitle}</p>
        </div>
      </div>
      {!page.own && <AttendanceTabs />}

      <FilterCard>
        {page.showClass && (
          <FilterField>
            <Dropdown label="Kelas" options={page.classOptions} value={String(filter.class_id ?? '')} onChange={(id) => change({ class_id: Number(id) || undefined })} />
          </FilterField>
        )}
        <FilterField label="Tanggal" htmlFor="surat-tanggal">
          <DatePicker id="surat-tanggal" mode="range" clearable value={{ start: filter.date_from ?? '', end: filter.date_to ?? '' }} onChange={({ start, end }) => change({ date_from: start || undefined, date_to: end || undefined })} />
        </FilterField>
        {!PRD_REVISI && <FilterField>
          <Dropdown label="Jenis surat" searchable={false} options={TYPE_OPTIONS} value={filter.type ?? ''} onChange={(type) => change({ type: type as PermissionLetterType | '' })} />
        </FilterField>}
      </FilterCard>

      {page.error ? (
        <StateBox kind="error" text={page.error} onRetry={() => void page.reload()} />
      ) : page.loading || !data ? (
        <StateBox kind="loading" />
      ) : (
        <div>
          <Table
            data={data.items}
            rowKey={(item) => item.id}
            card={(item) => (
              <div className="d-flex gap-3">
                <span className="letter-card__icon" aria-hidden="true"><FileText size={22} /></span>
                <div className="d-grid gap-1 justify-items-start min-w-0">
                  <strong className="fw-semibold">{item.student?.name ?? `#${item.student_id}`}</strong>
                  <div><LetterTypeBadge type={item.type} /></div>
                  <div className="text-secondary">{page.className(item.class_id)} · Tgl surat {formatShortDate(item.letter_date)}{item.leave_time && ` · pulang ${dotTime(item.leave_time)}`} · unggah {formatShortDate(item.created_at, true)} · oleh {item.uploader_name || `#${item.uploaded_by}`}</div>
                  {item.note && <div className="text-secondary">Catatan: {item.note}</div>}
                  {item.evidence_file_url && (
                    <Button variant="custom" type="button" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2 mt-1 justify-self-start" onClick={() => page.setPreview(item)}>
                      <Eye size={14} /> Lihat
                    </Button>
                  )}
                </div>
              </div>
            )}
            emptyText="Belum ada surat yang diunggah. Surat dari Siswa Inti akan tampil di sini."
            columns={[
              { key: 'siswa', header: 'Siswa', render: (item) => (
                <>
                  <div className="fw-medium">{item.student?.name ?? `#${item.student_id}`}</div>
                  {item.note && <div className="small text-secondary">Catatan: {item.note}</div>}
                </>
              ) },
              { key: 'kelas', header: 'Kelas', render: (item) => page.className(item.class_id) },
              PRD_REVISI
                ? { key: 'pulang', header: 'Jam pulang', render: (item) => item.leave_time ? dotTime(item.leave_time) : '-' }
                : { key: 'jenis', header: 'Jenis surat', render: (item) => <LetterTypeBadge type={item.type} /> },
              { key: 'tanggal', header: 'Tanggal surat', render: (item) => formatShortDate(item.letter_date) },
              { key: 'unggah', header: 'Tanggal unggah', render: (item) => formatShortDate(item.created_at, true) },
              { key: 'oleh', header: 'Diunggah oleh', render: (item) => item.uploader_name || `#${item.uploaded_by}` },
              { key: 'pratinjau', header: 'Pratinjau', render: (item) => item.evidence_file_url ? (
                <Button variant="custom" type="button" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2" onClick={() => page.setPreview(item)}>
                  <Eye size={14} /> Lihat
                </Button>
              ) : '-' },
            ]}
          />
          <Pagination
            page={data.meta.page}
            pages={data.meta.total_pages}
            total={data.meta.total}
            offset={(data.meta.page - 1) * data.meta.limit}
            shown={data.items.length}
            unit="surat"
            onPage={(next) => change({ page: next })}
          />
        </div>
      )}

      {preview && (
        <Modal
          open
          onClose={() => page.setPreview(null)}
          variant="dialog"
          size="lg"
          title={`Pratinjau surat — ${preview.student?.name ?? `Siswa #${preview.student_id}`}`}
          description={`${LETTER_TYPE_LABEL[preview.type]} · ${formatShortDate(preview.letter_date)}`}
          footer={<Button variant="custom" type="button" className="btn btn-outline-secondary" onClick={() => page.setPreview(null)}>Tutup</Button>}
        >
          <EvidencePreview path={preview.evidence_file_url} alt="Surat yang diunggah" />
        </Modal>
      )}
    </div>
  );
}
