// Satu-satunya pintu ke data contoh. Kalau mode demo tidak dibutuhkan lagi, hapus saja folder ./dummy:
// aplikasi tetap berjalan dengan backend. Jangan mengimpor ./dummy langsung dari berkas lain.
import type { Account } from "@/features/accounts/types";
import type { ActivityLogItem } from "@/features/activity-log/interface/activityLog";
import type { AuthData } from "@/features/auth/interface/auth";
import type { DashboardSource } from "@/features/dashboard/types";
import type { AkunGuru, Guru, Kelas, Mapel, Siswa, TahunAjaran } from "@/features/master-data/data/store";
import type { MigrationService } from "@/features/migration/services/migrationService";
import type { NotificationItem } from "@/features/notifications/types/notification";
import type { Entry } from "@/features/reporting/journalData";
import type { ReportRows, ReportTableKind, Summary } from "@/features/reporting/reportData";
import type { ValidationResult } from "@/features/schedule-import/types";
import type {
  Holiday, PatternSlot, ScheduleItem, SchoolActivityItem, SelectOptionItem, TeachingCell, TeachingSlot,
} from "@/features/schedule/interface/schedule";
import type {
  AlphaWarningListResponse, ClassTodayLeaveSummaryResponse, LeaveRequestListResponse, PermissionLetterListResponse,
  ScheduleAttendanceFormResponse, StudentAttendanceListResponse, StudentAttendanceRecapResponse,
  SubmitScheduleAttendancesResponse,
} from "@/features/student-attendance/interface";
import type { AttRow, HistoryRow } from "@/features/teacher-attendance/types";
import type { Role } from "./session";

// Tipe ditulis di sini, bukan diambil dari ./dummy, supaya pemeriksaan tipe tetap bersih setelah foldernya dihapus.
export interface Dummy {
  matchDummyAccount: (identifier: string, password: string) => AuthData | null;
  accounts: Account[];
  masterMapel: Mapel[];
  masterKelas: Kelas[];
  masterSiswa: Siswa[];
  masterGuru: Guru[];
  masterTahun: TahunAjaran[];
  AKUN_GURU: AkunGuru[];
  KELAS_SAYA_ID: string;
  KELAS_DIAJAR_SAYA: string[];
  GURU_MAPEL_SAYA: string[];
  buildDummySchedules: () => ScheduleItem[];
  buildDummyPatternSlots: () => PatternSlot[];
  buildDummyHolidays: () => Holiday[];
  buildDummyActivities: () => SchoolActivityItem[];
  buildDummyValidationResult: () => ValidationResult;
  DUMMY_CLASSES: SelectOptionItem[];
  DUMMY_SUBJECTS: SelectOptionItem[];
  DUMMY_TEACHERS: SelectOptionItem[];
  DUMMY_TEACHING_CELLS: TeachingCell[][];
  DUMMY_TEACHING_SLOTS: TeachingSlot[];
  dummyEmailOf: (teacher: string) => string;
  MOCK_ACTIVITY_LOGS: ActivityLogItem[];
  ATT_ROWS: AttRow[];
  HISTORY_ROWS: HistoryRow[];
  SUBSTITUTE_TEACHERS: string[];
  BACKUP_CODE: string;
  CURRENT_SLOT: { subject: string; cls: string; time: string; period: string; teacher: string };
  sampleNotifications: (roles: Role[]) => NotificationItem[];
  sampleJournals: () => Entry[];
  sampleRows: (kind: ReportTableKind) => ReportRows;
  SAMPLE_SUMMARY: Summary;
  REPORT_LISTS: Record<"teachers" | "classes" | "students" | "subjects", string[]>;
  demoDashboard: (mode: string, card: string) => DashboardSource;
  demoMigrationService: MigrationService;
  mockAlphaWarnings: AlphaWarningListResponse;
  mockAttendanceForm: ScheduleAttendanceFormResponse;
  mockAttendanceList: StudentAttendanceListResponse;
  mockClassTodayLeaveSummary: ClassTodayLeaveSummaryResponse;
  mockLeaveList: LeaveRequestListResponse;
  mockPermissionLetters: PermissionLetterListResponse;
  mockRecap: StudentAttendanceRecapResponse;
  mockSubmitResponse: SubmitScheduleAttendancesResponse;
  ok: <T>(data: T, message?: string) => { success: boolean; code: string; message: string; data: T };
}

const [dummy = {} as Dummy] = Object.values(import.meta.glob<Dummy>("./dummy/index.ts", { eager: true }));

export { USE_DUMMY, USE_DUMMY_ATTENDANCE } from "./dummyFlags";

// Nilai kosong untuk yang dibaca walaupun mode demo mati.
export const {
  matchDummyAccount = () => null,
  accounts = [],
  masterMapel = [],
  masterKelas = [],
  masterSiswa = [],
  masterGuru = [],
  masterTahun = [],
  AKUN_GURU = [],
  KELAS_SAYA_ID = "",
  KELAS_DIAJAR_SAYA = [],
  GURU_MAPEL_SAYA = [],
  buildDummySchedules = () => [],
  buildDummyPatternSlots = () => [],
  buildDummyHolidays = () => [],
  buildDummyActivities = () => [],
  MOCK_ACTIVITY_LOGS = [],
  ATT_ROWS = [],
  HISTORY_ROWS = [],
  SUBSTITUTE_TEACHERS = [],
  sampleNotifications = () => [],
  sampleJournals = () => [],
} = dummy;

// Hanya dipakai saat mode demo menyala.
export const {
  demoDashboard, demoMigrationService,
  DUMMY_CLASSES, DUMMY_SUBJECTS, DUMMY_TEACHERS, dummyEmailOf, DUMMY_TEACHING_CELLS, DUMMY_TEACHING_SLOTS,
  buildDummyValidationResult,
  BACKUP_CODE, CURRENT_SLOT,
  REPORT_LISTS, SAMPLE_SUMMARY, sampleRows,
  mockAlphaWarnings, mockAttendanceForm, mockAttendanceList, mockClassTodayLeaveSummary,
  mockLeaveList, mockPermissionLetters, mockRecap, mockSubmitResponse, ok,
} = dummy;
