import api from "@/core/api/api";
import { fetchActivityAttendances, fetchActivityOptions, fetchMyActivities } from "@/features/schedule/services/activityAttendanceService";
import type { Attendance } from "@/features/teacher-attendance/services/teacherAttendanceService";
import type { Entry } from "../journalData";
import type { Cell, ExportJob, MyClass, ReportQuery, ReportRows, ReportScope, ReportTab, ReportTableKind, Summary } from "../reportData";
import { saveFile } from "../shared";
import { formatJournalDate } from "../utils/journal";
import { share, statusShares } from "../utils/report";
import { journalService } from "./journalService";

export const REPORT_PAGE_SIZE = 10;

const SUMMARY_PATH: Record<ReportScope, string> = {
  all: "/reports/summary",
  self: "/reports/my-summary",
  class: "/reports/class-summary",
};
const EXPORT_PATH: Record<ReportScope, string> = {
  all: "/reports/export",
  self: "/reports/my-summary/export",
  class: "/reports/class-summary/export",
};

interface RecapStudent {
  student_name: string;
  class_name: string;
  hadir_sessions: number;
  izin_sessions: number;
  sakit_sessions: number;
  alpha_sessions: number;
  dispensasi_sessions: number;
}

interface Request {
  query: ReportQuery;
  page: number;
  user?: number;
  signal: AbortSignal;
}

/** Endpoint rincian memakai nama tanggal yang berbeda dari /reports. */
function listParams({ start_date, end_date, ...filters }: ReportQuery) {
  return { date_from: start_date, date_to: end_date, ...filters };
}

async function students({ query, page, signal }: Request, withClass: boolean): Promise<ReportRows> {
  const response = await api.get("/attendances/recap", { signal, params: { ...listParams(query), page, limit: REPORT_PAGE_SIZE } });
  const { items, meta } = response.data.data;
  return {
    total: meta.total,
    rows: ((items ?? []) as RecapStudent[]).map((s) => [
      s.student_name,
      ...(withClass ? [s.class_name] : []),
      s.hadir_sessions, s.izin_sessions, s.sakit_sessions, s.alpha_sessions, s.dispensasi_sessions,
    ]),
  };
}

const TEACHER_STATUS = { hadir: "Hadir", guru_pengganti: "Guru Pengganti", tidak_hadir: "Tidak Hadir" };

async function teachers({ query, page, signal }: Request): Promise<ReportRows> {
  const response = await api.get("/teacher-attendance", { signal, params: { ...listParams(query), page, limit: REPORT_PAGE_SIZE } });
  const { items, meta } = response.data.data;
  return {
    total: meta.total,
    rows: ((items ?? []) as Attendance[]).map((a) => [
      a.schedule ? formatJournalDate(a.schedule.date) : "-",
      a.scheduled_teacher?.name ?? "-",
      a.schedule?.class?.name ?? "-",
      a.schedule?.subject?.name ?? "-",
      TEACHER_STATUS[a.status],
      a.is_self_confirmed ? "Konfirmasi Mandiri" : "-",
    ]),
  };
}

/** Jurnal per guru dan mata pelajaran. */
async function journalsByTeacher({ query, signal }: Request): Promise<ReportRows> {
  // shortcut: semua jadwal pada rentang diambil karena server belum punya rekap terkelompok; ganti kalau endpoint-nya ada.
  const load = (page: number) => journalService.list({ ...listParams(query), page, limit: 100 }, signal);
  const first = await load(1);
  const rest = await Promise.all(Array.from({ length: Math.max(0, first.meta.total_pages - 1) }, (_, i) => load(i + 2)));
  const groups = new Map<string, [string, string, number, number, number]>();
  for (const entry of [first, ...rest].flatMap((list) => list.items)) {
    // Jurnal yang diambil alih milik guru pengganti, sama dengan ringkasan dan file export.
    const owner = entry.substitute_teacher ?? entry.teacher;
    // Filter guru di server ikut mengembalikan jadwal guru itu yang sudah digantikan orang lain.
    if (query.teacher_id && String(owner?.id) !== query.teacher_id) continue;
    const key = `${owner?.id}/${entry.subject?.id}`;
    const row = groups.get(key) ?? [owner?.name ?? "-", entry.subject?.name ?? "-", 0, 0, 0];
    if (entry.journal) row[2] += 1;
    row[3] += 1;
    if (entry.journal && entry.substitute_teacher) row[4] += 1;
    groups.set(key, row);
  }
  return { rows: [...groups.values()].sort((a, b) => a[0].localeCompare(b[0], "id") || a[1].localeCompare(b[1], "id")) };
}

function journalNote(entry: Entry, user?: number): string {
  // Server mengosongkan status_label untuk jurnal yang sudah terisi.
  const label = entry.journal ? "Terisi" : entry.status_label;
  if (!entry.substitute_teacher) return label;
  if (entry.substitute_teacher.user_id === user) return entry.journal ? "Guru Pengganti" : `Guru Pengganti (${label})`;
  return entry.journal
    ? `Diisi oleh Guru Pengganti: ${entry.substitute_teacher.name}`
    : `Guru Pengganti: ${entry.substitute_teacher.name} (${label})`;
}

async function myJournals({ query, page, user, signal }: Request): Promise<ReportRows> {
  const { items, meta } = await journalService.list({ ...listParams(query), page, limit: REPORT_PAGE_SIZE }, signal);
  return {
    total: meta.total,
    rows: items.map((r) => [formatJournalDate(r.date), r.class?.name ?? "-", r.subject?.name ?? "-", journalNote(r, user)]),
  };
}

