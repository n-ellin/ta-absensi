import { timeRangeLabel, toDate, toIsoDate } from "./date";

const dayDate = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "short", year: "numeric" });

/** "2026-12-08" → "Selasa, 8 Des 2026". */
export const formatDayDate = (value: string) => dayDate.format(toDate(value));

const dotTime = (time: string) => time.slice(0, 5).replace(":", ".");

export const activityTime = (activity: { start_time: string; end_time: string }) =>
  timeRangeLabel(dotTime(activity.start_time), dotTime(activity.end_time));

export const checklistPath = (activityId: number, classId: number) => `/kegiatan-sekolah/${activityId}/kelas/${classId}`;

export const HISTORY_PATH = "/kegiatan-sekolah/riwayat";

export function thisMonth(today = new Date()) {
  return {
    start: toIsoDate(new Date(today.getFullYear(), today.getMonth(), 1)),
    end: toIsoDate(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
  };
}

// shortcut: semester dianggap Juli–Desember dan Januari–Juni, pakai tanggal dari backend kalau kalendernya berbeda.
export function thisSemester(today = new Date()) {
  const first = today.getMonth() < 6 ? 0 : 6;
  return {
    start: toIsoDate(new Date(today.getFullYear(), first, 1)),
    end: toIsoDate(new Date(today.getFullYear(), first + 6, 0)),
  };
}
