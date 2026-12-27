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
import { UnfilledAttendance } from '../components/UnfilledAttendance';
import { useAttendanceListPage } from '../hooks/useAttendanceListPage';
import type { AttendanceStatus, StudentAttendanceResponse } from '../interface';
import { ATTENDANCE_STATUS_OPTIONS, formatShortDate, formatTime, STATUS_BADGE_CLASS } from '../utils';

const STATUS_OPTIONS = [{ value: '', label: 'Semua status' }, ...ATTENDANCE_STATUS_OPTIONS];

const SCOPES = [{ value: 'ajar', label: 'Kelas yang Diajar' }, { value: 'wali', label: 'Kelas Perwalian' }] as const;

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
      {page.scope && (
        <div className="d-flex flex-wrap gap-2" role="group" aria-label="Cakupan kelas">
          {SCOPES.map(({ value, label }) => (
            <Button key={value} variant="custom" type="button" className={`btn btn-sm ${page.scope === value ? 'btn-dark' : 'btn-outline-secondary bg-white'}`} aria-pressed={page.scope === value} onClick={() => page.setScope(value)}>
              {label}
            </Button>
          ))}
        </div>
      )}

      <FilterCard>
        <FilterField label="Rentang tanggal" htmlFor="absensi-rentang">
          <DatePicker id="absensi-rentang" mode="range" value={{ start: filter.date_from ?? '', end: filter.date_to ?? '' }} onChange={page.setRange} />
        </FilterField>
        {page.showClass && (
          <FilterField>
            <Dropdown label="Kelas" options={page.classOptions} value={page.classId} onChange={page.setClass} />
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

      <UnfilledAttendance {...page.unfilled} />

      {page.notice ? (
        <StateBox kind="empty" text={page.notice} />
      ) : error ? (
        <StateBox kind="error" text={error} onRetry={page.reload} />
      ) : loading || !data ? (
        <StateBox kind="loading" />
      ) : (
        <div className="d-grid gap-3">
          {!page.schoolView && (
            <section className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
              <div className="card-body p-3 d-flex flex-wrap align-items-center gap-2">
                <div className="me-auto">
                  <h2 className="h6 fw-semibold mb-0">Ringkasan harian</h2>
                  <div className="small text-secondary">{formatShortDate(data.date_from)}{data.date_to !== data.date_from && ` – ${formatShortDate(data.date_to)}`} · {data.summary.total} catatan</div>
                </div>
                {ATTENDANCE_STATUS_OPTIONS.map(({ value, label }) => (
                  <span key={value} className={`badge ${STATUS_BADGE_CLASS[value]}`}>{data.summary[value]} {label}</span>
                ))}
              </div>
            </section>
          )}
          <Table
            data={data.items}
            rowKey={(item) => item.id}
            card={(item) => (
              <>
                <strong className="fw-semibold">{item.student?.name ?? `#${item.student_id}`}</strong>
                <div className="text-secondary">{item.student?.nisn ?? '-'}{page.showClass && ` · ${item.class?.name ?? '-'}`}</div>
                <div className="my-1">{formatShortDate(item.schedule?.date)}, {formatTime(item.schedule?.start_time)}-{formatTime(item.schedule?.end_time)} · {item.schedule?.subject?.name ?? '-'}{item.schedule?.teacher?.name && ` · ${item.schedule.teacher.name}`}</div>
                <div className="d-flex align-items-center gap-2">
                  <StatusBadge status={item.status} />
                  {item.source === 'manual_edit' && <History size={14} role="img" aria-label="Pernah diubah manual" />}
                  {page.canEditItem(item) && (
                    <Button variant="custom" type="button" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2 ms-auto" onClick={() => page.edit.open(item)}>
                      <Pencil size={14} /> Ubah
                    </Button>
                  )}
                </div>
              </>
            )}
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
