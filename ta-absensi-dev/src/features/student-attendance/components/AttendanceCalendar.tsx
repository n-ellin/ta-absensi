import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { useMyAttendancePage } from '../hooks/useMyAttendancePage';
import { ATTENDANCE_STATUS_OPTIONS, formatDateId } from '../utils';
import { SectionCard } from './SectionCard';
import { StatusBadge } from './StatusBadge';
import './AttendanceCalendar.css';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

/** Kalender satu bulan: warna hari mengikuti status absensinya. */
export function AttendanceCalendar({ calendar }: { calendar: ReturnType<typeof useMyAttendancePage>['calendar'] }) {
  return (
    <SectionCard
      icon={<CalendarDays size={18} />}
      title={calendar.title}
      aside={
        <>
          <Button variant="custom" type="button" className="attendance-cal__nav" aria-label="Bulan sebelumnya" disabled={!calendar.hasPrev} onClick={() => calendar.move(-1)}><ChevronLeft size={16} /></Button>
          <Button variant="custom" type="button" className="attendance-cal__nav" aria-label="Bulan berikutnya" disabled={!calendar.hasNext} onClick={() => calendar.move(1)}><ChevronRight size={16} /></Button>
        </>
      }
    >
      <div className="attendance-cal">
        {WEEKDAYS.map((name) => <span key={name} className="attendance-cal__weekday" aria-hidden="true">{name}</span>)}
        {calendar.cells.map((cell, i) => cell ? (
          <Button
            key={cell.date}
            variant="custom"
            type="button"
            className={`attendance-cal__day${i % 7 > 4 ? ' is-weekend' : ''}${cell.status ? ` is-${cell.status}` : ''}`}
            aria-pressed={cell.date === calendar.selected}
            aria-label={`${formatDateId(cell.date)}, ${cell.summary ?? 'belum ada data'}`}
            onClick={() => calendar.select(cell.date)}
          >
            {cell.day}
          </Button>
        ) : <span key={i} className="attendance-cal__day is-blank" />)}
      </div>
      <div className="d-flex flex-wrap gap-2 mt-3">
        {ATTENDANCE_STATUS_OPTIONS.map(({ value }) => <StatusBadge key={value} status={value} />)}
      </div>
    </SectionCard>
  );
}
