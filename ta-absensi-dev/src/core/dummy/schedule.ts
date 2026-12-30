import type {
  Holiday,
  PatternSlot,
  ScheduleItem,
  SchoolActivityItem,
  SelectOptionItem,
  TeachingCell,
  TeachingSlot,
} from "@/features/schedule/interface/schedule";
import { formatDateLabel, timeRangeLabel } from "@/features/schedule/utils/date";

export const DUMMY_CLASSES: SelectOptionItem[] = [
  { id: 1, label: "XII TKJ 1" },
  { id: 2, label: "X RPL 1" },
  { id: 3, label: "XII RPL 1" },
  { id: 4, label: "XI RPL 2" },
  { id: 5, label: "X RPL 3" },
  { id: 6, label: "X RPL 2" },
  { id: 7, label: "XI RPL 1" },
  { id: 8, label: "X DKV 1" },
  { id: 9, label: "X TEI 1" },
  { id: 10, label: "X TKJ 1" },
];

export const DUMMY_SUBJECTS: SelectOptionItem[] = [
  { id: 1, code: "MTK", label: "Matematika" },
  { id: 2, code: "BIN", label: "Bahasa Indonesia" },
  { id: 3, code: "PRPL", label: "Produktif RPL" },
  { id: 4, code: "SEJ", label: "Sejarah Indonesia" },
  { id: 5, code: "ZBK", label: "Zona Bakat" },
  { id: 6, code: "SBD", label: "Seni Budaya" },
  { id: 7, code: "PDKV", label: "Produktif DKV" },
  { id: 8, code: "PTEI", label: "Produktif TEI" },
  { id: 9, code: "BIG", label: "Bahasa Inggris" },
];

export const DUMMY_TEACHERS: SelectOptionItem[] = [
  { id: 1, label: "Yuni Astuti, S.pd", email: "yuni@eabsensi.sch.id" },
  { id: 2, label: "Budi Santoso, S.pd", email: "budi.s@eabsensi.sch.id" },
  { id: 3, label: "Budi, S.pd", email: "budi@eabsensi.sch.id" },
  { id: 4, label: "Yuli, S.pd", email: "yuli@eabsensi.sch.id" },
  { id: 5, label: "Santoso, S.pd", email: "santoso@eabsensi.sch.id" },
  { id: 6, label: "Yuliana, S.pd", email: "yuliana@eabsensi.sch.id" },
  { id: 7, label: "Budiana, S.pd", email: "budiana@eabsensi.sch.id" },
  { id: 8, label: "Marko, S.pd", email: "marko@eabsensi.sch.id" },
  { id: 9, label: "Budiman, S.pd", email: "budiman@eabsensi.sch.id" },
];

interface SeedRow {
  timeStart: string;
  timeEnd: string;
  className: string;
  subject: string;
  teacher: string;
  type?: ScheduleItem["type"];
}

// 10 baris pertama persis seperti frame Figma E4-03.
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

const SLOTS: Array<[string, string]> = [
  ["07.00", "08.30"],
  ["08.30", "10.00"],
  ["10.15", "11.45"],
  ["11.45", "12.30"],
];

export function dummyEmailOf(teacher: string): string {
  const slug = teacher
    .split(",")[0]
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim()
    .split(/\s+/)[0];
  return `${slug}@eabsensi.sch.id`;
}

