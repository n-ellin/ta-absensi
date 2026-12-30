import type {
  AlphaWarningListResponse,
  ClassTodayLeaveSummaryResponse,
  LeaveRequestListResponse,
  LeaveRequestResponse,
  PermissionLetterListResponse,
  ScheduleAttendanceFormResponse,
  StudentAttendanceListResponse,
  StudentAttendanceRecapResponse,
  StudentAttendanceResponse,
  SubmitScheduleAttendancesResponse,
} from '@/features/student-attendance/interface';
import { todayIso } from '@/features/student-attendance/utils';

const today = todayIso();

const schedule = {
  id: 101,
  date: today,
  start_time: '07:30:00',
  end_time: '09:00:00',
  class_id: 10,
  class: { id: 10, name: 'X RPL 1', grade_level: 10, is_active: true },
  subject_id: 5,
  subject: { id: 5, code: 'MAT', name: 'Matematika', is_active: true },
  teacher_id: 20,
  teacher: { id: 20, user_id: 200, name: 'Budi Santoso, S.Pd', email: 'budi@sekolah.id', nip: '198001012005011001', is_active: true },
  type: 'pelajaran' as const,
  updated_at: new Date().toISOString(),
};

const students = [
  { student_id: 1, user_id: 301, name: 'Ahmad Fauzi', nisn: '00610001' },
  { student_id: 2, user_id: 302, name: 'Siti Nurhaliza', nisn: '00610002' },
  { student_id: 3, user_id: 303, name: 'Rizky Pratama', nisn: '00610003' },
  { student_id: 4, user_id: 304, name: 'Dewi Lestari', nisn: '00610004' },
  { student_id: 5, user_id: 305, name: 'Andi Wijaya', nisn: '00610005' },
];

export const mockAttendanceForm: ScheduleAttendanceFormResponse = {
  schedule,
  teacher_attendance: { id: 55, schedule_id: 101, status: 'hadir', confirmation_method: 'qr', confirmed_at: new Date().toISOString() },
  form_mode: 'guru',
  is_already_recorded: false,
  can_submit: true,
  students: [
    { ...students[0], attendance_id: null, status: null, source: null, note: null, is_locked_by_leave_request: false, leave_request_id: null, leave_request_status: null, updated_at: null },
    { ...students[1], attendance_id: null, status: 'izin', source: 'auto_from_leave_request', note: null, is_locked_by_leave_request: true, leave_request_id: 501, leave_request_status: 'disetujui', updated_at: null },
    { ...students[2], attendance_id: null, status: null, source: null, note: null, is_locked_by_leave_request: false, leave_request_id: null, leave_request_status: null, updated_at: null },
    { ...students[3], attendance_id: null, status: null, source: null, note: null, is_locked_by_leave_request: false, leave_request_id: null, leave_request_status: null, updated_at: null },
    { ...students[4], attendance_id: null, status: 'alpha', source: 'auto_from_leave_request', note: null, is_locked_by_leave_request: true, leave_request_id: 502, leave_request_status: 'ditolak', updated_at: null },
  ],
};

const makeAttendance = (id: number, sIdx: number, status: StudentAttendanceResponse['status'], source: string): StudentAttendanceResponse => ({
  id,
  schedule_id: 101,
  schedule,
  student_id: students[sIdx].student_id,
  student: { id: students[sIdx].student_id, user_id: students[sIdx].user_id, name: students[sIdx].name, nisn: students[sIdx].nisn, class_id: 10, is_active: true },
  class_id: 10,
  class: schedule.class,
  academic_year_id: 1,
  status,
  source,
  created_by: 200,
  updated_by: 200,
  note: null,
  updated_at: new Date().toISOString(),
});


export const mockAttendanceList: StudentAttendanceListResponse = {
  items: [
    makeAttendance(1001, 0, 'hadir', 'ceklis_guru'),
    makeAttendance(1002, 1, 'izin', 'auto_from_leave_request'),
    makeAttendance(1003, 2, 'hadir', 'ceklis_guru'),
    makeAttendance(1004, 3, 'sakit', 'manual_edit'),
    makeAttendance(1005, 4, 'alpha', 'ceklis_guru'),
  ],
  summary: { total: 5, hadir: 2, izin: 1, sakit: 1, alpha: 1, dispensasi: 0 },
  date_from: today,
  date_to: today,
  meta: { page: 1, limit: 20, total: 5, total_pages: 1 },
};

