import { useCallback, useEffect, useRef, useState } from 'react';
import type { StudentAttendanceResponse } from '../interface';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { formatDateId, getErrorMessage, todayIso } from '../utils';
import { dayStatus, monthCells, shiftMonth, summarize } from '../utils/calendar';
import { useLeaveRequests } from './useLeaveRequests';

/** Riwayat absensi sendiri: satu bulan sekali muat, dibatasi rentang tanggal bila dipilih. */
export function useMyAttendancePage() {
  const today = todayIso();
  const leave = useLeaveRequests({ date: today, page: 1, limit: 100 }, 'classToday');
  const [month, setMonth] = useState(today.slice(0, 7));
  const [range, setRange] = useState({ start: '', end: '' });
  const [picked, setPicked] = useState<string>();
  const [items, setItems] = useState<StudentAttendanceResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  const cells = monthCells(month);
  const first = `${month}-01`;
  const last = cells[cells.length - 1] as string;
  const from = range.start > first ? range.start : first;
  const to = range.end && range.end < last ? range.end : last;

  const reload = useCallback(async () => {
    const request = ++latest.current;
    setItems(null);
    setError(null);
    try {
      const rows = await StudentAttendanceService.listAllAttendances({ date_from: from, date_to: to });
      if (request === latest.current) setItems(rows);
    } catch (e) {
      if (request === latest.current) setError(getErrorMessage(e, 'Gagal memuat riwayat absensi.'));
    }
  }, [from, to]);
  useEffect(() => { void reload(); }, [reload]);

  const byDate = new Map<string, StudentAttendanceResponse[]>();
  for (const item of items ?? []) {
    const date = item.schedule?.date?.slice(0, 10) ?? '';
    byDate.set(date, [...(byDate.get(date) ?? []), item]);
  }
  // Awalnya hari ini; kalau bukan bulan ini, hari terakhir yang ada datanya.
  const selected = picked?.startsWith(month) ? picked
    : today.startsWith(month) && today >= from && today <= to ? today
    : [...byDate.keys()].sort()[byDate.size - 1] ?? from;
  const dayItems = byDate.get(selected) ?? [];

  return {
    leave,
    loading: !items && !error,
    error,
    reload: () => void reload(),
    range: range.start ? range : { start: first, end: last },
    setRange: (next: { start: string; end: string }) => {
      setRange(next);
      setMonth((next.start || today).slice(0, 7));
    },
    calendar: {
      title: new Date(`${first}T00:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
      hasPrev: !range.start || range.start < first,
      hasNext: !range.end || range.end > last,
      move: (step: number) => setMonth(shiftMonth(month, step)),
      selected,
      select: setPicked,
      cells: cells.map((date) => {
        if (!date) return null;
        const rows = byDate.get(date) ?? [];
        return { date, day: Number(date.slice(8)), status: dayStatus(rows), summary: rows.length ? summarize(rows) : undefined };
      }),
    },
    day: { title: formatDateId(selected), items: dayItems, summary: dayItems.length ? summarize(dayItems) : null },
  };
}
