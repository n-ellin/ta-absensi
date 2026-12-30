import type { AttendanceFormStudentItem, AttendanceStatus, LeaveRequestType, PermissionLetterType } from '../interface';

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
  hadir: 'rounded-pill border fw-medium bg-success-subtle text-success-emphasis border-success-subtle',
  izin: 'rounded-pill border fw-medium bg-info-subtle text-info-emphasis border-info-subtle',
  sakit: 'rounded-pill border fw-medium bg-warning-subtle text-warning-emphasis border-warning-subtle',
  alpha: 'rounded-pill border fw-medium bg-danger-subtle text-danger-emphasis border-danger-subtle',
  dispensasi: 'rounded-pill border fw-medium bg-secondary-subtle text-secondary-emphasis border-secondary-subtle',
};

export const LEAVE_TYPE_LABEL: Record<LeaveRequestType, string> = { izin: 'Izin Tidak Masuk', sakit: 'Izin Sakit' };
export const LETTER_TYPE_LABEL: Record<PermissionLetterType, string> = {
  pulang_tatib: 'Surat Pulang (Tatib)',
  dispensasi: 'Surat Dispensasi',
};

/** Menit tersisa sampai batas pengajuan izin/sakit pukul 09.00 WIB, apa pun zona waktu perangkat. */
export function minutesUntilLeaveDeadline(now = Date.now()) {
  const wib = new Date(now + 7 * 60 * 60 * 1000);
  return 9 * 60 - (wib.getUTCHours() * 60 + wib.getUTCMinutes());
}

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

/** "7 Des 2026"; stempel waktu lengkap ditambah jamnya: "7 Des 2026, 07.10". */
export function formatShortDate(value?: string | null, withTime = false) {
  if (!value) return '-';
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  const date = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  return withTime ? `${date}, ${d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}` : date;
}

export function formatTime(value?: string | null) {
  if (!value) return '-';
  return value.slice(0, 5);
}

/** "7 Des 2026 · 10.30–13.45"; tanpa jam berarti sehari penuh, jadi jamnya tidak ditulis. */
export function formatPeriod(item: { date: string; end_date?: string | null; start_time?: string | null; end_time?: string | null }) {
  const days = item.end_date && !isSameDayIso(item.date, item.end_date)
    ? `${formatShortDate(item.date.slice(0, 10))} – ${formatShortDate(item.end_date.slice(0, 10))}`
    : formatShortDate(item.date.slice(0, 10));
  return item.start_time ? `${days} · ${dotTime(item.start_time)}–${dotTime(item.end_time)}` : days;
}

export const dotTime = (value?: string | null) => formatTime(value).replace(':', '.');

/** Hal yang masih menunggu keputusan; statusnya harus dipilih sendiri oleh pengisi absensi. */
export function pendingLabel(row: Pick<AttendanceFormStudentItem, 'leave_request_status' | 'dispensation_status' | 'leave_time'>) {
  if (row.leave_request_status === 'draft') return 'Pengajuan izin/sakit menunggu ditinjau';
  if (row.dispensation_status === 'draft') return 'Dispensasi menunggu persetujuan';
  if (row.leave_time) return `Ada surat pulang, pukul ${dotTime(row.leave_time)}`;
  return null;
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
  // Pesan bawaan axios ("Network Error") tidak berguna bagi pengguna.
  return fallback;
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
  return `${Number(value || 0).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

export function cleanParams<T extends object>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (v === undefined || v === null || v === '') continue;
    out[k] = v;
  }
  return out as Partial<T>;
}


export const CHECKLIST_BLOCKED_CODES = ['ATTENDANCE_FORM_NOT_AVAILABLE', 'SCHEDULE_TYPE_NOT_SUPPORTED', 'FALLBACK_WINDOW_EXPIRED'];
