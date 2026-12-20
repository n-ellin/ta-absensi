/**
 * Mock data & simulasi CRUD Daftar Jadwal. Ganti fungsi-fungsi di bawah
 * dengan pemanggilan API nyata saat backend tersedia; bentuk param/balikan
 * sudah disusun sebagai kontrak awal.
 */
import type {
  PagedSchedules,
  ScheduleFilterOptions,
  ScheduleFilters,
  ScheduleItem,
} from "../interface/schedule";
import { formatDateLabel, timeRangeLabel } from "../utils/date";

const delay = (ms = 120) => new Promise<void>((resolve) => setTimeout(resolve, ms));

interface SeedRow {
  timeStart: string;
  timeEnd: string;
  className: string;
  subject: string;
  teacher: string;
}

// Sepuluh baris persis seperti frame Figma E4-03.
const FIGMA_SEED: SeedRow[] = [
  { timeStart: "07.00", timeEnd: "08.30", className: "XII TKJ 1", subject: "Matematika", teacher: "Yuni Astuti, S.pd" },
  { timeStart: "07.00", timeEnd: "08.30", className: "X RPL 1", subject: "Bahasa Indonesia", teacher: "Budi Santoso, S.pd" },
  { timeStart: "07.00", timeEnd: "08.30", className: "XII RPL 1", subject: "Matematika", teacher: "Budi, S.pd" },
  { timeStart: "10.15", timeEnd: "11.45", className: "XI RPL 2", subject: "Produktif RPL", teacher: "Yuli, S.pd" },
  { timeStart: "10.15", timeEnd: "11.45", className: "X RPL 3", subject: "Sejarah Indonesia", teacher: "Santoso, S.pd" },
  { timeStart: "10.15", timeEnd: "11.45", className: "X RPL 2", subject: "Zona Bakat", teacher: "Yuliana, S.pd" },
  { timeStart: "11.45", timeEnd: "12.30", className: "XI RPL 1", subject: "Seni Budaya", teacher: "Santoso, S.pd" },
  { timeStart: "11.45", timeEnd: "12.30", className: "X DKV 1", subject: "Produktif DKV", teacher: "Budiana, S.pd" },
  { timeStart: "11.45", timeEnd: "12.30", className: "X TEI 1", subject: "Produktif TEI", teacher: "Marko, S.pd" },
  { timeStart: "11.45", timeEnd: "12.30", className: "X TKJ 1", subject: "Bahasa Inggris", teacher: "Budiman, S.pd" },
];

const CLASSES = [
  "XII TKJ 1",
  "X RPL 1",
  "XII RPL 1",
  "XI RPL 2",
  "X RPL 3",
  "X RPL 2",
  "XI RPL 1",
  "X DKV 1",
  "X TEI 1",
  "X TKJ 1",
];

const SUBJECT_TEACHERS: Array<[string, string]> = [
  ["Matematika", "Yuni Astuti, S.pd"],
  ["Bahasa Indonesia", "Budi Santoso, S.pd"],
  ["Produktif RPL", "Yuli, S.pd"],
  ["Sejarah Indonesia", "Santoso, S.pd"],
  ["Zona Bakat", "Yuliana, S.pd"],
  ["Seni Budaya", "Santoso, S.pd"],
  ["Produktif DKV", "Budiana, S.pd"],
  ["Produktif TEI", "Marko, S.pd"],
  ["Bahasa Inggris", "Budiman, S.pd"],
];

const SLOTS: Array<[string, string]> = [
  ["07.00", "08.30"],
  ["08.30", "10.00"],
  ["10.15", "11.45"],
  ["11.45", "12.30"],
];

export function emailOf(teacher: string): string {
  const slug = teacher
    .split(",")[0]
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim()
    .split(/\s+/)[0];
  return `${slug}@eabsensi.sch.id`;
}

function buildItem(
  id: string,
  date: string,
  seed: SeedRow,
  type: ScheduleItem["type"] = "pelajaran",
): ScheduleItem {
  return {
    id,
    date,
    dateLabel: formatDateLabel(date),
    timeStart: seed.timeStart,
    timeEnd: seed.timeEnd,
    timeLabel: timeRangeLabel(seed.timeStart, seed.timeEnd),
    className: seed.className,
    subject: seed.subject,
    teacher: seed.teacher,
    teacherEmail: emailOf(seed.teacher),
    type,
  };
}

