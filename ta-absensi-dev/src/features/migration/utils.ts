import type { MigrationNotes, MigrationRecord, Preview } from "./services/migrationService";

export const TYPE_LABEL = {
  next_semester: "Transisi Semester",
  grade_promotion: "Kenaikan Kelas",
} as const;

export const longDate = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export const shortDateTime = (value: string) =>
  new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export function periodText(record: MigrationRecord) {
  const from = record.from_academic_year.name;
  return record.to_academic_year
    ? `${from} (Sem ${record.from_semester}) → ${record.to_academic_year.name} (Sem ${record.to_semester})`
    : `${from} (Sem ${record.from_semester} → Sem ${record.to_semester})`;
}

export function cooldownText({ days_since_last_migration: days, last_migration_at: at }: Preview) {
  return `Perhatian: Migrasi terakhir baru dijalankan ${days ? `${days} hari yang lalu` : "kurang dari sehari yang lalu"}${at ? ` pada ${longDate(at)}` : ""}.`;
}

// Server selalu mengisi `notes`, jadi yang dihitung hanya catatan yang perlu dibaca.
export const hasSpecialNotes = (notes: MigrationNotes = {}) =>
  !!(notes.skipped_existing_classes?.length || notes.manual_class_name_overrides?.length || notes.cooldown_override_used);

export function noteLines(notes: MigrationNotes = {}) {
  const lines: string[] = [];
  if (notes.skipped_existing_classes?.length)
    lines.push(`Dilewati karena sudah dibuat manual: ${notes.skipped_existing_classes.join(", ")}.`);
  if (notes.manual_class_name_overrides?.length)
    lines.push(`Nama diisi manual: ${notes.manual_class_name_overrides.map((row) => row.new_class_name).join(", ")}.`);
  lines.push(`Pengaman cooldown dilewati: ${notes.cooldown_override_used ? "ya" : "tidak"}.`);
  return lines;
}

/** "X TKJ 2 → XI TKJ 2 (35 siswa dipindahkan)" untuk kelas tujuan yang sudah ada. Jumlah siswa dari pratinjau. */
export function mergedClassLines(record: MigrationRecord, preview: Preview | null) {
  const manual = record.notes?.manual_class_name_overrides ?? [];
  return (record.notes?.skipped_existing_classes ?? []).map((target) => {
    const old = preview?.class_mappings.find((row) => {
      const name = manual.find((item) => item.old_class_name === row.old_class_name)?.new_class_name ?? row.new_class_name;
      return name.toLowerCase() === target.toLowerCase();
    });
    return old ? `${old.old_class_name} → ${target} (${old.student_count} siswa dipindahkan)` : target;
  });
}
