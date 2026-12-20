import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { PATTERN_DAYS, type PatternFilterOptions, type PatternFilters } from "../../interface/schedule";

export interface PatternFilterBarProps {
  filters: PatternFilters;
  options: PatternFilterOptions;
  onChange: (patch: Partial<PatternFilters>) => void;
}

export function PatternFilterBar({
  filters,
  options,
  onChange,
}: PatternFilterBarProps) {
  return (
    <div className="rounded-[16px] border border-[#D1C7D1] bg-white p-3 d-flex flex-wrap align-items-center gap-2">
      <DropdownMenu
        label="Hari"
        value={filters.day}
        options={[
          { value: "", label: "Semua" },
          ...PATTERN_DAYS.map((day) => ({ value: day, label: day })),
        ]}
        onChange={(value) => onChange({ day: value })}
      />

      <DropdownMenu
        label="Kelas"
        value={filters.className}
        options={[
          { value: "", label: "Semua" },
          ...options.classes.map((value) => ({ value, label: value })),
        ]}
        onChange={(value) => onChange({ className: value })}
      />

      <DropdownMenu
        label="Mata pelajaran"
        value={filters.subject}
        options={[
          { value: "", label: "Semua" },
          ...options.subjects.map((value) => ({ value, label: value })),
        ]}
        onChange={(value) => onChange({ subject: value })}
      />

      <DropdownMenu
        label="Guru"
        value={filters.teacher}
        options={[
          { value: "", label: "Semua" },
          ...options.teachers.map((value) => ({ value, label: value })),
        ]}
        onChange={(value) => onChange({ teacher: value })}
      />

      <DropdownMenu
        label="Status"
        value={filters.status}
        options={[
          { value: "", label: "Semua" },
          { value: "aktif", label: "Aktif" },
          { value: "nonaktif", label: "Nonaktif" },
        ]}
        onChange={(value) => onChange({ status: value })}
      />
    </div>
  );
}