export function buildDummySchedules(): ScheduleItem[] {
  const nowIso = "2026-10-12T07:00:00Z";
  const items: ScheduleItem[] = FIGMA_SEED.map((seed, i) => ({
    id: `s-${i + 1}`,
    date: "2026-10-12",
    dateLabel: formatDateLabel("2026-10-12"),
    timeStart: seed.timeStart,
    timeEnd: seed.timeEnd,
    timeLabel: timeRangeLabel(seed.timeStart, seed.timeEnd),
    classId: DUMMY_CLASSES.find((c) => c.label === seed.className)?.id,
    className: seed.className,
    subjectId: DUMMY_SUBJECTS.find((s) => s.label === seed.subject)?.id,
    subject: seed.subject,
    teacherId: DUMMY_TEACHERS.find((t) => t.label === seed.teacher)?.id,
    teacher: seed.teacher,
    teacherEmail: dummyEmailOf(seed.teacher),
    type: seed.type ?? "pelajaran",
    updatedAt: nowIso,
  }));

  for (let i = 0; i < 130; i += 1) {
    const day = 13 + (i % 6);
    const date = `2026-10-${String(day).padStart(2, "0")}`;
    const [timeStart, timeEnd] = SLOTS[i % SLOTS.length];
    const subj = DUMMY_SUBJECTS[i % DUMMY_SUBJECTS.length];
    const teacher = DUMMY_TEACHERS[i % DUMMY_TEACHERS.length];
    const cls = DUMMY_CLASSES[(i * 3) % DUMMY_CLASSES.length];
    const isActivity = day === 14 && i % 15 === 0;

    items.push({
      id: `s-${items.length + 1}`,
      date,
      dateLabel: formatDateLabel(date),
      timeStart,
      timeEnd,
      timeLabel: timeRangeLabel(timeStart, timeEnd),
      classId: cls.id,
      className: cls.label,
      subjectId: subj.id,
      subject: isActivity ? "Class Meeting Hari 1" : subj.label,
      teacherId: teacher.id,
      teacher: isActivity ? "—" : teacher.label,
      teacherEmail: isActivity ? undefined : teacher.email,
      type: isActivity ? "kegiatan" : "pelajaran",
      activityName: isActivity ? "Class Meeting Hari 1" : null,
      updatedAt: nowIso,
    });
  }

  return items;
}

export function buildDummyPatternSlots(): PatternSlot[] {
  const nowIso = "2026-10-12T07:00:00Z";
  return [
    {
      id: "p-1",
      academicYearId: 1,
      semester: 1,
      dayOfWeek: 1,
      day: "Senin",
      timeStart: "07.00",
      timeEnd: "08.30",
      timeLabel: "07.00–08.30",
      classId: 1,
      className: "XII TKJ 1",
      subjectId: 1,
      subject: "Matematika",
      teacherId: 1,
      teacher: "Yuni Astuti, S.pd",
      status: "aktif",
      effectiveFrom: "2026-10-12",
      updatedAt: nowIso,
    },
    {
      id: "p-2",
      academicYearId: 1,
      semester: 1,
      dayOfWeek: 1,
      day: "Senin",
      timeStart: "10.15",
      timeEnd: "11.45",
      timeLabel: "10.15–11.45",
      classId: 4,
      className: "XI RPL 2",
      subjectId: 3,
      subject: "Produktif RPL",
      teacherId: 4,
      teacher: "Yuli, S.pd",
      status: "aktif",
      effectiveFrom: "2026-10-12",
      updatedAt: nowIso,
    },
    {
      id: "p-3",
      academicYearId: 1,
      semester: 1,
      dayOfWeek: 2,
      day: "Selasa",
      timeStart: "07.00",
      timeEnd: "08.30",
      timeLabel: "07.00–08.30",
      classId: 2,
      className: "X RPL 1",
      subjectId: 2,
      subject: "Bahasa Indonesia",
      teacherId: 2,
      teacher: "Budi Santoso, S.pd",
      status: "aktif",
      effectiveFrom: "2026-10-12",
      updatedAt: nowIso,
    },
    {
      id: "p-4",
      academicYearId: 1,
      semester: 1,
      dayOfWeek: 3,
      day: "Rabu",
      timeStart: "08.30",
      timeEnd: "10.00",
      timeLabel: "08.30–10.00",
      classId: 5,
      className: "X RPL 3",
      subjectId: 4,
      subject: "Sejarah Indonesia",
      teacherId: 5,
      teacher: "Santoso, S.pd",
      status: "nonaktif",
      effectiveFrom: "2026-10-12",
      updatedAt: nowIso,
    },
  ];
}

