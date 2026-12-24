import type { AttendanceStatus, StudentAttendanceResponse } from '../interface';
import { ATTENDANCE_STATUS_OPTIONS } from './index';

const pad = (n: number) => String(n).padStart(2, '0');

/** Geser bulan "2026-12" sebanyak `step`. */
export function shiftMonth(month: string, step: number) {
  const [year, index] = month.split('-').map(Number);
  const d = new Date(Date.UTC(year, index - 1 + step, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}

/** Tanggal-tanggal satu bulan, didahului sel kosong sampai hari Senin. */
export function monthCells(month: string): (string | null)[] {
  const [year, index] = month.split('-').map(Number);
  const lead = (new Date(Date.UTC(year, index - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, index, 0)).getUTCDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => `${month}-${pad(i + 1)}`)];
}

const countOf = (items: Pick<StudentAttendanceResponse, 'status'>[], status: AttendanceStatus) => items.filter((item) => item.status === status).length;

/** Warna hari: status selain Hadir yang paling banyak (seri: Alpha dulu), atau Hadir bila semuanya hadir. */
export function dayStatus(items: Pick<StudentAttendanceResponse, 'status'>[]): AttendanceStatus | undefined {
  if (!items.length) return undefined;
  const order: AttendanceStatus[] = ['alpha', 'sakit', 'izin', 'dispensasi'];
  const worst = order.reduce((best, status) => (countOf(items, status) > countOf(items, best) ? status : best));
  return countOf(items, worst) ? worst : 'hadir';
}

/** "3 dari 6 jam pelajaran Hadir, 2 Izin, 1 Alpha" */
export function summarize(items: Pick<StudentAttendanceResponse, 'status'>[]) {
  const others = ATTENDANCE_STATUS_OPTIONS.filter((o) => o.value !== 'hadir' && countOf(items, o.value) > 0).map((o) => `, ${countOf(items, o.value)} ${o.label}`);
  return `${countOf(items, 'hadir')} dari ${items.length} jam pelajaran Hadir${others.join('')}`;
}
