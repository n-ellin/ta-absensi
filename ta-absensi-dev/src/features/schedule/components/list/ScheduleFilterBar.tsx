import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { SearchField } from "@/components/ui/SearchField";
import type { ScheduleFilterOptions, ScheduleFilters } from "../../interface/schedule";

export interface ScheduleFilterBarProps {
  filters: ScheduleFilters;
  options: ScheduleFilterOptions;
  /** Sembunyikan filter Kelas dan Mapel bila peran tidak boleh membaca pilihannya. */
  showOptions: boolean;
  onChange: (patch: Partial<ScheduleFilters>) => void;
}

export function ScheduleFilterBar({
  filters,
  options,
  showOptions,
  onChange,
}: ScheduleFilterBarProps) {
  return (
    <div
      className="rounded-[16px] bg-white d-flex flex-wrap align-items-center gap-2.5"
      style={{
        padding: "12px 16px",
        border: "1px solid rgba(202,197,204,0.7)",
      }}
    >
      <SearchField
        className="flex-[1_1_300px] md:max-w-[420px]"
        placeholder="Cari mata pelajaran atau guru..."
        ariaLabel="Cari mata pelajaran atau guru"
        value={filters.search}
        onChange={(search) => onChange({ search })}
      />

      <DatePicker
        mode="range"
        className="w-auto"
        value={{
          start: filters.startDate ?? "",
          end: filters.endDate ?? "",
        }}
        onChange={(range) =>
          onChange({ startDate: range.start, endDate: range.end })
        }
      />

      {showOptions && (
        <>
          <Dropdown
            variant="filter"
            filterLabel="Kelas"
            value={filters.className}
            options={[
              { value: "", label: "Semua" },
              ...options.classes.map((value) => ({ value, label: value })),
            ]}
            onChange={(value) => onChange({ className: value })}
          />

          <Dropdown
            variant="filter"
            filterLabel="Mapel"
            value={filters.subject}
            options={[
              { value: "", label: "Semua" },
              ...options.subjects.map((value) => ({ value, label: value })),
            ]}
            onChange={(value) => onChange({ subject: value })}
          />
        </>
      )}

      <Dropdown
        variant="filter"
        filterLabel="Tipe"
        value={filters.type}
        options={[
          { value: "", label: "Semua" },
          { value: "pelajaran", label: "Pelajaran" },
          { value: "kegiatan", label: "Kegiatan" },
        ]}
        onChange={(value) => onChange({ type: value })}
      />
    </div>
  );
}
