import { History, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { Dropdown } from '@/components/ui/Dropdown';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { Table } from '@/components/ui/Table';
import { AttendanceTabs } from '../components/AttendanceTabs';
import { EditAttendanceModal } from '../components/EditAttendanceModal';
import { FilterCard, FilterField } from '../components/FilterCard';
import { StatusBadge } from '../components/StatusBadge';
import { useAttendanceListPage } from '../hooks/useAttendanceListPage';
import type { AttendanceStatus, StudentAttendanceResponse } from '../interface';
import { ATTENDANCE_STATUS_OPTIONS, formatShortDate, formatTime } from '../utils';

const STATUS_OPTIONS = [{ value: '', label: 'Semua status' }, ...ATTENDANCE_STATUS_OPTIONS];

export default function AttendanceListPage() {
  const page = useAttendanceListPage();
  const { filter, data, loading, error, change } = page;

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{page.title}</h1>
          <p className="page-header__subtitle">{page.subtitle}</p>
        </div>
      </div>
      <AttendanceTabs />

      <FilterCard>
        <FilterField label="Rentang tanggal" htmlFor="absensi-rentang">
          <DatePicker id="absensi-rentang" mode="range" value={{ start: filter.date_from ?? '', end: filter.date_to ?? '' }} onChange={page.setRange} />
        </FilterField>
        {page.showClass && (
          <FilterField>
            <Dropdown label="Kelas" options={page.classOptions} value={String(filter.class_id ?? '')} onChange={(id) => change({ class_id: Number(id) || undefined, student_id: undefined })} />
          </FilterField>
        )}
        {page.showStudent && (
          <FilterField>
            <Dropdown label="Siswa" searchable options={page.studentOptions} value={String(filter.student_id ?? '')} onChange={(id) => change({ student_id: Number(id) || undefined })} />
          </FilterField>
        )}
        <FilterField>
          <Dropdown label="Status" searchable={false} options={STATUS_OPTIONS} value={filter.status ?? ''} onChange={(status) => change({ status: status as AttendanceStatus | '' })} />
        </FilterField>
      </FilterCard>

      {error ? (
        <StateBox kind="error" text={error} onRetry={page.reload} />
      ) : loading || !data ? (
        <StateBox kind="loading" />
      ) : (
        <div>
          <Table
            data={data.items}
            rowKey={(item) => item.id}
            emptyText="Belum ada data absensi pada rentang tanggal ini. Ubah tanggal atau filter untuk melihat data lain."
            columns={[
              { key: 'siswa', header: 'Siswa', render: (item) => (
                <>
                  <div className="fw-medium">{item.student?.name ?? `#${item.student_id}`}</div>
                  <div className="small text-secondary">{item.student?.nisn ?? '-'}</div>
                </>
              ) },
              ...(page.showClass ? [{ key: 'kelas', header: 'Kelas', render: (item: StudentAttendanceResponse) => item.class?.name ?? '-' }] : []),
              { key: 'jam', header: 'Jam', render: (item) => (
                <>
                  <div>{formatTime(item.schedule?.start_time)}-{formatTime(item.schedule?.end_time)}</div>
                  <div className="small text-secondary">{formatShortDate(item.schedule?.date)}</div>
                </>
              ) },
              { key: 'mapel', header: 'Mata pelajaran', render: (item) => (
                <>
                  <div>{item.schedule?.subject?.name ?? '-'}</div>
                  <div className="small text-secondary">{item.schedule?.teacher?.name}</div>
                </>
              ) },
              { key: 'status', header: 'Status', render: (item) => (
                <span className="d-inline-flex align-items-center gap-2">
                  <StatusBadge status={item.status} />
                  {item.source === 'manual_edit' && <History size={14} role="img" aria-label="Pernah diubah manual" />}
                </span>
              ) },
              ...(page.canEdit ? [{ key: 'aksi', header: 'Aksi', render: (item: StudentAttendanceResponse) => page.canEditItem(item) && (
                <Button variant="custom" type="button" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2" onClick={() => page.edit.open(item)}>
                  <Pencil size={14} /> Ubah
                </Button>
              ) }] : []),
            ]}
          />
          <Pagination
            page={data.meta.page}
            pages={data.meta.total_pages}
            total={data.meta.total}
            offset={(data.meta.page - 1) * data.meta.limit}
            shown={data.items.length}
            onPage={(next) => page.setFilter((f) => ({ ...f, page: next }))}
          />
        </div>
      )}

      <EditAttendanceModal edit={page.edit} />
    </div>
  );
}
