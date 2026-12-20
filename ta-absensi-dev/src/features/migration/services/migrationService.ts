import api from "@/core/api/api";

type ApiEnvelope<T> = {
  success: boolean;
  code: string;
  message: string;
  data: T;
};

interface Year { name: string; semester: 1 | 2 }
export interface Preview {
  from_academic_year: Year;
  target_academic_year_name?: string;
  requires_manual_year_name: boolean;
  cooldown_warning: boolean;
  last_migration_at?: string;
  impact: Record<string, number>;
  class_mappings: {old_class_id: number; old_class_name: string; grade_level: number; new_class_name: string; status: string; student_count: number}[];
}
export interface MigrationRecord {
  id: number;
  type: string;
  from_academic_year: Year;
  to_academic_year?: Year;
  from_semester: number;
  to_semester: number;
  promoted_students_count: number;
  graduated_students_count: number;
  created_classes_count: number;
  executed_by: { name: string };
  executed_at: string;
  notes?: Record<string, unknown>;
}
export const migrationService = {
  async preview() {
    const res = await api.get<ApiEnvelope<Preview>>(
      "/academic-year-migration/preview",
    );
    return res.data.data;
  },

  async run(payload: {
    new_academic_year_name?: string;
    class_name_overrides?: Array<{ old_class_id: number; new_class_name: string }>;
    confirm_cooldown_override?: boolean;
  }) {
    const res = await api.post<ApiEnvelope<MigrationRecord>>(
      "/academic-year-migration/run",
      payload,
    );
    return res.data.data;
  },

  async history(params?: { page?: number; limit?: number }) {
    const res = await api.get<ApiEnvelope<{ items: MigrationRecord[]; meta: {total_pages: number} }>>(
      "/academic-year-migration/history",
      { params: { page: params?.page ?? 1, limit: params?.limit ?? 20 } },
    );
    return res.data.data;
  },

  async historyDetail(id: string | number) {
    const res = await api.get<ApiEnvelope<MigrationRecord>>(
      `/academic-year-migration/history/${id}`,
    );
    return res.data.data;
  },
};
