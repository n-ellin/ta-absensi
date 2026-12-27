import { Eye, History } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { Dropdown } from '@/components/ui/Dropdown';
import { Modal } from '@/components/ui/Modal/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { Table } from '@/components/ui/Table';
import type { useDispensationHistory } from '../hooks/useDispensations';
import type { LeaveRequestStatus } from '../interface';
import type { DispensationResponse } from '../interface/dispensation';
import { dotTime, formatPeriod } from '../utils';
import { AttendanceTabs } from './AttendanceTabs';
import { DispensationItems } from './DispensationItems';
import { EvidencePreview } from './EvidencePreview';
import { FilterCard, FilterField } from './FilterCard';
import { SectionCard } from './SectionCard';
import { LeaveStatusBadge } from './StatusBadge';

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'draft', label: 'Draft' },
  { value: 'disetujui', label: 'Disetujui' },
  { value: 'ditolak', label: 'Ditolak' },
];

type Page = ReturnType<typeof useDispensationHistory>;

export function MyDispensations({ page }: { page: Page }) {
  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Dispensasi Saya</h1>
          <p className="page-header__subtitle">Dispensasi yang diajukan Siswa Inti untuk Anda</p>
        </div>
      </div>
      <SectionCard icon={<History size={18} />} title="Riwayat dispensasi">
        <DispensationItems list={page} title={(item) => item.purpose} emptyText="Belum ada dispensasi untuk Anda." />
      </SectionCard>
    </div>
  );
}

export function DispensationHistory({ page }: { page: Page }) {
  const { data, filter, change, preview } = page;
  const nameOf = (item: DispensationResponse) => item.student?.name ?? `#${item.student_id}`;
  const lihat = (item: DispensationResponse) => item.evidence_file_url ? (
    <Button variant="custom" type="button" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2" aria-label={`Lihat surat tugas ${nameOf(item)}`} onClick={() => page.setPreview(item)}>
      <Eye size={14} /> Lihat
    </Button>
  ) : '-';

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Riwayat Dispensasi</h1>
          <p className="page-header__subtitle">{page.subtitle}</p>
        </div>
      </div>
      <AttendanceTabs />

      <FilterCard>
        {page.showClass && (
          <FilterField>
            <Dropdown label="Kelas" options={page.classOptions} value={String(filter.class_id ?? '')} onChange={(id) => change({ class_id: Number(id) || undefined })} />
          </FilterField>
        )}
        <FilterField label="Tanggal" htmlFor="dispensasi-tanggal">
          <DatePicker id="dispensasi-tanggal" mode="range" clearable value={{ start: filter.date_from ?? '', end: filter.date_to ?? '' }} onChange={({ start, end }) => change({ date_from: start || undefined, date_to: end || undefined })} />
        </FilterField>
        <FilterField>
          <Dropdown label="Status" searchable={false} options={STATUS_OPTIONS} value={filter.status ?? ''} onChange={(status) => change({ status: status as LeaveRequestStatus | '' })} />
        </FilterField>
      </FilterCard>

      {page.error ? (
        <StateBox kind="error" text={page.error} onRetry={page.retry} />
      ) : !data ? (
        <StateBox kind="loading" />
      ) : (
        <div>
          <Table
            data={data.items}
            rowKey={(item) => item.id}
            emptyText="Belum ada dispensasi pada filter ini."
            card={(item) => (
              <div className="d-grid gap-1 justify-items-start">
                <div className="d-flex align-items-center gap-2"><strong className="fw-semibold">{nameOf(item)}</strong><LeaveStatusBadge status={item.status} /></div>
                <div className="text-secondary">{page.className(item)} · {formatPeriod(item)}{!item.start_time && ' · Sehari penuh'}</div>
                <div className="text-secondary">{item.purpose}</div>
                <div>{lihat(item)}</div>
              </div>
            )}
            columns={[
              { key: 'siswa', header: 'Siswa', render: (item) => <><div className="fw-medium">{nameOf(item)}</div><div className="small text-secondary">{item.purpose}</div></> },
              { key: 'kelas', header: 'Kelas', render: (item) => page.className(item) },
              { key: 'status', header: 'Status', render: (item) => <LeaveStatusBadge status={item.status} /> },
              { key: 'tanggal', header: 'Tanggal', render: (item) => formatPeriod({ date: item.date, end_date: item.end_date }) },
              { key: 'lama', header: 'Lama', render: (item) => item.start_time ? `${dotTime(item.start_time)}–${dotTime(item.end_time)}` : 'Sehari penuh' },
              { key: 'oleh', header: 'Diajukan oleh', render: (item) => item.requester_name || `#${item.requested_by}` },
              { key: 'surat', header: 'Surat tugas', render: lihat },
            ]}
          />
          <Pagination
            page={data.meta.page} pages={data.meta.total_pages} total={data.meta.total}
            offset={(data.meta.page - 1) * data.meta.limit} shown={data.items.length} unit="dispensasi" onPage={(next) => change({ page: next })}
          />
        </div>
      )}

      {preview && (
        <Modal
          open onClose={() => page.setPreview(null)} variant="dialog" size="lg"
          title={`Surat tugas — ${nameOf(preview)}`} description={formatPeriod(preview)}
          footer={<Button variant="custom" type="button" className="btn btn-outline-secondary" onClick={() => page.setPreview(null)}>Tutup</Button>}
        >
          <EvidencePreview path={preview.evidence_file_url} alt="Surat tugas" />
        </Modal>
      )}
    </div>
  );
}
