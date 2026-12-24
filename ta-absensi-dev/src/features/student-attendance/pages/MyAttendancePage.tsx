import { CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DatePicker } from '@/components/ui/DatePicker';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { FilterCard, FilterField } from '../components/FilterCard';
import { SectionCard } from '../components/SectionCard';
import { SickLeaveToday } from '../components/SickLeaveToday';
import { StatusBadge } from '../components/StatusBadge';
import { useMyAttendancePage } from '../hooks/useMyAttendancePage';
import { formatDateId, formatTime } from '../utils';

export default function MyAttendancePage() {
  const { data, days, leave, loading, error, range, setRange, setPage, reload } = useMyAttendancePage();

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Riwayat Absensi</h1>
          <p className="page-header__subtitle">Pantau kehadiran Anda per hari</p>
        </div>
        <Link to="/leave-requests/new" className="btn btn-dark">Ajukan Izin/Sakit</Link>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-5 order-lg-2">
          {leave.error ? <StateBox kind="error" text={leave.error} onRetry={() => void leave.reload()} />
            : !leave.classToday ? <StateBox kind="loading" />
            : <SickLeaveToday items={leave.classToday.items} />}
        </div>
        <div className="col-12 col-lg-7 d-flex flex-column gap-3">
          <FilterCard>
            <FilterField label="Rentang tanggal" htmlFor="riwayat-rentang">
              <DatePicker id="riwayat-rentang" mode="range" clearable value={range} onChange={setRange} />
            </FilterField>
          </FilterCard>
          {error ? (
            <StateBox kind="error" text={error} onRetry={reload} />
          ) : loading || !data ? (
            <StateBox kind="loading" />
          ) : days.length === 0 ? (
            <StateBox kind="empty" text="Belum ada data absensi pada rentang tanggal ini." />
          ) : (
            <>
              {days.map((day) => (
                <SectionCard key={day.date} icon={<CalendarDays size={18} />} title={formatDateId(day.date)}>
                  {day.summary && <p className="small text-secondary mb-2">{day.summary}</p>}
                  <ul className="list-group list-group-flush">
                    {day.items.map((item) => (
                      <li key={item.id} className="list-group-item bg-transparent d-flex align-items-center gap-2 px-0">
                        <div className="me-auto">
                          <div className="small fw-medium">{item.schedule?.subject?.name ?? item.schedule?.activity_name ?? 'Jadwal'}</div>
                          <div className="small text-secondary">{formatTime(item.schedule?.start_time)}-{formatTime(item.schedule?.end_time)}</div>
                        </div>
                        <StatusBadge status={item.status} />
                      </li>
                    ))}
                  </ul>
                </SectionCard>
              ))}
              {data.meta.total_pages > 1 && (
                <Pagination
                  page={data.meta.page}
                  pages={data.meta.total_pages}
                  total={data.meta.total}
                  offset={(data.meta.page - 1) * data.meta.limit}
                  shown={data.items.length}
                  onPage={setPage}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