async function taughtClasses({ query, signal }: Request): Promise<ReportRows> {
  const response = await api.get("/classes", { signal, params: { limit: 100 } });
  const classes = (response.data.data.items ?? []) as { id: number; name: string }[];
  const rows = await Promise.all(classes.map(async ({ id, name }): Promise<Cell[] | null> => {
    const counts = (await reportService.summary("self", { ...query, class_id: String(id) }, signal)).student_attendance;
    return counts?.total_records ? [name, ...statusShares(counts)] : null;
  }));
  return { rows: rows.filter((row) => row !== null) };
}

/** Jumlah peserta tercatat dan yang hadir, untuk kegiatan yang tampil di halaman ini saja. */
async function activities({ query, page, signal }: Request, mine: boolean): Promise<ReportRows> {
  const { start_date, end_date, class_id } = query;
  const list = mine
    ? (await fetchMyActivities({ start_date, end_date }, signal)).activities.map((a) => ({ id: a.school_activity_id, name: a.name, date: a.date }))
    : (await fetchActivityOptions(start_date, end_date, signal)).filter((a) => !class_id || a.classes.some((c) => String(c.id) === class_id));
  const offset = (page - 1) * REPORT_PAGE_SIZE;
  const count = async (activity_id: number, status?: string) =>
    (await fetchActivityAttendances({ start_date, end_date, class_id, activity_id, status, limit: 1 }, signal)).meta.total;
  const rows = await Promise.all(list.slice(offset, offset + REPORT_PAGE_SIZE).map(async (a): Promise<Cell[]> => {
    const [total, present] = await Promise.all([count(a.id), count(a.id, "hadir")]);
    const date = formatJournalDate(a.date);
    if (!total) return mine ? [date, a.name, "Belum diabsen", "-"] : [date, a.name, "Belum diabsen", "-", "-"];
    return mine ? [date, a.name, `${present} dari ${total}`, share(present, total)] : [date, a.name, total, present, share(present, total)];
  }));
  return { rows, total: list.length };
}

const LOADERS: Record<ReportTableKind, (request: Request) => Promise<ReportRows>> = {
  student_attendance: (r) => students(r, true),
  teacher_attendance: teachers,
  teaching_journal: journalsByTeacher,
  school_activity_attendance: (r) => activities(r, false),
  taught_classes: taughtClasses,
  my_journals: myJournals,
  class_students: (r) => students(r, false),
  class_activities: (r) => activities(r, true),
};

/** Tabel yang dimuat sekaligus; pindah halaman tidak perlu meminta ulang. */
export const LOADED_AT_ONCE: ReportTableKind[] = ["teaching_journal", "taught_classes"];

export type ExportResult = "downloaded" | "queued" | "empty";

async function fileOrStatus(method: "get" | "post", url: string, name: string, data?: object): Promise<ExportResult> {
  const response = await api.request<Blob>({ method, url, data, responseType: "blob" });
  if (response.status === 202) return "queued";
  // Balasan 200 berupa JSON berarti tidak ada baris yang bisa diekspor.
  if (response.data.type.includes("json")) return "empty";
  saveFile(response.data, name);
  return "downloaded";
}

export const reportService = {
  async summary(scope: ReportScope, query: ReportQuery, signal: AbortSignal, domains?: ReportTab): Promise<Summary> {
    const response = await api.get(SUMMARY_PATH[scope], { signal, params: { ...query, domains } });
    return response.data.data;
  },

  rows: (kind: ReportTableKind, request: Request) => LOADERS[kind](request),

  /** Kelas aktif yang diampu wali kelas ini, atau `null` kalau belum ditugaskan. */
  async myClass(user: number | undefined, signal: AbortSignal): Promise<MyClass | null> {
    const response = await api.get("/classes", { signal, params: { limit: 100 } });
    const items = (response.data.data.items ?? []) as { id: number; name: string; is_active: boolean; wali_kelas_user_id?: number; academic_year?: { name: string } }[];
    const mine = items.find((c) => c.is_active && c.wali_kelas_user_id === user);
    return mine ? { id: mine.id, name: mine.name, year: mine.academic_year?.name } : null;
  },

  export: (scope: ReportScope, query: Partial<ReportQuery>) => {
    const id = (value?: string | number) => Number(value) || undefined;
    return fileOrStatus("post", EXPORT_PATH[scope], `Rekap_${query.start_date}_sd_${query.end_date}.xlsx`, {
      start_date: query.start_date,
      end_date: query.end_date,
      class_id: id(query.class_id),
      student_id: id(query.student_id),
      subject_id: id(query.subject_id),
      teacher_id: id(query.teacher_id),
    });
  },

  async jobs(): Promise<ExportJob[]> {
    const response = await api.get("/reports/export", { params: { limit: 100 } });
    return ((response.data.data.items ?? []) as ExportJob[]).map((job) => ({
      ...job,
      hours_left: job.expires_at ? Math.ceil((Date.parse(job.expires_at) - Date.now()) / 3_600_000) : undefined,
    }));
  },

  download: (job: ExportJob) =>
    fileOrStatus("get", `/reports/export/${job.id}/download`, `Rekap_${job.filters?.start_date ?? job.id}_sd_${job.filters?.end_date ?? ""}.xlsx`),
};