function buildMockStore(): ScheduleItem[] {
  const items: ScheduleItem[] = FIGMA_SEED.map((seed, i) =>
    buildItem(`s-${i + 1}`, "2026-10-12", seed),
  );
  for (let i = 0; i < 130; i += 1) {
    const day = 13 + (i % 6);
    const date = `2026-10-${String(day).padStart(2, "0")}`;
    const [timeStart, timeEnd] = SLOTS[i % SLOTS.length];
    const [subject, teacher] = SUBJECT_TEACHERS[i % SUBJECT_TEACHERS.length];
    const className = CLASSES[(i * 3) % CLASSES.length];
    items.push(
      buildItem(`s-${items.length + 1}`, date, {
        timeStart,
        timeEnd,
        className,
        subject,
        teacher,
      }),
    );
  }
  return items;
}

let store = buildMockStore();

function matches(item: ScheduleItem, filters: ScheduleFilters): boolean {
  if (filters.startDate && item.date < filters.startDate) return false;
  if (filters.endDate && item.date > filters.endDate) return false;
  if (filters.className && item.className !== filters.className) return false;
  if (filters.subject && item.subject !== filters.subject) return false;
  if (filters.type && item.type !== filters.type) return false;
  const query = filters.search.trim().toLowerCase();
  if (query) {
    const haystack = `${item.subject} ${item.teacher} ${item.className}`.toLowerCase();
    if (!haystack.includes(query)) return false;
  }
  return true;
}

// Sort stabil: urutan seed (sesuai frame Figma) dipertahankan untuk
// tanggal & jam yang sama — tanpa tiebreak className.
function sortItems(items: ScheduleItem[]): ScheduleItem[] {
  return [...items].sort((a, b) =>
    a.date === b.date
      ? a.timeStart.localeCompare(b.timeStart)
      : a.date.localeCompare(b.date),
  );
}

export async function fetchSchedules(
  filters: ScheduleFilters,
  page: number,
  pageSize: number,
): Promise<PagedSchedules> {
  await delay();
  const filtered = sortItems(store.filter((item) => matches(item, filters)));
  const total = filtered.length;
  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
  };
}

export async function fetchFilterOptions(): Promise<ScheduleFilterOptions> {
  await delay(60);
  return {
    classes: [...CLASSES],
    subjects: SUBJECT_TEACHERS.map(([subject]) => subject),
    teachers: [...new Set(store.map((item) => item.teacher))].filter(
      (teacher) => teacher !== "—",
    ),
  };
}

export interface SchedulePatch {
  date: string;
  timeStart: string;
  timeEnd: string;
  className: string;
  subject: string;
  teacher: string;
}

export async function updateSchedule(id: string, patch: SchedulePatch): Promise<void> {
  await delay();
  store = store.map((item) =>
    item.id === id
      ? {
          ...item,
          ...patch,
          dateLabel: formatDateLabel(patch.date),
          timeLabel: timeRangeLabel(patch.timeStart, patch.timeEnd),
        }
      : item,
  );
}

export async function deleteSchedules(ids: string[]): Promise<void> {
  await delay();
  const target = new Set(ids);
  store = store.filter((item) => !target.has(item.id));
}

/** Hapus seluruh jadwal pada tanggal (dan kelas bila dipilih) tanpa riwayat. */
export async function deleteByDate(date: string, className: string): Promise<number> {
  await delay();
  const before = store.length;
  store = store.filter(
    (item) => !(item.date === date && (!className || item.className === className)),
  );
  return before - store.length;
}

export interface ActivityDraft {
  date: string;
  name: string;
  timeStart: string;
  timeEnd: string;
  className: string;
}

export async function addActivity(draft: ActivityDraft): Promise<void> {
  await delay();
  const id = `s-${Date.now()}`;
  store = [
    ...store,
    buildItem(
      id,
      draft.date,
      {
        timeStart: draft.timeStart,
        timeEnd: draft.timeEnd,
        className: draft.className,
        subject: draft.name,
        teacher: "—",
      },
      "kegiatan",
    ),
  ];
}

/** Ubah slot terpilih menjadi kegiatan (mock: tanpa penggabungan slot). */
export async function convertToActivity(ids: string[]): Promise<void> {
  await delay();
  const target = new Set(ids);
  store = store.map((item) =>
    target.has(item.id) ? { ...item, type: "kegiatan", subject: "Kegiatan Khusus" } : item,
  );
}
