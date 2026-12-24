import api from "@/core/api/api";
import { teacherAttendanceService } from "@/features/teacher-attendance/services/teacherAttendanceService";
import { DUMMY_TEACHING_CELLS, DUMMY_TEACHING_SLOTS, USE_DUMMY } from "@/core/dummyData";
import type {
  ApiEnvelope,
  BeScheduleListPayload,
  TeachingCell,
  TeachingDay,
  TeachingSlot,
  TeachingWeek,
} from "../interface/schedule";
import { addDaysIso, formatLongDate, INITIAL_DATE, timeRangeLabel, toDate, todayIso } from "../utils/date";


/** Baris jam untuk minggu tanpa jadwal, supaya tabelnya tetap berbentuk. */
const EMPTY_WEEK_SLOTS: TeachingSlot[] = [
  { timeStart: "07.00", timeEnd: "08.30", timeLabel: "07.00–08.30" },
  { timeStart: "08.30", timeEnd: "10.00", timeLabel: "08.30–10.00" },
  { timeStart: "10.15", timeEnd: "11.45", timeLabel: "10.15–11.45" },
];
const delay = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function buildDays(startIso: string, holidayDates?: Map<string, string>): TeachingDay[] {
  return DAY_NAMES.map((weekday, index) => {
    const date = addDaysIso(startIso, index);
    const shortDate = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(toDate(date));
    const holiday = holidayDates?.get(date);
    return {
      date,
      shortLabel: `${weekday} ${shortDate}`,
      longLabel: `${weekday}, ${formatLongDate(date)}`,
      ...(holiday ? { holiday } : {}),
    };
  });
}

function emptyCells(slotCount: number): TeachingCell[][] {
  return Array.from({ length: slotCount }, () =>
    DAY_NAMES.map(() => ({ kind: "kosong" as const })),
  );
}

/** Jadwal yang kehadirannya sudah dikonfirmasi guru ini, termasuk sebagai pengganti. */
async function fetchConfirmedIds(from: string, to: string, userId: number): Promise<Set<number>> {
  const ids = new Set<number>();
  for (let page = 1; ; page++) {
    const { items, meta } = await teacherAttendanceService.list({ date_from: from, date_to: to, page, limit: 100 });
    for (const row of items ?? [])
      if (row.status !== "tidak_hadir" && row.confirmed_teacher?.user_id === userId) ids.add(row.schedule_id);
    if (page >= meta.total_pages) return ids;
  }
}

/**
 * `teacherUserId`: tandai jadwal yang sudah bisa diabsen guru ini; kosong untuk jadwal kelas (server menolak 403).
 * `only`: untuk guru yang juga wali, karena server mencampur jadwal mengajar dan jadwal kelas perwaliannya.
 */
export async function fetchTeachingWeek(startIso: string, teacherUserId?: number, only?: { classId?: number; teacherUserId?: number }): Promise<TeachingWeek> {
  if (USE_DUMMY) {
    await delay();
    const isAnchor = startIso === INITIAL_DATE;
    const holidayMap = new Map<string, string>();
    if (isAnchor) {
      holidayMap.set(addDaysIso(startIso, 5), "Hari Libur");
    }
    return {
      startDate: startIso,
      days: buildDays(startIso, holidayMap),
      slots: DUMMY_TEACHING_SLOTS,
      cells: isAnchor ? DUMMY_TEACHING_CELLS : emptyCells(DUMMY_TEACHING_SLOTS.length),
    };
  }

  const endIso = addDaysIso(startIso, 5);
  // Status kehadiran gagal dimuat: jadwal tetap tampil, hanya tanpa tombol absen.
  const confirmed = teacherUserId
    ? fetchConfirmedIds(startIso, endIso, teacherUserId).catch(() => new Set<number>())
    : new Set<number>();
  const response = await api.get<ApiEnvelope<BeScheduleListPayload>>("/schedules", {
    params: {
      date_from: startIso,
      date_to: endIso,
      limit: 100,
      class_id: only?.classId,
    },
  });

  const payload = response.data.data;
  const items = (payload.items ?? []).filter((row) => !only?.teacherUserId || row.teacher?.user_id === only.teacherUserId);
  const confirmedIds = await confirmed;
  const holidayMap = new Map<string, string>();
  for (const h of payload.holidays ?? []) {
    holidayMap.set(h.date, h.name || "Hari Libur");
  }
  const days = buildDays(startIso, holidayMap);
  const dayIndexByDate = new Map(days.map((d, i) => [d.date, i]));

  const slotKeySet = new Map<string, TeachingSlot>();
  for (const row of items) {
    const start = row.start_time.slice(0, 5).replace(":", ".");
    const end = row.end_time.slice(0, 5).replace(":", ".");
    const key = `${start}-${end}`;
    if (!slotKeySet.has(key)) {
      slotKeySet.set(key, {
        timeStart: start,
        timeEnd: end,
        timeLabel: timeRangeLabel(start, end),
      });
    }
  }

  const slots = [...slotKeySet.values()].sort((a, b) =>
    a.timeStart.localeCompare(b.timeStart),
  );
  const cells = emptyCells(slots.length);

  // Tandai kolom libur
  days.forEach((d, dayIdx) => {
    if (d.holiday) {
      slots.forEach((_, sIdx) => {
        cells[sIdx][dayIdx] = { kind: "libur", subject: d.holiday };
      });
    }
  });

  for (const row of items) {
    const dayIdx = dayIndexByDate.get(row.date);
    if (dayIdx === undefined) continue;
    const start = row.start_time.slice(0, 5).replace(":", ".");
    const end = row.end_time.slice(0, 5).replace(":", ".");
    const sIdx = slots.findIndex((s) => s.timeStart === start && s.timeEnd === end);
    if (sIdx < 0) continue;

    cells[sIdx][dayIdx] =
      row.type === "kegiatan"
        ? {
            kind: "kegiatan",
            scheduleId: String(row.id),
            activityId: row.school_activity_id ?? undefined,
            subject: row.activity_name ?? row.school_activity?.name ?? "Kegiatan",
          }
        : {
            kind: "pelajaran",
            scheduleId: String(row.id),
            subject: row.subject?.name ?? "Mata Pelajaran",
            className: row.class?.name ?? `#${row.class_id}`,
            teacher: row.teacher?.name,
            absen: confirmedIds.has(row.id),
            jurnal: row.date >= todayIso(),
            jurnalNanti: row.date > todayIso(),
          };
  }

  return {
    startDate: startIso,
    days,
    slots: slots.length > 0 ? slots : EMPTY_WEEK_SLOTS,
    cells: slots.length > 0 ? cells : emptyCells(EMPTY_WEEK_SLOTS.length),
  };
}
