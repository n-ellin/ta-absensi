import { isAxiosError } from "axios";
import api from "@/core/api/api";
import { useAuthStore } from "@/core/store/authStore";
import { masterDataService } from "@/features/master-data/services/masterDataService";
import { demoMigrationService } from "@/core/dummyData";

type ApiEnvelope<T> = {
  success: boolean;
  code: string;
  message: string;
  data: T;
};

export type Semester = 1 | 2;
interface Year { name: string; semester: Semester }
export interface ClassMapping {
  old_class_id: number;
  old_class_name: string;
  grade_level: number;
  new_class_name: string;
  status: "auto" | "existing_target" | "manual_required";
  student_count: number;
}
export interface Preview {
  migration_type: MigrationRecord["type"];
  from_academic_year: Year & { id: number };
  target_academic_year_name?: string;
  requires_manual_year_name: boolean;
  cooldown_warning: boolean;
  last_migration_at?: string;
  days_since_last_migration?: number;
  impact: {
    promoted_students_count: number;
    graduated_students_count: number;
    unaffected_classless_count: number;
    created_classes_count: number;
    deactivated_old_classes_count: number;
  };
  class_mappings: ClassMapping[];
}
export interface MigrationNotes {
  skipped_existing_classes?: string[];
  manual_class_name_overrides?: { old_class_name: string; new_class_name: string }[];
  deactivated_old_classes_count?: number;
  revoked_wali_kelas_roles_count?: number;
  reset_siswa_inti_count?: number;
  cooldown_override_used?: boolean;
}
export interface MigrationRecord {
  id: number;
  type: "next_semester" | "grade_promotion";
  from_academic_year: Year;
  to_academic_year?: Year;
  from_semester: number;
  to_semester: number;
  promoted_students_count: number;
  graduated_students_count: number;
  created_classes_count: number;
  executed_by: { name: string };
  executed_at: string;
  notes?: MigrationNotes;
}
export interface MigrationHistory {
  items: MigrationRecord[];
  meta: { total: number; total_pages: number };
}
export interface RunPayload {
  migration_type: Preview["migration_type"];
  from_academic_year_id: number;
  new_academic_year_name?: string;
  new_start_date?: string;
  new_semester_2_start_date?: string;
  new_end_date?: string;
  class_name_overrides?: { old_class_id: number; new_class_name: string }[];
  confirm_cooldown_override: boolean;
}

const liveMigrationService = {
  async preview() {
    const res = await api.get<ApiEnvelope<Preview>>("/academic-year-migration/preview");
    return res.data.data;
  },

  async run(payload: RunPayload) {
    const res = await api.post<ApiEnvelope<MigrationRecord>>("/academic-year-migration/run", payload);
    return res.data.data;
  },

  async history(params: { page: number; limit: number }) {
    const res = await api.get<ApiEnvelope<MigrationHistory>>("/academic-year-migration/history", { params });
    return res.data.data;
  },

  async historyDetail(id: number) {
    const res = await api.get<ApiEnvelope<MigrationRecord>>(`/academic-year-migration/history/${id}`);
    return res.data.data;
  },

  async activeYearDates() {
    const active = (await masterDataService.listAcademicYears()).find((year) => year.aktif);
    return active && { start: active.mulai, semester2: active.mulaiSemester2, end: active.selesai };
  },
};

export type MigrationService = typeof liveMigrationService;

export function migrationService(): MigrationService {
  const token = useAuthStore.getState().token;
  return demoMigrationService && (!token || token.startsWith("dummy-token-")) ? demoMigrationService : liveMigrationService;
}

/** Tanpa jawaban server, hasilnya tidak diketahui: migrasi mungkin sudah tersimpan. */
export function runFailure(error: unknown): { kind: "busy" | "rejected" | "unknown"; reason?: string } {
  const response = isAxiosError<ApiEnvelope<unknown>>(error) ? error.response : undefined;
  if (!response) return { kind: "unknown" };
  if (response.data?.code === "MIGRATION_IN_PROGRESS") return { kind: "busy" };
  return { kind: "rejected", reason: response.status < 500 ? response.data?.message : undefined };
}