export const mockRecap: StudentAttendanceRecapResponse = {
  items: [
    { student_id: 1, user_id: 301, student_name: 'Ahmad Fauzi', nisn: '00610001', class_id: 10, class_name: 'X RPL 1', hadir_sessions: 18, izin_sessions: 1, sakit_sessions: 0, alpha_sessions: 1, dispensasi_sessions: 0, total_sessions: 20, attendance_rate_percent: 90, alpha_days_in_range: 1, total_alpha_days_academic_year: 2, latest_warning_threshold: null },
    { student_id: 2, user_id: 302, student_name: 'Siti Nurhaliza', nisn: '00610002', class_id: 10, class_name: 'X RPL 1', hadir_sessions: 19, izin_sessions: 1, sakit_sessions: 0, alpha_sessions: 0, dispensasi_sessions: 0, total_sessions: 20, attendance_rate_percent: 95, alpha_days_in_range: 0, total_alpha_days_academic_year: 0, latest_warning_threshold: null },
    { student_id: 3, user_id: 303, student_name: 'Rizky Pratama', nisn: '00610003', class_id: 10, class_name: 'X RPL 1', hadir_sessions: 15, izin_sessions: 1, sakit_sessions: 1, alpha_sessions: 3, dispensasi_sessions: 0, total_sessions: 20, attendance_rate_percent: 75, alpha_days_in_range: 2, total_alpha_days_academic_year: 3, latest_warning_threshold: 3 },
    { student_id: 4, user_id: 304, student_name: 'Dewi Lestari', nisn: '00610004', class_id: 10, class_name: 'X RPL 1', hadir_sessions: 17, izin_sessions: 0, sakit_sessions: 2, alpha_sessions: 1, dispensasi_sessions: 0, total_sessions: 20, attendance_rate_percent: 85, alpha_days_in_range: 1, total_alpha_days_academic_year: 1, latest_warning_threshold: null },
    { student_id: 5, user_id: 305, student_name: 'Andi Wijaya', nisn: '00610005', class_id: 10, class_name: 'X RPL 1', hadir_sessions: 14, izin_sessions: 0, sakit_sessions: 1, alpha_sessions: 5, dispensasi_sessions: 0, total_sessions: 20, attendance_rate_percent: 70, alpha_days_in_range: 3, total_alpha_days_academic_year: 5, latest_warning_threshold: 5 },
  ],
  summary: { total: 100, hadir: 83, izin: 3, sakit: 4, alpha: 10, dispensasi: 0 },
  date_from: today.slice(0, 8) + '01',
  date_to: today,
  meta: { page: 1, limit: 20, total: 5, total_pages: 1 },
};

const leaveItems: LeaveRequestResponse[] = [
  { id: 501, student_id: 2, student: { id: 2, user_id: 302, name: 'Siti Nurhaliza', nisn: '00610002', class_id: 10, is_active: true }, class_id: 10, class: schedule.class, type: 'izin', date: today, reason: 'Acara keluarga', evidence_file_url: '', status: 'draft', reviewed_by: null, reviewed_at: null, created_at: new Date().toISOString() },
  { id: 502, student_id: 5, student: { id: 5, user_id: 305, name: 'Andi Wijaya', nisn: '00610005', class_id: 10, is_active: true }, class_id: 10, class: schedule.class, type: 'sakit', date: today, reason: 'Demam', evidence_file_url: '', status: 'disetujui', reviewed_by: 20, reviewed_at: new Date().toISOString(), created_at: new Date().toISOString() },
];

export const mockLeaveList: LeaveRequestListResponse = {
  items: leaveItems,
  meta: { page: 1, limit: 20, total: leaveItems.length, total_pages: 1 },
};

export const mockClassTodayLeaveSummary: ClassTodayLeaveSummaryResponse = {
  date: today,
  total_items: leaveItems.length,
  total_draft: 1,
  total_izin: 1,
  total_sakit: 1,
  items: leaveItems,
};

export const mockPermissionLetters: PermissionLetterListResponse = {
  items: [
    { id: 701, student_id: 3, class_id: 10, student: { id: 3, user_id: 303, name: 'Rizky Pratama', nisn: '00610003', class_id: 10, is_active: true }, type: 'pulang_tatib', letter_date: today, uploaded_by: 400, uploader_name: 'Siswa Inti Kelas', evidence_file_url: '#', note: 'Pulang lebih awal karena sakit', created_at: new Date().toISOString() },
    { id: 702, student_id: 1, class_id: 10, student: { id: 1, user_id: 301, name: 'Ahmad Fauzi', nisn: '00610001', class_id: 10, is_active: true }, type: 'dispensasi', letter_date: today, uploaded_by: 400, uploader_name: 'Siswa Inti Kelas', evidence_file_url: '#', note: 'Lomba OSN', created_at: new Date().toISOString() },
  ],
  meta: { page: 1, limit: 20, total: 2, total_pages: 1 },
};

export const mockSubmitResponse: SubmitScheduleAttendancesResponse = {
  schedule_id: 101,
  source: 'ceklis_guru',
  recorded_count: 5,
  items: mockAttendanceList.items,
};

export const mockAlphaWarnings: AlphaWarningListResponse = {
  items: [
    { id: 1, student_id: 3, student: { id: 3, user_id: 303, name: 'Rizky Pratama', nisn: '00610003', class_id: 10, is_active: true }, academic_year_id: 1, threshold: 3, triggered_at: new Date().toISOString() },
    { id: 2, student_id: 5, student: { id: 5, user_id: 305, name: 'Andi Wijaya', nisn: '00610005', class_id: 10, is_active: true }, academic_year_id: 1, threshold: 5, triggered_at: new Date().toISOString() },
  ],
  meta: { page: 1, limit: 20, total: 2, total_pages: 1 },
};

export function ok<T>(data: T, message = 'OK (dummy)') {
  return { success: true, code: 'SUCCESS', message, data };
}


