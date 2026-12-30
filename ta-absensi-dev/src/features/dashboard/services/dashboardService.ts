import api from "@/core/api/api";
import type { Entry } from "@/features/reporting/journalData";
import { fetchMyActivities } from "@/features/schedule/services/activityAttendanceService";
import { activityTime } from "@/features/schedule/utils/activityAttendance";
import type { LeaveRequestResponse } from "@/features/student-attendance/interface";
import { StudentAttendanceService } from "@/features/student-attendance/services/studentAttendanceService";
import { teacherAttendanceService, type Attendance, type Schedule } from "@/features/teacher-attendance/services/teacherAttendanceService";
import type { DashboardSource, LeaveItem, Lesson } from "../types";

interface ClassRow {
  id: number;
  name: string;
  wali_kelas_user_id?: number | null;
  wali_kelas?: { name: string } | null;
}
interface ActivityRow {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  classes?: { id: number; name: string }[];
}
type ScheduleRow = Omit<Schedule, "teacher"> & { teacher?: { user_id: number; name: string } };

async function fetchAll<T>(url: string, params: object, signal: AbortSignal): Promise<T[]> {
  const rows: T[] = [];
  for (let page = 1; ; page++) {
    const { data } = await api.get(url, { signal, params: { ...params, page, limit: 100 } });
    const { items, meta } = data.data;
    rows.push(...(items ?? []));
    if (page >= meta.total_pages || !items?.length) return rows;
  }
}

const day = (today: string) => ({ date_from: today, date_to: today });
const byTime = (a: Lesson, b: Lesson) => a.time.localeCompare(b.time);

const toActivity = (row: ActivityRow, detail: string): Lesson => ({
  id: `kegiatan-${row.id}`,
  time: activityTime(row),
  subject: row.name,
  detail,
  status: "Kegiatan",
  tone: "blue",
});

// shortcut: dihitung sekali saat dimuat, jadi status berganti setelah halaman dibuka ulang; perbarui berkala kalau perlu langsung berubah.
const hasStarted = (slot: ScheduleRow) =>
  slot.start_time.slice(0, 5) <= new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

function toTeachingLesson(slot: ScheduleRow, userId: number, record?: Attendance): Lesson {
  const mine = slot.teacher?.user_id === userId;
  const [status, tone, note]: [string, Lesson["tone"], string?] = !mine
    ? ["Guru Pengganti", "blue", `menggantikan ${slot.teacher?.name}`]
    : record?.status === "guru_pengganti"
      ? ["Guru Pengganti", "blue", `digantikan ${record.confirmed_teacher?.name}`]
      : record?.status === "hadir"
        ? ["Terkonfirmasi", "green"]
        : record?.status === "tidak_hadir"
          ? ["Tidak Hadir", "red"]
          : hasStarted(slot)
            ? ["Belum Konfirmasi", "amber"]
            : ["Belum Mulai", "neutral"];
  return {
    id: String(slot.id),
    time: activityTime(slot),
    subject: slot.subject?.name ?? "Mata Pelajaran",
    detail: [slot.class?.name, note].filter(Boolean).join(" · "),
    status,
    tone,
  };
}

const toLeave = (row: LeaveRequestResponse): LeaveItem => ({
  id: row.id,
  name: row.student?.name ?? "Siswa",
  type: row.type === "sakit" ? "Sakit" : "Izin",
  status: row.status,
});

export const dashboardService: DashboardSource = {
  async summary(signal) {
    return (await api.get("/dashboard/summary", { signal })).data.data;
  },

  async myClass(userId, student, signal) {
    const [rows, year] = await Promise.all([
      fetchAll<ClassRow>("/classes", { is_active: true }, signal),
      // Hanya pelengkap sapaan: kegagalannya tidak menutup kartu kelas.
      api.get<{ data: { name: string; semester: number } }>("/academic-years/active", { signal })
        .then((response) => response.data.data)
        .catch(() => undefined),
    ]);
    const mine = student ? rows[0] : rows.find((row) => row.wali_kelas_user_id === userId);
    return {
      id: mine?.id,
      name: mine?.name,
      homeroomTeacher: mine?.wali_kelas?.name,
      year: year && `TA ${year.name} · Semester ${year.semester}`,
    };
  },

  // Akun yang juga admin, waka, atau wali menerima jadwal guru lain, jadi disaring lagi di sini.
  async teaching(userId, today, signal) {
    const [schedules, records, activities] = await Promise.all([
      fetchAll<ScheduleRow>("/schedules", day(today), signal),
      fetchAll<Attendance>("/teacher-attendance", day(today), signal),
      fetchAll<ActivityRow>("/school-activities", day(today), signal),
    ]);
    const own = schedules.filter((slot) => slot.teacher?.user_id === userId);
    const substituted = records
      .filter((r) => r.confirmed_teacher?.user_id === userId && r.scheduled_teacher?.user_id !== userId)
      .flatMap((r) => (r.schedule ? [r.schedule as ScheduleRow] : []));
    const recordOf = new Map(records.map((r) => [r.schedule_id, r]));
    const taught = new Set(own.map((slot) => slot.class_id));
    return [
      ...[...own.filter((slot) => slot.type === "pelajaran"), ...substituted].map((slot) =>
        toTeachingLesson(slot, userId, recordOf.get(slot.id)),
      ),
      ...activities.flatMap((row) => {
        const classes = (row.classes ?? []).filter((c) => taught.has(c.id));
        return classes.length ? [toActivity(row, classes.map((c) => c.name).join(", "))] : [];
      }),
    ].sort(byTime);
  },

  async journals(userId, today, signal) {
    const rows = await fetchAll<Entry>("/journals", { ...day(today), is_filled: false }, signal);
    return rows
      .filter((row) => (row.substitute_teacher ?? row.teacher)?.user_id === userId)
      .map((row) => ({
        id: String(row.schedule_id),
        subject: row.subject?.name ?? "Mata Pelajaran",
        detail: `${activityTime(row)} · ${row.class?.name ?? "—"}`,
        substitute: !!row.substitute_teacher,
      }));
  },

  async classDay(classId, activityDetail, today, signal) {
    const params = { ...day(today), class_id: classId };
    const [lessons, activities] = await Promise.all([
      fetchAll<ScheduleRow>("/schedules", { ...params, type: "pelajaran" }, signal),
      fetchAll<ActivityRow>("/school-activities", params, signal),
    ]);
    return [
      ...lessons.map((slot): Lesson => ({
        id: String(slot.id),
        time: activityTime(slot),
        subject: slot.subject?.name ?? "Mata Pelajaran",
        detail: slot.teacher?.name ?? "—",
        status: "Pelajaran",
        tone: "blue",
      })),
      ...activities.map((row) => toActivity(row, activityDetail)),
    ].sort(byTime);
  },

  async review(classId, today, signal) {
    const params = { date: today, status: "draft", class_id: classId };
    return (await fetchAll<LeaveRequestResponse>("/leave-requests", params, signal)).map(toLeave);
  },

  async events(signal) {
    return (await fetchMyActivities({ scope: "today" }, signal)).activities;
  },

  async classLeaves() {
    return ((await StudentAttendanceService.getClassTodayLeaveSummary()).data?.items ?? []).map(toLeave);
  },

  async activeLesson() {
    const { schedule, status } = await teacherAttendanceService.getActiveSchedule();
    if (!schedule || status) return null;
    return [schedule.subject?.name, schedule.teacher?.name, activityTime(schedule)].filter((text) => text != null);
  },

  async month(signal) {
    const { data } = await api.get("/attendances", { signal, params: { preset: "this_month", limit: 1 } });
    return data.data.summary;
  },
};
