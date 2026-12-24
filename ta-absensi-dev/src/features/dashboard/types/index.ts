import type { LucideIcon } from "lucide-react";
import type { Role } from "@/core/dummy/session";
import type { MyActivity } from "@/features/schedule/interface/activityAttendance";

export type StaffRole = Extract<
  Role,
  "admin" | "waka_kurikulum" | "waka_kesiswaan"
>;
export type Tone = "blue" | "green" | "amber" | "red" | "neutral";
export type Shortcut = {
  label: string;
  hint: string;
  icon: LucideIcon;
  to: string;
};

/** Hasil muat satu kartu. `data` dan `error` kosong berarti masih memuat. */
export interface Load<T> {
  data?: T;
  error?: string;
  retry: () => void;
}

export interface Summary {
  today_holiday: { name: string } | null;
  staff_summary?: {
    alpha_students_today?: number;
    unconfirmed_teachers_today?: number;
    school_activities_today?: number;
  };
}

/** `id` kosong: siswa belum punya kelas atau wali belum ditugaskan. */
export interface MyClass {
  id?: number;
  name?: string;
  homeroomTeacher?: string;
  year?: string;
}

export interface Lesson {
  id: string;
  time: string;
  subject: string;
  detail: string;
  status: string;
  tone: Tone;
}

export interface PendingJournal {
  id: string;
  subject: string;
  detail: string;
  substitute: boolean;
}

export interface LeaveItem {
  id: number;
  name: string;
  type: string;
  status: "draft" | "disetujui" | "ditolak";
}

export interface MonthSummary {
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
}

/** Sumber data kartu: server, atau contoh untuk akun demo. */
export interface DashboardSource {
  summary(signal: AbortSignal): Promise<Summary>;
  myClass(userId: number, student: boolean, signal: AbortSignal): Promise<MyClass>;
  teaching(userId: number, today: string, signal: AbortSignal): Promise<Lesson[]>;
  journals(userId: number, today: string, signal: AbortSignal): Promise<PendingJournal[]>;
  classDay(classId: number, activityDetail: string, today: string, signal: AbortSignal): Promise<Lesson[]>;
  review(classId: number, today: string, signal: AbortSignal): Promise<LeaveItem[]>;
  events(signal: AbortSignal): Promise<MyActivity[]>;
  classLeaves(signal: AbortSignal): Promise<LeaveItem[]>;
  /** Jam pelajaran berjalan yang gurunya belum tercatat; `null` bila tidak ada. */
  activeLesson(signal: AbortSignal): Promise<string[] | null>;
  month(signal: AbortSignal): Promise<MonthSummary>;
}
