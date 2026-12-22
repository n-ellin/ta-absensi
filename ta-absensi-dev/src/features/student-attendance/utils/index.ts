import type { AttendanceStatus } from '../interface';

export const ATTENDANCE_STATUS_OPTIONS: Array<{ value: AttendanceStatus; label: string; short: string }> = [
  { value: 'hadir', label: 'Hadir', short: 'H' },
  { value: 'izin', label: 'Izin', short: 'I' },
  { value: 'sakit', label: 'Sakit', short: 'S' },
  { value: 'alpha', label: 'Alpha', short: 'A' },
  { value: 'dispensasi', label: 'Dispensasi', short: 'D' },
];

export const STATUS_LABEL: Record<AttendanceStatus, string> = {
  hadir: 'Hadir',
  izin: 'Izin',
  sakit: 'Sakit',
  alpha: 'Alpha',
  dispensasi: 'Dispensasi',
};

export const STATUS_BADGE_CLASS: Record<AttendanceStatus, string> = {
  hadir: 'text-bg-success',
  izin: 'text-bg-warning',
  sakit: 'text-bg-info',
  alpha: 'text-bg-danger',
  dispensasi: 'text-bg-secondary',
};

export function formatDateId(value?: string | null) {
  if (!value) return '-';
  // handle YYYY-MM-DD safely (avoid timezone shift)
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.slice(0, 10));
  if (dateOnly) {
    const d = new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
    return d.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
}

export function formatTime(value?: string | null) {
  if (!value) return '-';
  return value.slice(0, 5);
}

export function todayIso() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Bukti disajikan BE sebagai path relatif (/uploads/...), di luar prefix /api/v1. */
export function fileUrl(path: string) {
  return new URL(path, new URL(import.meta.env.VITE_API_URL, window.location.origin)).href;
}

export function isSameDayIso(a?: string | null, b?: string | null) {
  if (!a || !b) return false;
  return a.slice(0, 10) === b.slice(0, 10);
}

export function getErrorMessage(error: unknown, fallback: string) {
  const err = error as { response?: { data?: { message?: string; errors?: Array<{ message?: string }>; code?: string } } ; message?: string };
  const data = err?.response?.data;
  if (data?.message) return data.message;
  if (data?.errors?.length) {
    const first = data.errors.find((e) => e?.message)?.message;
    if (first) return first;
  }
  return err?.message || fallback;
}

export function getErrorCode(error: unknown) {
  const err = error as { response?: { data?: { code?: string } } };
  return err?.response?.data?.code;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export function fileNameFromDisposition(disposition?: string | null, fallback = 'rekap-absensi.xlsx') {
  if (!disposition) return fallback;
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  return match?.[1] || fallback;
}

export function formatPercent(value: number) {
  return `${Number(value || 0).toFixed(2)}%`;
}

export function cleanParams<T extends object>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (v === undefined || v === null || v === '') continue;
    out[k] = v;
  }
  return out as Partial<T>;
}

