import { Search } from "lucide-react";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import type { ScheduleFilterOptions, ScheduleFilters } from "../../interface/schedule";

export interface ScheduleFilterBarProps {
  filters: ScheduleFilters;
  options: ScheduleFilterOptions;
  onChange: (patch: Partial<ScheduleFilters>) => void;
}

export function ScheduleFilterBar({
  filters,
  options,
  onChange,
}: ScheduleFilterBarProps) {
  return (
    <div
      className="rounded-[16px] bg-white d-flex flex-wrap align-items-center gap-2.5"
      style={{
        padding: "12px 16px",
        marginBottom: "12px",
        border: "1px solid rgba(202,197,204,0.7)",
      }}
    >
      <Input
        type="search"
        placeholder="Cari mata pelajaran atau guru..."
        aria-label="Cari mata pelajaran atau guru"
        icon={<Search size={14} aria-hidden="true" />}
        className="py-2"
        wrapperClassName="mb-0 flex-grow-1"
        style={{ fontSize: "13px", minHeight: "40px", minWidth: "240px" }}
        value={filters.search}
        onChange={(e) => onChange({ search: e.target.value })}
      />

      <DatePicker
        mode="range"
        value={{
          start: filters.startDate ?? "",
          end: filters.endDate ?? "",
        }}
        onChange={(range) =>
          onChange({ startDate: range.start, endDate: range.end })
        }
      />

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
