import { ChevronDown, Info, User } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { DatePicker } from "@/components/ui/DatePicker";

import type { ActivityActor, ActivityLogFilter } from "../interface/activityLog";

interface ActivityLogFilterBarProps {
  filter: ActivityLogFilter;
  actors: ActivityActor[];
  types: string[];
  onChange: (next: ActivityLogFilter) => void;
  onReset: () => void;
  dateError: string | null;
}

export function ActivityLogFilterBar({
  filter,
  actors,
  types,
  onChange,
  onReset,
  dateError,
}: ActivityLogFilterBarProps) {
  const active =
    filter.actorId !== "all" ||
    filter.type !== "all" ||
    Boolean(filter.dateFrom || filter.dateTo);

  return (
    <div className="al-toolbar">
      <div className="al-filters">
        <label className="al-field al-field--user">
          <User className="al-field__icon" aria-hidden="true" />
          <select
            aria-label="Filter pengguna"
            value={filter.actorId}
            onChange={(event) =>
              onChange({ ...filter, actorId: event.target.value })
            }
          >
            <option value="all">Pengguna : Semua</option>
            {actors.map((actor) => (
              <option key={actor.id} value={actor.id}>
                Pengguna : {actor.name}
              </option>
            ))}
          </select>
          <ChevronDown className="al-field__chevron" aria-hidden="true" />
        </label>

        <label className="al-field al-field--type">
          <select
            aria-label="Filter tipe aktivitas"
            value={filter.type}
            onChange={(event) =>
              onChange({
                ...filter,
                type: event.target.value as ActivityLogFilter["type"],
              })
            }
          >
            <option value="all">Tipe : Semua</option>
            {types.map((type) => (
              <option key={type} value={type}>
                Tipe : {type}
              </option>
            ))}
          </select>
          <ChevronDown className="al-field__chevron" aria-hidden="true" />
        </label>

        <div className="al-field al-field--date">
          <DatePicker
            mode="range"
            clearable
            placeholder="Pilih rentang tanggal (opsional)"
            value={{ start: filter.dateFrom, end: filter.dateTo }}
            onChange={({ start, end }) =>
              onChange({ ...filter, dateFrom: start, dateTo: end })
            }
          />
        </div>

        {active && (
          <button type="button" className="al-detail-btn" onClick={onReset}>
            Reset filter
          </button>
        )}
      </div>

      <div className="al-hint">
        <Info aria-hidden="true" />
        <span>Menampilkan 30 hari terakhir</span>
      </div>

      {dateError && <Alert variant="danger">{dateError}</Alert>}
    </div>
  );
}