export function buildDummyHolidays(): Holiday[] {
  const nowIso = "2026-12-01T01:00:00Z";
  return [
    {
      id: "h-1",
      date: "2026-08-17",
      dayName: "Senin",
      name: "Hari Kemerdekaan RI",
      source: "nasional",
      active: true,
      updatedAt: nowIso,
    },
    {
      id: "h-2",
      date: "2026-12-25",
      dayName: "Jumat",
      name: "Hari Raya Natal",
      source: "nasional",
      active: true,
      updatedAt: nowIso,
    },
    {
      id: "h-3",
      date: "2026-12-19",
      dayName: "Sabtu",
      name: "Libur Akhir Semester",
      source: "sekolah",
      active: true,
      updatedAt: nowIso,
    },
    {
      id: "h-4",
      date: "2026-11-10",
      dayName: "Selasa",
      name: "Hari Pahlawan (KBM Tetap Jalan)",
      source: "nasional",
      active: false,
      updatedAt: nowIso,
    },
  ];
}

export const DUMMY_TEACHING_SLOTS: TeachingSlot[] = [
  { timeStart: "07.00", timeEnd: "08.30", timeLabel: "07.00–08.30" },
  { timeStart: "08.30", timeEnd: "10.00", timeLabel: "08.30–10.00" },
  { timeStart: "10.15", timeEnd: "11.45", timeLabel: "10.15–11.45" },
];

export const DUMMY_TEACHING_CELLS: TeachingCell[][] = [
  [
    { kind: "pelajaran", scheduleId: "s-1", subject: "Matematika", className: "XII TKJ 1", jurnal: true },
    { kind: "pelajaran", scheduleId: "s-2", subject: "Matematika", className: "X RPL 1" },
    { kind: "kegiatan", subject: "Class Meeting" },
    { kind: "kosong" },
    { kind: "pelajaran", scheduleId: "s-4", subject: "Matematika", className: "XI RPL 2" },
    { kind: "libur" },
  ],
  [
    { kind: "pelajaran", scheduleId: "s-5", subject: "Matematika", className: "XI RPL 2" },
    { kind: "kosong" },
    { kind: "kegiatan", subject: "Class Meeting" },
    { kind: "pelajaran", scheduleId: "s-6", subject: "Matematika", className: "XII TKJ 1" },
    { kind: "kosong" },
    { kind: "kosong" },
  ],
  [
    { kind: "kosong" },
    { kind: "pelajaran", scheduleId: "s-7", subject: "Matematika", className: "XII TKJ 1" },
    { kind: "pelajaran", scheduleId: "s-8", subject: "Matematika", className: "X RPL 1" },
    { kind: "pelajaran", scheduleId: "s-9", subject: "Matematika", className: "X RPL 1" },
    { kind: "pelajaran", scheduleId: "s-10", subject: "Matematika", className: "XII TKJ 1" },
    { kind: "kosong" },
  ],
];

export function buildDummyActivities(): SchoolActivityItem[] {
  const nowIso = "2026-10-12T07:00:00Z";
  return [
    {
      id: "act-1",
      date: "2026-08-17",
      timeStart: "07.00",
      timeEnd: "08.00",
      timeLabel: "07.00–08.00",
      name: "Upacara 17 Agustus",
      classIds: [],
      classesLabel: "Semua kelas (12)",
      sourceLabel: "Kegiatan khusus",
      attendanceStatus: "Sudah terisi",
      updatedAt: nowIso,
    },
    {
      id: "act-2",
      date: "2026-10-14",
      timeStart: "07.00",
      timeEnd: "11.45",
      timeLabel: "07.00–11.45",
      name: "Class Meeting Hari 1",
      classIds: [2, 6],
      classesLabel: "X RPL 1, X RPL 2",
      sourceLabel: "Konversi jadwal",
      attendanceStatus: "Belum ada",
      updatedAt: nowIso,
    },
  ];
}
