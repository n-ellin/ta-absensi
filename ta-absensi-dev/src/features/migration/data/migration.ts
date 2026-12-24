import type { MigrationRecord, MigrationService, Preview } from "../services/migrationService";

export const SEMESTER_TEXT =
  "Tahun ajaran akan berpindah dari Semester 1 ke Semester 2. Tidak ada siswa, kelas, maupun penugasan role yang berubah.";

export const PROMOTION_POINTS = [
  "Siswa kelas X dan XI naik ke tingkat berikutnya; siswa kelas XII dinonaktifkan sebagai lulusan.",
  "Seluruh kelas tahun ajaran lama dinonaktifkan dengan data historis tetap utuh.",
  "Role Wali Kelas dan Siswa Inti lama dicabut; penugasan ulang dilakukan di tahun ajaran baru.",
];

export const EFFECTS = [
  "Seluruh kelas tahun ajaran lama dinonaktifkan, data historis tetap utuh.",
  "Role Wali Kelas lama dicabut dan Siswa Inti direset.",
  "Data kelas siswa lulus tetap disimpan.",
];

// Data contoh untuk akun demo, bentuknya sama dengan respons server.
const IMPACT = {
  promoted_students_count: 812,
  graduated_students_count: 398,
  unaffected_classless_count: 4,
  created_classes_count: 24,
  deactivated_old_classes_count: 36,
};

const HISTORY: MigrationRecord[] = [
  {
    id: 1,
    type: "next_semester",
    from_academic_year: { name: "2025/2026", semester: 2 },
    from_semester: 1,
    to_semester: 2,
    promoted_students_count: 0,
    graduated_students_count: 0,
    created_classes_count: 0,
    executed_by: { name: "Hendra Wijaya" },
    executed_at: "2026-01-05T09:02:00+07:00",
    notes: { cooldown_override_used: false },
  },
];

const demo: { year: string; semester: 1 | 2 } = { year: "2026/2027", semester: 1 };

const nextYear = (name: string) => name.split("/").map((part) => Number(part) + 1).join("/");

export const demoMigrationService: MigrationService = {
  async preview(): Promise<Preview> {
    const last = HISTORY[0];
    const days = Math.floor((Date.now() - Date.parse(last.executed_at)) / 86_400_000);
    return {
      from_academic_year: { name: demo.year, semester: demo.semester },
      target_academic_year_name: nextYear(demo.year),
      requires_manual_year_name: false,
      cooldown_warning: days < 30,
      last_migration_at: last.executed_at,
      days_since_last_migration: days,
      impact: IMPACT,
      class_mappings: demo.semester === 1 ? [] : [
        { old_class_id: 1, old_class_name: "X RPL 1", grade_level: 10, new_class_name: "XI RPL 1", status: "auto", student_count: 36 },
        { old_class_id: 2, old_class_name: "XI RPL 1", grade_level: 11, new_class_name: "XII RPL 1", status: "auto", student_count: 34 },
        { old_class_id: 3, old_class_name: "X TKJ 2", grade_level: 10, new_class_name: "XI TKJ 2", status: "existing_target", student_count: 35 },
        { old_class_id: 4, old_class_name: "X Industri A", grade_level: 10, new_class_name: "", status: "manual_required", student_count: 32 },
      ],
    };
  },

  async run(payload) {
    await new Promise((resolve) => setTimeout(resolve, 1800));
    const promotion = demo.semester === 2;
    const from = { name: demo.year, semester: demo.semester };
    demo.semester = promotion ? 1 : 2;
    if (promotion) demo.year = nextYear(demo.year);
    const record: MigrationRecord = {
      id: HISTORY.length + 1,
      type: promotion ? "grade_promotion" : "next_semester",
      from_academic_year: from,
      to_academic_year: promotion ? { name: demo.year, semester: 1 } : undefined,
      from_semester: from.semester,
      to_semester: demo.semester,
      promoted_students_count: promotion ? IMPACT.promoted_students_count : 0,
      graduated_students_count: promotion ? IMPACT.graduated_students_count : 0,
      created_classes_count: promotion ? IMPACT.created_classes_count : 0,
      executed_by: { name: "Hendra Wijaya" },
      executed_at: new Date().toISOString(),
      notes: {
        cooldown_override_used: payload.confirm_cooldown_override,
        ...(promotion && {
          skipped_existing_classes: ["XI TKJ 2"],
          deactivated_old_classes_count: 36,
          revoked_wali_kelas_roles_count: 36,
          reset_siswa_inti_count: 108,
        }),
      },
    };
    HISTORY.unshift(record);
    return record;
  },

  async history() {
    return { items: HISTORY, meta: { total: HISTORY.length, total_pages: 1 } };
  },

  async historyDetail(id) {
    return HISTORY.find((record) => record.id === id)!;
  },

  async activeYearDates() {
    return { start: "2026-07-13", end: "2027-06-30" };
  },
};
