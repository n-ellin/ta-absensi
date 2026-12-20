export type ScheduleType = "pelajaran" | "kegiatan";

export interface ScheduleItem {
  id: string;
  /** ISO yyyy-mm-dd */
  date: string;
  /** "Sen, 12 Okt 2026" */
  dateLabel: string;
  timeStart: string;
  timeEnd: string;
  /** "07.00–08.30" */
  timeLabel: string;
  className: string;
  subject: string;
  teacher: string;
  teacherEmail?: string;
  type: ScheduleType;
}

export interface ScheduleFilters {
  search: string;
  startDate?: string;
  endDate?: string;
  className: string; // "" = semua
  subject: string; // "" = semua
  type: string; // "" | "pelajaran" | "kegiatan"
}

export const EMPTY_FILTERS: ScheduleFilters = {
  search: "",
  startDate: "2026-10-12",
  endDate: "2026-10-18",
  className: "",
  subject: "",
  type: "",
};

export interface PagedSchedules {
  items: ScheduleItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ScheduleFilterOptions {
  classes: string[];
  subjects: string[];
  teachers: string[];
}

// --- Pola Mingguan ---

export type PatternDay = "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat";

export const PATTERN_DAYS: PatternDay[] = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
];

export interface PatternSlot {
  id: string;
  day: PatternDay;
  timeStart: string;
  timeEnd: string;
  /** "07.00–08.30" */
  timeLabel: string;
  className: string;
  subject: string;
  teacher: string;
  status: "aktif" | "nonaktif";
  /** ISO yyyy-mm-dd; field "Tanggal Mulai Efektif" pada dialog Edit. */
  effectiveFrom: string;
}

export interface PatternFilters {
  day: string; // "" | PatternDay
  className: string;
  subject: string;
  teacher: string;
  status: string; // "" | "aktif" | "nonaktif"
}

export const EMPTY_PATTERN_FILTERS: PatternFilters = {
  day: "",
  className: "",
  subject: "",
  teacher: "",
  status: "",
};

export interface PatternFilterOptions {
  classes: string[];
  subjects: string[];
  teachers: string[];
}

export interface PatternSlotDraft {
  day: PatternDay;
  timeStart: string;
  timeEnd: string;
  className: string;
  subject: string;
  teacher: string;
  /** Hanya dipakai mode Edit ("Tanggal Mulai Efektif"). */
  effectiveFrom?: string;
}

// --- Hari Libur ---

export type HolidaySource = "nasional" | "sekolah";

export interface Holiday {
  id: string;
  /** ISO yyyy-mm-dd */
  date: string;
  /** "Senin" */
  dayName: string;
  name: string;
  source: HolidaySource;
  active: boolean;
}

export interface HolidayFilters {
  year: string; // "2026"; tanpa opsi "Semua" (default = tahun aktif)
  month: string; // "" | "1".."12"
  source: string; // "" | "nasional" | "sekolah"
  status: string; // "" | "aktif" | "nonaktif"
}

export const EMPTY_HOLIDAY_FILTERS: HolidayFilters = {
  year: "2026",
  month: "",
  source: "",
  status: "",
};

export interface HolidayFilterOptions {
  years: string[];
  months: Array<{ value: string; label: string }>;
}

export interface HolidayDraft {
  /** ISO yyyy-mm-dd; terkunci saat mode edit. */
  date: string;
  name: string;
}

// --- Jadwal Mengajar (guru mapel) ---

export type TeachingCellKind = "kosong" | "pelajaran" | "kegiatan" | "libur";

export interface TeachingCell {
  kind: TeachingCellKind;
  /** Nama mata pelajaran / nama kegiatan ("Class Meeting"). */
  subject?: string;
  className?: string;
  /** Tampilkan tombol "Isi Jurnal" pada sel ini. */
  jurnal?: boolean;
}

export interface TeachingSlot {
  timeStart: string;
  timeEnd: string;
  /** "07.00–08.30" */
  timeLabel: string;
}

export interface TeachingDay {
  /** ISO yyyy-mm-dd (Senin–Sabtu). */
  date: string;
  /** "Senin 12 Okt" — header tampilan Mingguan. */
  shortLabel: string;
  /** "Senin, 12 Oktober 2026" — header tampilan Harian. */
  longLabel: string;
  /** Terisi bila kolom sedang libur (mis. "Hari Libur"). */
  holiday?: string;
}

export interface TeachingWeek {
  /** ISO yyyy-mm-dd Senin. */
  startDate: string;
  days: TeachingDay[];
  slots: TeachingSlot[];
  /** cells[slotIndex][dayIndex]. */
  cells: TeachingCell[][];
}
