import type { AttendanceStatus } from "@/features/student-attendance/interface";

export interface ActivityParticipant {
  student_id: number;
  nisn: string;
  student_name: string;
  attendance_id: number | null;
  status: AttendanceStatus | null;
  prefilled_status?: AttendanceStatus;
  source: string | null;
  source_label: string | null;
  leave_request_outcome: string | null;
  note: string | null;
  updated_at: string | null;
}

export interface ActivityRoster {
  school_activity_id: number;
  name: string;
  date: string;
  start_time: string;
  end_time: string;
  class_id: number;
  class_name: string;
  participants: ActivityParticipant[] | null;
}

export interface ActivityAttendanceRow {
  id: number;
  school_activity_id: number;
  school_activity?: { name: string; date: string; start_time: string; end_time: string };
  class_id: number;
  class?: { name: string };
  student_id: number;
  student?: { name: string; nisn: string };
  status: AttendanceStatus;
  source: string;
  source_label: string;
  note: string | null;
  correction_reason: string | null;
  updated_at: string;
}

export interface ActivityAttendancePage {
  items: ActivityAttendanceRow[] | null;
  meta: { total: number; total_pages: number };
}

/** Satu kegiatan di satu kelas. */
export interface ActivityClass {
  activityId: number;
  classId: number;
}

export interface MyActivity {
  school_activity_id: number;
  class_id: number;
  class_name: string;
  name: string;
  date: string;
  start_time: string;
  end_time: string;
  is_holiday_activity: boolean;
  total_students: number;
  filled_count: number;
  progress_status: "belum_diisi" | "sebagian" | "selesai";
}

export interface MyActivities {
  class_name: string;
  activities: MyActivity[];
}

export interface ActivityOption {
  id: number;
  name: string;
  date: string;
  classes: { id: number; name: string }[];
}

/** Siswa yang absensinya dikoreksi; `attendanceId` kosong berarti belum diabsen. */
export interface CorrectionTarget extends ActivityClass {
  attendanceId: number | null;
  updatedAt: string | null;
  studentId: number;
  studentName: string;
  activityName: string;
  date: string;
  time: string;
  className: string;
  status: AttendanceStatus | null;
  sourceLabel: string | null;
  note: string | null;
}
