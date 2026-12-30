import { Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DatePicker } from '@/components/ui/DatePicker';
import { StateBox } from '@/components/ui/StateBox';
import { AttendanceCalendar } from '../components/AttendanceCalendar';
import { FilterCard, FilterField } from '../components/FilterCard';
import { SectionCard } from '../components/SectionCard';
import { SickLeaveToday } from '../components/SickLeaveToday';
import { StatusBadge } from '../components/StatusBadge';
import { useMyAttendancePage } from '../hooks/useMyAttendancePage';
import { formatTime } from '../utils';

export default function MyAttendancePage() {
  const { leave, calendar, day, loading, error, range, setRange, reload } = useMyAttendancePage();

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Riwayat Absensi</h1>
          <p className="page-header__subtitle">Pantau kehadiran Anda per hari</p>
        </div>
        <Link to="/leave-requests/new" className="btn btn-dark d-none d-md-inline-flex">Ajukan Izin/Sakit</Link>
      </div>

      <div className="my-attendance">
        <div style={{ gridArea: 'filter' }}>
          <FilterCard>
            <FilterField label="Rentang tanggal" htmlFor="riwayat-rentang">
              <DatePicker id="riwayat-rentang" mode="range" clearable value={range} onChange={setRange} />
            </FilterField>
          </FilterCard>
        </div>
        <div style={{ gridArea: 'leave' }}>
          {leave.error ? <StateBox kind="error" text={leave.error} onRetry={() => void leave.reload()} />
            : !leave.classToday ? <StateBox kind="loading" />
            : <SickLeaveToday items={leave.classToday.items} />}
        </div>
        <div style={{ gridArea: 'calendar' }} aria-busy={loading}>
          <AttendanceCalendar calendar={calendar} />
        </div>
        <div style={{ gridArea: 'day' }}>
          {error ? <StateBox kind="error" text={error} onRetry={reload} /> : loading ? <StateBox kind="loading" /> : (
            <SectionCard icon={<Clock size={18} />} title={day.title}>
              <p className="small fw-medium mb-2">{day.summary ?? 'Belum ada data absensi pada tanggal ini.'}</p>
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
          )}
        </div>
      </div>

      <div className="sticky-action d-md-none">
        <Link to="/leave-requests/new" className="btn btn-dark w-100">Ajukan Izin/Sakit</Link>
      </div>
    </div>
  );
}
