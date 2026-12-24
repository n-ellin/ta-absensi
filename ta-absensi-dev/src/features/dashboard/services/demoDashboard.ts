import { currentClassId, useMaster } from "@/features/master-data/data/store";
import type { DashboardSource, LeaveItem, Lesson } from "../types";

const TEACHING: Lesson[] = [
  { id: "1", time: "07.00–08.30", subject: "Pemrograman Web", detail: "XI RPL 1", status: "Terkonfirmasi", tone: "green" },
  { id: "2", time: "08.30–10.00", subject: "Basis Data", detail: "X TKJ 2", status: "Belum Konfirmasi", tone: "amber" },
  { id: "3", time: "10.15–11.45", subject: "Pemrograman Dasar", detail: "XII RPL 2 · menggantikan Ahmad Rizal", status: "Guru Pengganti", tone: "blue" },
  { id: "4", time: "13.00–14.00", subject: "Matematika", detail: "XI TKJ 1", status: "Tidak Hadir", tone: "red" },
  { id: "5", time: "14.00–15.00", subject: "Pentas Seni", detail: "Seluruh kelas", status: "Kegiatan", tone: "blue" },
];
const lessons = (activityDetail: string): Lesson[] => [
  { id: "1", time: "07.00–08.30", subject: "Pemrograman Web", detail: "Rina Marlina", status: "Pelajaran", tone: "blue" },
  { id: "2", time: "08.30–10.00", subject: "Basis Data", detail: "Ratna Wulandari", status: "Pelajaran", tone: "blue" },
  { id: "3", time: "10.15–12.00", subject: "Pentas Seni", detail: activityDetail, status: "Kegiatan", tone: "blue" },
  { id: "4", time: "13.00–14.30", subject: "Bahasa Inggris", detail: "Siti Aminah", status: "Pelajaran", tone: "blue" },
];
const LEAVES: LeaveItem[] = [
  { id: 1, name: "Rizky Pratama", type: "Sakit", status: "draft" },
  { id: 2, name: "Nadia Putri", type: "Izin", status: "disetujui" },
  { id: 3, name: "Galih Prakoso", type: "Sakit", status: "disetujui" },
];
const event = (id: number, name: string, start_time: string, end_time: string, filled_count: number) => ({
  school_activity_id: id, class_id: 1, class_name: "XI RPL 1", name, date: "", start_time, end_time,
  is_holiday_activity: false, total_students: 30, filled_count,
  progress_status: filled_count === 30 ? "selesai" as const : filled_count ? "sebagian" as const : "belum_diisi" as const,
});

/** Contoh untuk akun demo. `mode` dan `card` dari alamat, misalnya ?state=error&card=teaching. */
export function demoDashboard(mode: string, card: string): DashboardSource {
  const holiday = mode === "holiday";
  const empty = mode === "empty";
  const show = <T,>(key: string, value: T): Promise<T> => {
    if (mode === "loading") return new Promise(() => {});
    return mode === "error" && card === key ? Promise.reject(new Error("demo")) : Promise.resolve(value);
  };
  return {
    summary: () => show("summary", {
      today_holiday: holiday ? { name: "Libur Semester Ganjil" } : null,
      staff_summary: empty || mode === "zero"
        ? { alpha_students_today: 0, unconfirmed_teachers_today: 0, school_activities_today: 0 }
        : { alpha_students_today: holiday ? 0 : 7, unconfirmed_teachers_today: holiday ? 0 : 3, school_activities_today: holiday ? 1 : 2 },
    }),
    myClass: async () => {
      const master = useMaster.getState();
      const year = master.tahun.find((t) => t.aktif);
      const group = master.kelas.find((k) => k.id === currentClassId(master) && k.aktif);
      const assigned = group && mode !== "no-class" && mode !== "unassigned";
      return {
        ...(assigned && { id: 1, name: group.nama, homeroomTeacher: "Budi Santoso" }),
        year: year && `TA ${year.nama} · ${year.semester}`,
      };
    },
    teaching: () => show("teaching", empty || holiday ? [] : TEACHING),
    journals: () => show("journal", empty || holiday || mode === "complete" ? [] : [
      { id: "3", subject: "Pemrograman Dasar", detail: "10.15–11.45 · XII RPL 2", substitute: true },
      { id: "2", subject: "Basis Data", detail: "08.30–10.00 · X TKJ 2", substitute: false },
    ]),
    classDay: (_id, activityDetail) => show("schedule", empty || holiday ? [] : lessons(activityDetail)),
    review: () => show("review", empty ? [] : LEAVES.slice(0, 2)),
    events: () => show("events", empty ? [] : holiday
      ? [event(1, "Upacara Peringatan Hari Besar", "07:00", "08:00", 0)]
      : [event(1, "Upacara Bendera", "07:00", "07:45", 0), event(2, "Pentas Seni", "10:00", "12:00", 20), event(3, "Bersih-bersih Kelas", "13:00", "14:00", 30)]),
    classLeaves: () => show("requests", empty || holiday ? [] : LEAVES),
    activeLesson: () => show("qr", empty || holiday || mode === "no-qr" ? null : ["Pemrograman Web", "Rina Marlina", "07.00–08.30"]),
    month: () => show("month", { hadir: 18, sakit: 1, izin: 1, alpha: 0 }),
  };
}
