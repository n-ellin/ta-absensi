import type { StudentAttendanceResponse } from '../interface';
import { ATTENDANCE_STATUS_OPTIONS, todayIso } from '../utils';
import { useAttendanceList } from './useAttendanceList';
import { useLeaveRequests } from './useLeaveRequests';

/** "3 dari 6 jam pelajaran Hadir, 2 Izin, 1 Alpha" */
function summarize(items: StudentAttendanceResponse[]) {
  const count = (status: string) => items.filter((item) => item.status === status).length;
  const others = ATTENDANCE_STATUS_OPTIONS.filter((o) => o.value !== 'hadir' && count(o.value) > 0).map((o) => `, ${count(o.value)} ${o.label}`);
  return `${count('hadir')} dari ${items.length} jam pelajaran Hadir${others.join('')}`;
}

export function useMyAttendancePage() {
  const list = useAttendanceList({ page: 1, limit: 50 });
  const leave = useLeaveRequests({ date: todayIso(), page: 1, limit: 100 }, 'classToday');
  const { data, filter, setFilter } = list;

  const grouped = new Map<string, StudentAttendanceResponse[]>();
  for (const item of data?.items ?? []) {
    const date = item.schedule?.date ?? '';
    grouped.set(date, [...(grouped.get(date) ?? []), item]);
  }
  const { page = 1, total_pages = 1 } = data?.meta ?? {};
  const days = [...grouped].sort(([a], [b]) => b.localeCompare(a)).map(([date, items], i, all) => {
    // Hari di batas halaman bisa terpotong, jadi jumlahnya tidak ditampilkan.
    const partial = (i === 0 && page > 1) || (i === all.length - 1 && page < total_pages);
    return { date, items, summary: partial ? null : summarize(items) };
  });

  return {
    ...list,
    leave,
    days,
    range: { start: filter.date_from ?? data?.date_from ?? '', end: filter.date_to ?? data?.date_to ?? '' },
    setRange: ({ start, end }: { start: string; end: string }) =>
      setFilter((f) => ({ ...f, page: 1, date_from: start || undefined, date_to: end || undefined })),
    setPage: (next: number) => setFilter((f) => ({ ...f, page: next })),
  };
}
