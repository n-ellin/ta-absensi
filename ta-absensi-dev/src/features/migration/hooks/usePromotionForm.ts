import { useState } from "react";
import { PRD_REVISI } from "@/core/prdRevisi";
import type { Preview } from "../services/migrationService";
import { promotionSchema, type PromotionValues } from "../schemas/promotionSchema";

/** Isian konfirmasi untuk kedua jenis migrasi. Transisi semester hanya memakai `acked`. */
export function usePromotionForm(preview: Preview, initial: PromotionValues | null) {
  const manual = preview.class_mappings.filter((row) => row.status === "manual_required");
  const [values, setValues] = useState<PromotionValues>(() => ({
    year: initial?.year ?? "",
    names: Object.fromEntries(manual.map((row) => [row.old_class_id, initial?.names[row.old_class_id] ?? ""])),
    dates: initial?.dates ?? { start: "", semester2: "", end: "" },
    acked: false,
  }));
  const [touched, setTouched] = useState<string[]>([]);

  const result = promotionSchema({
    takenNames: preview.class_mappings.filter((row) => row.status !== "manual_required").map((row) => row.new_class_name),
    manualYear: preview.requires_manual_year_name,
    cooldown: preview.cooldown_warning,
    needDates: PRD_REVISI && preview.migration_type === "grade_promotion",
  }).safeParse(values);

  const touch = (path: string) => setTouched((paths) => (paths.includes(path) ? paths : [...paths, path]));
  const errorOf = (path: string) =>
    touched.includes(path) ? result.error?.issues.find((issue) => issue.path.join(".") === path)?.message : undefined;

  return {
    values,
    parsed: result.data,
    touch,
    errorOf,
    setYear: (year: string) => setValues((v) => ({ ...v, year })),
    setName: (id: number, name: string) => setValues((v) => ({ ...v, names: { ...v.names, [id]: name } })),
    setDate: (key: keyof PromotionValues["dates"], value: string) => {
      touch(`dates.${key}`);
      setValues((v) => ({ ...v, dates: { ...v.dates, [key]: value } }));
    },
    setAcked: (acked: boolean) => {
      touch("acked");
      setValues((v) => ({ ...v, acked }));
    },
  };
}
