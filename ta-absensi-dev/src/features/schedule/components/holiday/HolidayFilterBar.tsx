import { DropdownMenu } from "@/components/ui/DropdownMenu";
import type { HolidayFilterOptions, HolidayFilters } from "../../interface/schedule";

export interface HolidayFilterBarProps {
  filters: HolidayFilters;
  options: HolidayFilterOptions;
  onChange: (patch: Partial<HolidayFilters>) => void;
}

export function HolidayFilterBar({
  filters,
  options,
  onChange,
}: HolidayFilterBarProps) {
  return (
    <div className="rounded-[16px] border border-[#D1C7D1] bg-white p-3 d-flex flex-wrap align-items-center gap-2">
      <DropdownMenu
        label="Tahun"
        value={filters.year}
        options={options.years.map((year) => ({ value: year, label: year }))}
        onChange={(value) => onChange({ year: value })}
      />

      <DropdownMenu
        label="Bulan"
        value={filters.month}
        options={[
          { value: "", label: "Semua" },
          ...options.months,
        ]}
        onChange={(value) => onChange({ month: value })}
      />

      <DropdownMenu
        label="Sumber"
        value={filters.source}
        options={[
          { value: "", label: "Semua" },
          { value: "nasional", label: "Nasional" },
          { value: "sekolah", label: "Sekolah" },
        ]}
        onChange={(value) => onChange({ source: value })}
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
