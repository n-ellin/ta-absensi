/**
 * Mock data & simulasi CRUD Hari Libur. Ganti fungsi-fungsi di bawah dengan
 * pemanggilan API nyata saat backend tersedia; bentuk param/balikan sudah
 * disusun sebagai kontrak awal (Q5).
 */
import type {
  Holiday,
  HolidayDraft,
  HolidayFilterOptions,
  HolidayFilters,
} from "../interface/schedule";
import { toDate } from "../utils/date";

const delay = (ms = 120) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Isi awal teks alert "Sinkron terakhir: …" (persis frame Figma). */
export const INITIAL_LAST_SYNC = "1 Desember 2026, 08.00 WIB";

const DAY_NAMES = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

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

/** "2026-08-17" → "Senin". */
export function holidayDayName(iso: string): string {
  return DAY_NAMES[toDate(iso).getDay()];
}

/** Baris persis seperti frame Figma E4-Admin Kelola Hari Libur. */
let store: Holiday[] = [
  {
    id: "h-1",
    date: "2026-08-17",
    dayName: "Senin",
    name: "Hari Kemerdekaan RI",
    source: "nasional",
    active: true,
  },
  {
    id: "h-2",
    date: "2026-12-25",
    dayName: "Jumat",
    name: "Hari Raya Natal",
    source: "nasional",
    active: true,
  },
  {
    id: "h-3",
    date: "2026-12-19",
    dayName: "Sabtu",
    name: "Libur Akhir Semester",
    source: "sekolah",
    active: true,
  },
];

function matches(holiday: Holiday, filters: HolidayFilters): boolean {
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

export async function fetchHolidays(
  filters: HolidayFilters,
): Promise<Holiday[]> {
  await delay();
  // Urutan baris mengikuti urutan penyimpanan (persis Figma), bukan tanggal.
  return store.filter((holiday) => matches(holiday, filters));
}

export async function fetchHolidayOptions(): Promise<HolidayFilterOptions> {
  await delay(60);
  return {
    years: ["2025", "2026", "2027"],
    months: MONTH_NAMES.map((label, index) => ({
      value: String(index + 1),
      label,
    })),
  };
}

export async function addHoliday(draft: HolidayDraft): Promise<void> {
  await delay();
  if (store.some((holiday) => holiday.date === draft.date)) {
    throw new Error("Hari libur sudah terdaftar pada tanggal ini");
  }
  store = [
    ...store,
    {
      id: `h-${Date.now()}`,
      date: draft.date,
      dayName: holidayDayName(draft.date),
      name: draft.name,
      // Ditambahkan manual = sumber internal sekolah (dapat dihapus).
      source: "sekolah",
      active: true,
    },
  ];
}

export async function updateHoliday(
  id: string,
  draft: HolidayDraft,
): Promise<void> {
  await delay();
  store = store.map((holiday) =>
    holiday.id === id ? { ...holiday, name: draft.name } : holiday,
  );
}

export async function deleteHoliday(id: string): Promise<void> {
  await delay();
  store = store.filter((holiday) => holiday.id !== id);
}

export async function toggleHoliday(id: string): Promise<void> {
  await delay();
  store = store.map((holiday) =>
    holiday.id === id ? { ...holiday, active: !holiday.active } : holiday,
  );
}

/** Sinkron kalender nasional; mengembalikan stempel "Sinkron terakhir" baru. */
export async function syncNationalHolidays(): Promise<string> {
  await delay(300);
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

export function holidaySourceLabel(source: Holiday["source"]): string {
  return source === "nasional" ? "Nasional" : "Sekolah";
}
