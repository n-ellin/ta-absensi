import { Dropdown } from "@/components/ui/Dropdown";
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
      <Dropdown
        variant="filter"
        filterLabel="Tahun"
        value={filters.year}
        options={options.years.map((year) => ({ value: year, label: year }))}
        onChange={(value) => onChange({ year: value })}
      />

      <Dropdown
        variant="filter"
        filterLabel="Bulan"
        value={filters.month}
        options={[
          { value: "", label: "Semua" },
          ...options.months,
        ]}
        onChange={(value) => onChange({ month: value })}
      />

      <Dropdown
        variant="filter"
        filterLabel="Sumber"
        value={filters.source}
        options={[
          { value: "", label: "Semua" },
          { value: "nasional", label: "Nasional" },
          { value: "sekolah", label: "Sekolah" },
        ]}
        onChange={(value) => onChange({ source: value })}
      />

      <Dropdown
        variant="filter"
        filterLabel="Status"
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
