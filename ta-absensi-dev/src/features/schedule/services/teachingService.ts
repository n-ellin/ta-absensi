import api from "@/core/api/api";
import { DUMMY_TEACHING_CELLS, DUMMY_TEACHING_SLOTS } from "../data/dummy";
import type {
  ApiEnvelope,
  BeScheduleListPayload,
  TeachingCell,
  TeachingDay,
  TeachingSlot,
  TeachingWeek,
} from "../interface/schedule";
import { formatLongDate, timeRangeLabel, toDate, toIsoDate } from "../utils/date";

const USE_DUMMY = import.meta.env.VITE_USE_DUMMY === "true";
const delay = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const TEACHING_ANCHOR_WEEK = "2026-10-12";
const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function addDaysIso(iso: string, days: number): string {
  const date = toDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

export function mondayOfIso(iso: string): string {
  const date = toDate(iso);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return toIsoDate(date);
}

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

export async function fetchTeachingWeek(startIso: string): Promise<TeachingWeek> {
  if (USE_DUMMY) {
    await delay();
    const isAnchor = startIso === TEACHING_ANCHOR_WEEK;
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
  const response = await api.get<ApiEnvelope<BeScheduleListPayload>>("/schedules", {
    params: {
      date_from: startIso,
      date_to: endIso,
      limit: 100,
    },
  });

  const payload = response.data.data;
  const holidayMap = new Map<string, string>();
  for (const h of payload.holidays ?? []) {
    holidayMap.set(h.date, h.name || "Hari Libur");
  }
  const days = buildDays(startIso, holidayMap);
  const dayIndexByDate = new Map(days.map((d, i) => [d.date, i]));

  const slotKeySet = new Map<string, TeachingSlot>();
  for (const row of payload.items ?? []) {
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

  for (const row of payload.items ?? []) {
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
            subject: row.activity_name ?? row.school_activity?.name ?? "Kegiatan",
          }
        : {
            kind: "pelajaran",
            scheduleId: String(row.id),
            subject: row.subject?.name ?? "Mata Pelajaran",
            className: row.class?.name ?? `#${row.class_id}`,
            jurnal: row.date === toIsoDate(new Date()),
          };
  }

  return {
    startDate: startIso,
    days,
    slots: slots.length > 0 ? slots : DUMMY_TEACHING_SLOTS,
    cells: slots.length > 0 ? cells : emptyCells(DUMMY_TEACHING_SLOTS.length),
  };
}
