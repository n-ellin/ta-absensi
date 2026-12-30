import { addDaysIso, INITIAL_DATE, mondayOfIso } from "../utils/date";

export type ScheduleType = "pelajaran" | "kegiatan";

export interface SelectOptionItem {
  id: number;
  label: string;
  code?: string;
  email?: string;
}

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
  classId?: number;
  className: string;
  subjectId?: number;
  subject: string;
  teacherId?: number;
  teacher: string;
  teacherEmail?: string;
  type: ScheduleType;
  templateId?: number | null;
  schoolActivityId?: number | null;
  activityName?: string | null;
  updatedAt?: string;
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
  startDate: mondayOfIso(INITIAL_DATE),
  endDate: addDaysIso(mondayOfIso(INITIAL_DATE), 6),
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
  classItems?: SelectOptionItem[];
  subjectItems?: SelectOptionItem[];
  teacherItems?: SelectOptionItem[];
}

export interface SchedulePatch {
  date: string;
  timeStart: string;
  timeEnd: string;
  className: string;
  subject: string;
  teacher: string;
  classId?: number;
  subjectId?: number;
  teacherId?: number;
  updatedAt?: string;
}

export interface ActivityDraft {
  date: string;
  name: string;
  timeStart: string;
  timeEnd: string;
  className: string;
  classId?: number;
  allActiveClasses?: boolean;
}

// --- Pola Mingguan ---

export type PatternDay = "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat" | "Sabtu";

export const PATTERN_DAYS: PatternDay[] = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export const DAY_NAME_TO_NUMBER: Record<PatternDay, number> = {
  Senin: 1,
  Selasa: 2,
  Rabu: 3,
  Kamis: 4,
  Jumat: 5,
  Sabtu: 6,
};

export const DAY_NUMBER_TO_NAME: Record<number, PatternDay> = {
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

export interface PatternSlot {
  id: string;
  academicYearId?: number;
  semester?: number;
  dayOfWeek?: number;
  day: PatternDay;
  timeStart: string;
  timeEnd: string;
  /** "07.00–08.30" */
  timeLabel: string;
  classId?: number;
  className: string;
  subjectId?: number;
  subject: string;
  teacherId?: number;
  teacher: string;
  status: "aktif" | "nonaktif";
  /** ISO yyyy-mm-dd; field "Tanggal Mulai Efektif" pada dialog Edit. */
  effectiveFrom: string;
  updatedAt?: string;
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
  classItems?: SelectOptionItem[];
  subjectItems?: SelectOptionItem[];
  teacherItems?: SelectOptionItem[];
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
  updatedAt?: string;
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
  updatedAt?: string;
}

export interface HolidayFilters {
  year: string; // "2026"; tanpa opsi "Semua" (default = tahun aktif)
  month: string; // "" | "1".."12"
  source: string; // "" | "nasional" | "sekolah"
  status: string; // "" | "aktif" | "nonaktif"
}

export const EMPTY_HOLIDAY_FILTERS: HolidayFilters = {
  year: INITIAL_DATE.slice(0, 4),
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

// --- Jadwal Mengajar (guru mapel / wali kelas / siswa) ---

export type TeachingCellKind = "kosong" | "pelajaran" | "kegiatan" | "libur";

export interface TeachingCell {
  kind: TeachingCellKind;
  scheduleId?: string;
  activityId?: number;
  /** Nama mata pelajaran / nama kegiatan ("Class Meeting"). */
  subject?: string;
  className?: string;
  teacher?: string;
  /** Tampilkan tombol "Isi Jurnal" pada sel ini. */
  jurnal?: boolean;
  /** Guru yang login sudah konfirmasi hadir: tampilkan tombol "Absen Sekarang". */
  absen?: boolean;
  /** Jadwal hari depan: tombolnya tampil, tetapi belum bisa ditekan. */
  jurnalNanti?: boolean;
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

// --- Response shapes matching Go backend DTOs (dto/schedule.go) ---

export interface ApiEnvelope<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface BeScheduleResponse {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  class_id: number;
  class?: { id: number; name: string; grade_level: number; is_active: boolean };
  subject_id: number;
  subject?: { id: number; code: string; name: string; is_active: boolean };
  teacher_id: number;
  teacher?: {
    id: number;
    user_id: number;
    name: string;
    email: string;
    nip: string;
    is_active: boolean;
  };
  type: ScheduleType;
  template_id?: number | null;
  school_activity_id?: number | null;
  school_activity?: {
    id: number;
    date: string;
    name: string;
    start_time: string;
    end_time: string;
  } | null;
  activity_name?: string | null;
  updated_at: string;
}

export interface BeScheduleListPayload {
  items: BeScheduleResponse[];
  date_from: string;
  date_to: string;
  is_holiday: boolean;
  holiday?: { id: number; date: string; name: string; source: string } | null;
  holidays?: Array<{ id: number; date: string; name: string; source: string }>;
  meta: PaginationMeta;
}

export interface BeScheduleTemplateResponse {
  id: number;
  academic_year_id: number;
  semester: number;
  day_of_week: number;
  day_name: string;
  start_time: string;
  end_time: string;
  class_id: number;
  class?: { id: number; name: string; grade_level: number; is_active: boolean };
  subject_id: number;
  subject?: { id: number; code: string; name: string; is_active: boolean };
  teacher_id: number;
  teacher?: {
    id: number;
    user_id: number;
    name: string;
    email: string;
    nip: string;
    is_active: boolean;
  };
  is_active: boolean;
  updated_at: string;
}

export interface BeScheduleTemplateListPayload {
  items: BeScheduleTemplateResponse[];
  meta: PaginationMeta;
}

export interface BeSchoolHolidayResponse {
  id: number;
  date: string;
  name: string;
  source: HolidaySource;
  is_active: boolean;
  updated_at: string;
}

export interface BeSchoolHolidayListPayload {
  items: BeSchoolHolidayResponse[];
  meta: PaginationMeta;
}

export interface BeSyncNationalHolidaysPayload {
  year: number;
  fetched_count: number;
  created_count: number;
  updated_count: number;
  schedules_removed: number;
}

// --- Kegiatan Sekolah (school_activities) ---

export type ActivitySourceLabel = "Kegiatan khusus" | "Konversi jadwal";

export interface SchoolActivityItem {
  id: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  timeLabel: string;
  name: string;
  classIds: number[];
  classesLabel: string;
  sourceLabel: ActivitySourceLabel;
  attendanceStatus: "Sudah terisi" | "Terisi sebagian" | "Belum ada";
  updatedAt?: string;
}

export interface SchoolActivityFilters {
  startDate?: string;
  endDate?: string;
  className: string;
}

export const EMPTY_ACTIVITY_FILTERS: SchoolActivityFilters = {
  startDate: "",
  endDate: "",
  className: "",
};

export interface SchoolActivityDraft {
  date: string;
  name: string;
  timeStart: string;
  timeEnd: string;
  className: string;
  allActiveClasses?: boolean;
}

export interface BeSchoolActivityResponse {
  id: number;
  date: string;
  name: string;
  start_time: string;
  end_time: string;
  /** `source` dan `attendance_status` hanya dikirim di daftar, tidak di detail. */
  source?: "from_schedules" | "manual";
  attendance_status?: "belum_diisi" | "sebagian" | "selesai";
  updated_at: string;
  class_ids: number[];
  classes?: Array<{ id: number; name: string; grade_level: number; is_active: boolean }>;
}

export interface BeSchoolActivityListPayload {
  items: BeSchoolActivityResponse[];
  date_from: string;
  date_to: string;
  meta: PaginationMeta;
}
