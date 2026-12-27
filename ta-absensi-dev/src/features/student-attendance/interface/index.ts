export type AttendanceStatus = 'hadir' | 'izin' | 'sakit' | 'alpha' | 'dispensasi';
export type AttendanceSource = 'ceklis_guru' | 'fallback_wali_kelas' | 'auto_from_leave_request' | 'auto_from_dispensation' | 'manual_edit' | 'manual_guru';
export type LeaveRequestType = 'izin' | 'sakit';
export type LeaveRequestStatus = 'draft' | 'disetujui' | 'ditolak';
export type PermissionLetterType = 'pulang_tatib' | 'dispensasi';
export type FormMode = 'guru' | 'fallback_wali_kelas' | 'view';

export interface StudentSummary {
  id: number;
  user_id: number;
  name: string;
  nisn: string;
  class_id?: number | null;
  is_active: boolean;
}

export interface ScheduleClassSummary {
  id: number;
  name: string;
  grade_level: number;
  is_active: boolean;
}

export interface ScheduleSubjectSummary {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export interface ScheduleTeacherSummary {
  id: number;
  user_id: number;
  name: string;
  email: string;
  nip: string;
  is_active: boolean;
}

export interface ScheduleResponse {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  class_id: number;
  class?: ScheduleClassSummary;
  subject_id: number;
  subject?: ScheduleSubjectSummary;
  teacher_id: number;
  teacher?: ScheduleTeacherSummary;
  type: 'pelajaran' | 'kegiatan';
  activity_name?: string | null;
  updated_at: string;
}

export interface TeacherAttendanceResponse {
  id: number;
  schedule_id: number;
  status: 'hadir' | 'guru_pengganti' | 'tidak_hadir';
  confirmed_teacher_id?: number | null;
  confirmation_method?: string | null;
  confirmed_at?: string | null;
}

export interface AttendanceFormStudentItem {
  student_id: number;
  user_id: number;
  name: string;
  nisn: string;
  attendance_id?: number | null;
  status: AttendanceStatus | '' | null;
  source?: AttendanceSource | null;
  note?: string | null;
  is_locked_by_leave_request: boolean;
  leave_request_id?: number | null;
  leave_request_status?: LeaveRequestStatus | null;
  dispensation_status?: LeaveRequestStatus | null;
  /** Jam pulang dari surat pulang; hanya untuk jam pelajaran sesudahnya. */
  leave_time?: string | null;
  updated_at?: string | null;
}

export interface ScheduleAttendanceFormResponse {
  schedule: ScheduleResponse;
  teacher_attendance?: TeacherAttendanceResponse | null;
  form_mode: FormMode;
  is_already_recorded: boolean;
  can_submit: boolean;
  students: AttendanceFormStudentItem[];
}

export interface StudentAttendanceResponse {
  id: number;
  schedule_id: number;
  schedule?: ScheduleResponse;
  student_id: number;
  student?: StudentSummary;
  class_id: number;
  class?: ScheduleClassSummary;
  academic_year_id: number;
  status: AttendanceStatus;
  source: AttendanceSource | string;
  created_by: number;
  updated_by: number;
  note?: string | null;
  updated_at: string;
}

export interface SubmitScheduleAttendancesPayload {
  /** Wajib saat Admin/Waka Kurikulum mencatat absensi yang sudah lewat 7 hari. */
  correction_reason?: string;
  items: Array<{ student_id: number; status: AttendanceStatus; note?: string | null }>;
}

export interface SubmitScheduleAttendancesResponse {
  schedule_id: number;
  source: string;
  recorded_count: number;
  items: StudentAttendanceResponse[];
}

export interface UpdateStudentAttendancePayload {
  status: AttendanceStatus;
  note?: string | null;
  updated_at: string;
}

export interface StudentAttendanceSummaryStats {
  total: number;
  hadir: number;
  izin: number;
  sakit: number;
  alpha: number;
  dispensasi: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface StudentAttendanceListFilter {
  page?: number;
  limit?: number;
  date?: string;
  date_from?: string;
  date_to?: string;
  preset?: 'this_week' | 'this_month' | '';
  class_id?: number;
  schedule_id?: number;
  student_id?: number;
  subject_id?: number;
  status?: AttendanceStatus | '';
  source?: string;
}

export interface StudentAttendanceListResponse {
  items: StudentAttendanceResponse[];
  summary: StudentAttendanceSummaryStats;
  date_from: string;
  date_to: string;
  meta: PaginationMeta;
}

export interface StudentAttendanceRecapItem {
  student_id: number;
  user_id: number;
  student_name: string;
  nisn: string;
  class_id: number;
  class_name: string;
  hadir_sessions: number;
  izin_sessions: number;
  sakit_sessions: number;
  alpha_sessions: number;
  dispensasi_sessions: number;
  total_sessions: number;
  attendance_rate_percent: number;
  alpha_days_in_range: number;
  total_alpha_days_academic_year: number;
  latest_warning_threshold?: number | null;
}

export interface StudentAttendanceRecapResponse {
  items: StudentAttendanceRecapItem[];
  summary: StudentAttendanceSummaryStats;
  date_from: string;
  date_to: string;
  meta: PaginationMeta;
}

export interface LeaveRequestResponse {
  id: number;
  student_id: number;
  student?: StudentSummary;
  class_id: number;
  class?: ScheduleClassSummary;
  type: LeaveRequestType;
  date: string;
  end_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  reason?: string;
  evidence_file_url?: string;
  status: LeaveRequestStatus;
  reviewed_by?: number | null;
  reviewed_at?: string | null;
  created_at: string;
}

export interface LeaveRequestListFilter {
  page?: number;
  limit?: number;
  date?: string;
  date_from?: string;
  date_to?: string;
  class_id?: number;
  student_id?: number;
  type?: LeaveRequestType | '';
  status?: LeaveRequestStatus | '';
}

export interface LeaveRequestListResponse {
  items: LeaveRequestResponse[];
  meta: PaginationMeta;
}

export interface ClassTodayLeaveSummaryResponse {
  date: string;
  total_items: number;
  total_draft: number;
  total_izin: number;
  total_sakit: number;
  items: LeaveRequestResponse[];
}

export interface PermissionLetterResponse {
  id: number;
  student_id: number;
  class_id: number;
  student?: StudentSummary;
  type: PermissionLetterType;
  letter_date: string;
  leave_time?: string | null;
  uploaded_by: number;
  uploader_name?: string;
  evidence_file_url: string;
  note?: string | null;
  created_at: string;
}

export interface PermissionLetterListFilter {
  page?: number;
  limit?: number;
  letter_date?: string;
  date_from?: string;
  date_to?: string;
  class_id?: number;
  student_id?: number;
  type?: PermissionLetterType | '';
}

export interface PermissionLetterListResponse {
  items: PermissionLetterResponse[];
  meta: PaginationMeta;
}

export interface AlphaWarningItem {
  id: number;
  student_id: number;
  student?: StudentSummary;
  academic_year_id: number;
  threshold: 3 | 5 | 9;
  triggered_at: string;
}

export interface AlphaWarningListResponse {
  items: AlphaWarningItem[];
  meta: PaginationMeta;
}
