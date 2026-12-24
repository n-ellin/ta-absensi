import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown, type DropdownOption } from "@/components/ui/Dropdown";
import type { ActivityLogFilter } from "../interface/activityLog";

interface ActivityLogFilterBarProps {
  filter: ActivityLogFilter;
  actors: DropdownOption[];
  types: string[];
  active: boolean;
  onChange: (next: ActivityLogFilter) => void;
  onReset: () => void;
}

export function ActivityLogFilterBar({ filter, actors, types, active, onChange, onReset }: ActivityLogFilterBarProps) {
  return (
    <div className="al-toolbar">
      <Dropdown
        variant="filter"
        filterLabel="Pengguna"
        searchable
        value={filter.actorId}
        onChange={(actorId) => onChange({ ...filter, actorId })}
        options={[{ value: "all", label: "Semua" }, ...actors]}
      />
      <Dropdown
        variant="filter"
        filterLabel="Tipe"
        searchable={false}
        value={filter.type}
        onChange={(type) => onChange({ ...filter, type })}
        options={[{ value: "all", label: "Semua" }, ...types.map((type) => ({ value: type, label: type }))]}
      />
      <DatePicker
        mode="range"
        className="al-date"
        placeholder="Pilih rentang tanggal (opsional)"
        value={{ start: filter.dateFrom, end: filter.dateTo }}
        onChange={({ start, end }) => onChange({ ...filter, dateFrom: start, dateTo: end })}
      />
      {active && (
        <Button variant="custom" type="button" className="al-btn" onClick={onReset}>
          <RotateCcw size={15} aria-hidden="true" /> Reset Filter
        </Button>
      )}
    </div>
  );
}
