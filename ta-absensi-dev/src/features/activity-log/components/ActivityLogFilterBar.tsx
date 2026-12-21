import { Dropdown } from "@/components/ui/Dropdown";
import { DatePicker } from "@/components/ui/DatePicker";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ACTIVITY_TYPES } from "../data/mockActivityLogs";
import type { ActivityActor, ActivityLogFilter } from "../interface/activityLog";

interface ActivityLogFilterBarProps {
  filter: ActivityLogFilter;
  actors: ActivityActor[];
  onChange: (next: ActivityLogFilter) => void;
  onReset: () => void;
  dateError: string | null;
}

export function ActivityLogFilterBar({ filter, actors, onChange, onReset, dateError }: ActivityLogFilterBarProps) {
  const active = filter.actorId !== "all" || filter.type !== "all" || filter.dateFrom || filter.dateTo;

  return (
    <div className="d-flex flex-column gap-2">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <Dropdown
            variant="filter"
            filterLabel="Pengguna"
            value={filter.actorId}
            searchable
            emptyText="Pengguna tidak ditemukan"
            options={[
              { value: "all", label: "Semua pengguna" },
              ...actors.map((actor) => ({ value: actor.id, label: actor.name, description: actor.roleSnapshot })),
            ]}
            onChange={(actorId) => onChange({ ...filter, actorId })}
          />
          <Dropdown
            variant="filter"
            filterLabel="Jenis aktivitas"
            value={filter.type}
            options={[
              { value: "all", label: "Semua aktivitas" },
              ...ACTIVITY_TYPES.map((type) => ({ value: type, label: type })),
            ]}
            onChange={(type) => onChange({ ...filter, type: type as ActivityLogFilter["type"] })}
          />
          <DatePicker
            clearable
            placeholder="Dari tanggal"
            value={filter.dateFrom}
            onChange={(dateFrom) => onChange({ ...filter, dateFrom })}
          />
          <DatePicker
            clearable
            placeholder="Sampai tanggal"
            value={filter.dateTo}
            onChange={(dateTo) => onChange({ ...filter, dateTo })}
          />
          {active && <Button variant="custom" className="btn btn-sm btn-outline-secondary" onClick={onReset}>Reset filter</Button>}
        </div>
        <span className="small text-secondary">Menampilkan 30 hari terakhir</span>
      </div>
      {dateError && <Alert variant="danger">{dateError}</Alert>}
    </div>
  );
}
