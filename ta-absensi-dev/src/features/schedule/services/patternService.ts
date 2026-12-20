/**
 * Mock data & simulasi CRUD Pola Jadwal Mingguan. Ganti fungsi-fungsi di
 * bawah dengan pemanggilan API nyata saat backend tersedia; bentuk param/
 * balikan sudah disusun sebagai kontrak awal (Q5).
 */
import type {
  PatternFilterOptions,
  PatternFilters,
  PatternSlot,
  PatternSlotDraft,
} from "../interface/schedule";
import { timeRangeLabel } from "../utils/date";
import { emailOf } from "./scheduleService";

const delay = (ms = 120) => new Promise<void>((resolve) => setTimeout(resolve, ms));

interface SeedRow {
  day: PatternSlot["day"];
  timeStart: string;
  timeEnd: string;
  className: string;
  subject: string;
  teacher: string;
}

// Tiga baris persis seperti frame Figma E4-Admin Pola jadwal mingguan.
const FIGMA_SEED: SeedRow[] = [
  {
    day: "Senin",
    timeStart: "07.00",
    timeEnd: "08.30",
    className: "XII TKJ 1",
    subject: "Matematika",
    teacher: "Yuni Astuti, S.pd",
  },
  {
    day: "Senin",
    timeStart: "10.15",
    timeEnd: "11.45",
    className: "XI RPL 2",
    subject: "Produktif RPL",
    teacher: "Yuli, S.pd",
  },
  {
    day: "Selasa",
    timeStart: "07.00",
    timeEnd: "08.30",
    className: "X RPL 1",
    subject: "Bahasa Indonesia",
    teacher: "Budi Santoso, S.pd",
  },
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

function buildSlot(
  id: string,
  seed: PatternSlot,
  status: PatternSlot["status"],
): PatternSlot {
  return {
    ...seed,
    id,
    status,
    timeLabel: timeRangeLabel(seed.timeStart, seed.timeEnd),
  };
}

let store: PatternSlot[] = FIGMA_SEED.map((seed, i) =>
  buildSlot(
    `p-${i + 1}`,
    {
      day: seed.day,
      timeStart: seed.timeStart,
      timeEnd: seed.timeEnd,
      timeLabel: "",
      className: seed.className,
      subject: seed.subject,
      teacher: seed.teacher,
      status: "aktif",
      effectiveFrom: "2026-10-12",
    },
    "aktif",
  ),
);

const DAY_ORDER = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

function matches(slot: PatternSlot, filters: PatternFilters): boolean {
  if (filters.day && slot.day !== filters.day) return false;
  if (filters.className && slot.className !== filters.className) return false;
  if (filters.subject && slot.subject !== filters.subject) return false;
  if (filters.teacher && slot.teacher !== filters.teacher) return false;
  if (filters.status && slot.status !== filters.status) return false;
  return true;
}

function sortSlots(slots: PatternSlot[]): PatternSlot[] {
  return [...slots].sort(
    (a, b) =>
      DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day) ||
      a.timeStart.localeCompare(b.timeStart) ||
      a.className.localeCompare(b.className),
  );
}

export async function fetchPatternSlots(
  filters: PatternFilters,
): Promise<PatternSlot[]> {
  await delay();
  return sortSlots(store.filter((slot) => matches(slot, filters)));
}

export async function fetchPatternOptions(): Promise<PatternFilterOptions> {
  await delay(60);
  return {
    classes: [...CLASSES],
    subjects: SUBJECT_TEACHERS.map(([subject]) => subject),
    teachers: [...new Set(store.map((slot) => slot.teacher))],
  };
}

export async function addPatternSlot(draft: PatternSlotDraft): Promise<void> {
  await delay();
  store = [
    ...store,
    buildSlot(
      `p-${Date.now()}`,
      {
        day: draft.day,
        timeStart: draft.timeStart,
        timeEnd: draft.timeEnd,
        timeLabel: "",
        className: draft.className,
        subject: draft.subject,
        teacher: draft.teacher,
        status: "aktif",
        effectiveFrom: draft.effectiveFrom ?? "2026-10-12",
      },
      "aktif",
    ),
  ];
}

export async function updatePatternSlot(
  id: string,
  draft: PatternSlotDraft,
): Promise<void> {
  await delay();
  store = store.map((slot) =>
    slot.id === id
      ? {
          ...slot,
          ...draft,
          effectiveFrom: draft.effectiveFrom ?? slot.effectiveFrom,
          timeLabel: timeRangeLabel(draft.timeStart, draft.timeEnd),
        }
      : slot,
  );
}

/** Nonaktifkan/aktifkan kembali slot pola. */
export async function togglePatternSlot(id: string): Promise<void> {
  await delay();
  store = store.map((slot) =>
    slot.id === id
      ? { ...slot, status: slot.status === "aktif" ? "nonaktif" : "aktif" }
      : slot,
  );
}

export function patternTeacherOption(teacher: string): string {
  return `${teacher} (${emailOf(teacher)})`;
}
