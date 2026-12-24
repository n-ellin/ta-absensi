import { ROLE_LABEL, type Role } from "@/core/dummy/session";
import { formatShortDate, formatTime, getErrorCode, getErrorMessage } from "@/features/student-attendance/utils";
import type { AttRow, HistoryRow, ScanState } from "../data/dummy";
import type { Attendance, Schedule } from "../services/teacherAttendanceService";

/** Rate limit server dibuka lagi setelah 60 detik; header Retry-After tidak diekspos ke browser. */
export const RATE_LIMIT_SECONDS = 60;

const METHOD_LABEL: Record<string, string> = {
  qr_scan: "Scan QR",
  kode_cadangan: "Kode cadangan",
  manual_correction: "Dicatat manual",
};

/** "07.00–08.30" */
export function formatSlotTime(slot?: Pick<Schedule, "start_time" | "end_time"> | null) {
  return slot ? `${formatTime(slot.start_time)}–${formatTime(slot.end_time)}`.replace(/:/g, ".") : "—";
}

/** Slot tanpa data kehadiran diberi id negatif dari id jadwalnya. */
export function toAttRow(slot: Schedule, record?: Attendance): AttRow {
  const maker = record?.generated_by;
  const role = maker?.role && ROLE_LABEL[maker.role as Role];
  return {
    id: record?.id ?? -slot.id,
    date: formatShortDate(slot.date),
    time: formatSlotTime(slot),
    cls: slot.class?.name ?? "—",
    subject: slot.subject?.name ?? "—",
    scheduled: slot.teacher?.name ?? "—",
    scheduledId: slot.teacher_id,
    confirmed: record?.confirmed_teacher?.name ?? "—",
    status: !record ? "Belum Tercatat" : record.status === "hadir" ? "Hadir" : record.status === "guru_pengganti" ? "Pengganti" : "Tidak Hadir",
    note: record?.keterangan || "—",
    selfConfirm: record?.is_self_confirmed,
    method: record?.confirmation_method && (METHOD_LABEL[record.confirmation_method] ?? record.confirmation_method),
    confirmedAt: record?.confirmed_at && formatShortDate(record.confirmed_at, true),
    qrBy: maker && (role ? `${maker.name} (${role}, ${slot.class?.name ?? "—"})` : maker.name),
    corrected: Boolean(record?.corrected_by_user_id),
    correctionReason: record?.correction_reason,
  };
}

export function toHistoryRow(item: Attendance, userId?: number): HistoryRow {
  const slot = item.schedule;
  const substitute = item.status === "guru_pengganti";
  return {
    date: slot ? formatShortDate(slot.date) : "—",
    time: formatSlotTime(slot),
    cls: slot?.class?.name ?? "—",
    subject: slot?.subject?.name ?? "—",
    status: item.status === "hadir" ? "Hadir" : substitute ? "Guru Pengganti" : "Tidak Hadir",
    role: !substitute
      ? "Guru terjadwal"
      : item.scheduled_teacher?.user_id === userId
        ? `Digantikan oleh ${item.confirmed_teacher?.name ?? "—"}`
        : `Menggantikan ${item.scheduled_teacher?.name ?? "—"}`,
    note: item.keterangan || "—",
    selfConfirm: item.is_self_confirmed,
  };
}

const SCAN_STATE_BY_CODE: Record<string, ScanState> = {
  QR_CODE_EXPIRED: "expired",
  QR_EXPIRED: "expired",
  QR_CODE_INVALID: "invalid",
  TEACHER_ATTENDANCE_ALREADY_RECORDED: "already-recorded",
  SCHEDULE_WINDOW_CLOSED: "window-closed",
  RATE_LIMITED: "rate-limited",
  AUTH_ACCOUNT_INACTIVE: "inactive",
  USER_INACTIVE: "inactive",
};

/** Hasil gagal dari POST /teacher-attendance/confirm, dipakai scan QR dan kode cadangan. */
export function confirmFailure(error: unknown): { state: ScanState; message: string } {
  return {
    state: SCAN_STATE_BY_CODE[getErrorCode(error) ?? ""] ?? "failed",
    message: getErrorMessage(error, "Periksa sambungan internet Anda, lalu coba lagi."),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Semester ganjil Juli–Desember, genap Januari–Juni. */
export function semesterRange(today = new Date()) {
  const year = today.getFullYear();
  const first = today.getMonth() < 6 ? 1 : 7;
  return { start: `${year}-${pad(first)}-01`, end: `${year}-${pad(first + 5)}-${first === 1 ? 30 : 31}` };
}
