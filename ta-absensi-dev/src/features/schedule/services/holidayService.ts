import api from "@/core/api/api";
import { buildDummyHolidays } from "../data/dummy";
import type {
  ApiEnvelope,
  BeSchoolHolidayListPayload,
  BeSchoolHolidayResponse,
  BeSyncNationalHolidaysPayload,
  Holiday,
  HolidayDraft,
  HolidayFilterOptions,
  HolidayFilters,
} from "../interface/schedule";
import { INITIAL_DATE, toDate } from "../utils/date";

const USE_DUMMY = import.meta.env.VITE_USE_DUMMY === "true";
const delay = (ms = 150) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// BE tidak mengirim waktu sinkron terakhir; yang diketahui hanya sinkron pada sesi ini.
export const INITIAL_LAST_SYNC = USE_DUMMY ? "1 Desember 2026, 08.00 WIB" : "belum diketahui";

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function holidayDayName(iso: string): string {
  return DAY_NAMES[toDate(iso).getDay()];
}

let dummyStore = buildDummyHolidays();

function mapHoliday(row: BeSchoolHolidayResponse): Holiday {
  return {
    id: String(row.id),
    date: row.date,
    dayName: holidayDayName(row.date),
    name: row.name,
    source: row.source,
    active: row.is_active,
    updatedAt: row.updated_at,
  };
}

function matchesDummy(holiday: Holiday, filters: HolidayFilters): boolean {
  if (filters.year && !holiday.date.startsWith(`${filters.year}-`)) return false;
  if (filters.month) {
    const month = Number(holiday.date.slice(5, 7));
    if (String(month) !== filters.month) return false;
  }
  if (filters.source && holiday.source !== filters.source) return false;
  if (filters.status && (holiday.active ? "aktif" : "nonaktif") !== filters.status) {
    return false;
  }
  return true;
}

export async function fetchHolidays(filters: HolidayFilters): Promise<Holiday[]> {
  if (USE_DUMMY) {
    await delay();
    return dummyStore.filter((holiday) => matchesDummy(holiday, filters));
  }

  const response = await api.get<ApiEnvelope<BeSchoolHolidayListPayload>>(
    "/school-holidays",
    {
      params: {
        limit: 100,
        year: filters.year ? Number(filters.year) : undefined,
        month: filters.month ? Number(filters.month) : undefined,
        source: filters.source || undefined,
        is_active:
          filters.status === "aktif"
            ? true
            : filters.status === "nonaktif"
              ? false
              : undefined,
      },
    },
  );
  return (response.data.data?.items ?? []).map(mapHoliday);
}

export async function fetchHolidayOptions(): Promise<HolidayFilterOptions> {
  return {
    years: [-1, 0, 1].map((offset) => String(Number(INITIAL_DATE.slice(0, 4)) + offset)),
    months: MONTH_NAMES.map((label, index) => ({
      value: String(index + 1),
      label,
    })),
  };
}

export async function addHoliday(draft: HolidayDraft): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    if (dummyStore.some((holiday) => holiday.date === draft.date)) {
      throw new Error("Hari libur sudah terdaftar pada tanggal ini");
    }
    dummyStore = [
      ...dummyStore,
      {
        id: `h-${Date.now()}`,
        date: draft.date,
        dayName: holidayDayName(draft.date),
        name: draft.name,
        source: "sekolah",
        active: true,
        updatedAt: new Date().toISOString(),
      },
    ];
    return;
  }

  const response = await api.post("/school-holidays", {
    date: draft.date,
    name: draft.name,
    source: "sekolah",
    is_active: true,
  });
  return response.data;
}

export async function updateHoliday(
  id: string,
  draft: HolidayDraft,
  updatedAt?: string,
): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.map((holiday) =>
      holiday.id === id ? { ...holiday, name: draft.name } : holiday,
    );
    return;
  }

  const response = await api.patch(`/school-holidays/${id}`, {
    name: draft.name,
    updated_at: updatedAt ?? new Date().toISOString(),
  });
  return response.data;
}

export async function deleteHoliday(id: string): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.filter((holiday) => holiday.id !== id);
    return;
  }

  const response = await api.delete(`/school-holidays/${id}`);
  return response.data;
}

export async function toggleHoliday(
  id: string,
  currentActive?: boolean,
  updatedAt?: string,
): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.map((holiday) =>
      holiday.id === id ? { ...holiday, active: !holiday.active } : holiday,
    );
    return;
  }

  const response = await api.patch(`/school-holidays/${id}`, {
    is_active: currentActive !== undefined ? !currentActive : false,
    updated_at: updatedAt ?? new Date().toISOString(),
  });
  return response.data;
}

function formatNowWib(): string {
  const now = new Date();
  const date = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  const time = `${String(now.getHours()).padStart(2, "0")}.${String(
    now.getMinutes(),
  ).padStart(2, "0")}`;
  return `${date}, ${time} WIB`;
}

export async function syncNationalHolidays(year?: number): Promise<string> {
  if (USE_DUMMY) {
    await delay(300);
    return formatNowWib();
  }

  const response = await api.post<ApiEnvelope<BeSyncNationalHolidaysPayload>>(
    "/school-holidays/sync-national",
    year ? { year } : {},
  );
  void response.data;
  return formatNowWib();
}

export function holidaySourceLabel(source: Holiday["source"]): string {
  return source === "nasional" ? "Nasional" : "Sekolah";
}
