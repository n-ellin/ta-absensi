import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronDown, Search, X } from "lucide-react";
import { ACTIVITY_TYPES } from "../data/mockActivityLogs";
import type {
  ActivityActor,
  ActivityLogFilter,
  ActivityType,
} from "../interface/activityLog";

interface ActivityLogFilterBarProps {
  filter: ActivityLogFilter;
  actors: ActivityActor[];
  onChange: (next: ActivityLogFilter) => void;
  onReset: () => void;
  dateError: string | null;
}

export function ActivityLogFilterBar({
  filter,
  actors,
  onChange,
  onReset,
  dateError,
}: ActivityLogFilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<
    "actor" | "type" | "date" | null
  >(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredActors = useMemo(() => {
    const q = filter.actorSearch.trim().toLowerCase();
    if (!q) return actors;
    return actors.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.roleSnapshot.toLowerCase().includes(q),
    );
  }, [actors, filter.actorSearch]);

  const selectedActorLabel = useMemo(() => {
    if (filter.actorId === "all") return "Semua";
    if (filter.actorId === "system") return "Sistem";
    return actors.find((a) => a.id === filter.actorId)?.name ?? "Semua";
  }, [actors, filter.actorId]);

  const hasActiveFilter =
    filter.actorId !== "all" ||
    filter.type !== "all" ||
    Boolean(filter.dateFrom) ||
    Boolean(filter.dateTo);

  const dateLabel = useMemo(() => {
    if (filter.dateFrom && filter.dateTo) {
      return `${filter.dateFrom} – ${filter.dateTo}`;
    }
    if (filter.dateFrom) return `Dari ${filter.dateFrom}`;
    if (filter.dateTo) return `Sampai ${filter.dateTo}`;
    return "Pilih rentang tanggal (opsional)";
  }, [filter.dateFrom, filter.dateTo]);

  return (
    <div ref={containerRef} className="d-flex flex-column gap-2">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex flex-wrap align-items-center gap-2">
          {/* Filter Pengguna */}
          <div className="position-relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "actor" ? null : "actor")
              }
              className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3 border"
              style={{
                backgroundColor:
                  filter.actorId !== "all"
                    ? "var(--color-bg-soft)"
                    : "var(--color-bg-card)",
                borderColor:
                  openDropdown === "actor"
                    ? "var(--color-border-focus)"
                    : "var(--color-border)",
                color: "var(--color-text-primary)",
                fontSize: "0.8125rem",
              }}
            >
              <span style={{ color: "var(--color-text-muted)" }}>
                Pengguna :
              </span>
              <span className="fw-medium">{selectedActorLabel}</span>
              <ChevronDown size={14} style={{ color: "var(--color-text-muted)" }} />
            </button>

            {openDropdown === "actor" && (
              <div
                className="position-absolute start-0 mt-1 p-2 rounded-3 border shadow-sm"
                style={{
                  zIndex: 30,
                  width: 280,
                  backgroundColor: "var(--color-bg-card)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div className="position-relative mb-2">
                  <Search
                    size={14}
                    className="position-absolute top-50 translate-middle-y"
                    style={{ left: 10, color: "var(--color-text-muted)" }}
                  />
                  <input
                    type="text"
                    value={filter.actorSearch}
                    onChange={(e) =>
                      onChange({ ...filter, actorSearch: e.target.value })
                    }
                    placeholder="Cari nama pengguna..."
                    className="form-control form-control-sm ps-4"
                    style={{ fontSize: "0.8125rem" }}
                    autoFocus
                  />
                </div>
                <div
                  className="d-flex flex-column gap-1"
                  style={{ maxHeight: 220, overflowY: "auto" }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ ...filter, actorId: "all", actorSearch: "" });
                      setOpenDropdown(null);
                    }}
                    className="btn btn-sm text-start px-2 py-1 rounded-2"
                    style={{
                      backgroundColor:
                        filter.actorId === "all"
                          ? "var(--color-bg-soft)"
                          : "transparent",
                      color: "var(--color-text-primary)",
                      fontSize: "0.8125rem",
                    }}
                  >
                    Semua pengguna
                  </button>
                  {filteredActors.map((actor) => (
                    <button
                      key={actor.id}
                      type="button"
                      onClick={() => {
                        onChange({
                          ...filter,
                          actorId: actor.id,
                          actorSearch: "",
                        });
                        setOpenDropdown(null);
                      }}
                      className="btn btn-sm text-start px-2 py-1 rounded-2 d-flex flex-column"
                      style={{
                        backgroundColor:
                          filter.actorId === actor.id
                            ? "var(--color-bg-soft)"
                            : "transparent",
                        color: "var(--color-text-primary)",
                        fontSize: "0.8125rem",
                      }}
                    >
                      <span className="fw-medium">{actor.name}</span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--color-text-muted)",
                        }}
                      >
                        {actor.roleSnapshot}
                      </span>
                    </button>
                  ))}
                  {filteredActors.length === 0 && (
                    <div
                      className="px-2 py-2 text-center"
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      Pengguna tidak ditemukan
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Filter Tipe Aktivitas */}
          <div className="position-relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "type" ? null : "type")
              }
              className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3 border"
              style={{
                backgroundColor:
                  filter.type !== "all"
                    ? "var(--color-bg-soft)"
                    : "var(--color-bg-card)",
                borderColor:
                  openDropdown === "type"
                    ? "var(--color-border-focus)"
                    : "var(--color-border)",
                color: "var(--color-text-primary)",
                fontSize: "0.8125rem",
              }}
            >
              <span style={{ color: "var(--color-text-muted)" }}>Tipe :</span>
              <span className="fw-medium">
                {filter.type === "all" ? "Semua" : filter.type}
              </span>
              <ChevronDown size={14} style={{ color: "var(--color-text-muted)" }} />
            </button>

            {openDropdown === "type" && (
              <div
                className="position-absolute start-0 mt-1 p-2 rounded-3 border shadow-sm"
                style={{
                  zIndex: 30,
                  width: 260,
                  maxHeight: 280,
                  overflowY: "auto",
                  backgroundColor: "var(--color-bg-card)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div className="d-flex flex-column gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ ...filter, type: "all" });
                      setOpenDropdown(null);
                    }}
                    className="btn btn-sm text-start px-2 py-1 rounded-2"
                    style={{
                      backgroundColor:
                        filter.type === "all"
                          ? "var(--color-bg-soft)"
                          : "transparent",
                      color: "var(--color-text-primary)",
                      fontSize: "0.8125rem",
                    }}
                  >
                    Semua tipe
                  </button>
                  {ACTIVITY_TYPES.map((type: ActivityType) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        onChange({ ...filter, type });
                        setOpenDropdown(null);
                      }}
                      className="btn btn-sm text-start px-2 py-1 rounded-2"
                      style={{
                        backgroundColor:
                          filter.type === type
                            ? "var(--color-bg-soft)"
                            : "transparent",
                        color: "var(--color-text-primary)",
                        fontSize: "0.8125rem",
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Filter Rentang Tanggal */}
          <div className="position-relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "date" ? null : "date")
              }
              className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3 border"
              style={{
                backgroundColor:
                  filter.dateFrom || filter.dateTo
                    ? "var(--color-bg-soft)"
                    : "var(--color-bg-card)",
                borderColor: dateError
                  ? "var(--color-danger)"
                  : openDropdown === "date"
                    ? "var(--color-border-focus)"
                    : "var(--color-border)",
                color: "var(--color-text-primary)",
                fontSize: "0.8125rem",
              }}
            >
              <Calendar
                size={14}
                style={{ color: "var(--color-text-muted)" }}
              />
              <span>{dateLabel}</span>
            </button>

            {openDropdown === "date" && (
              <div
                className="position-absolute start-0 mt-1 p-3 rounded-3 border shadow-sm"
                style={{
                  zIndex: 30,
                  width: 280,
                  backgroundColor: "var(--color-bg-card)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div className="d-flex flex-column gap-2">
                  <div>
                    <label
                      className="form-label mb-1"
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-text-secondary)",
                      }}
                    >
                      Dari tanggal
                    </label>
                    <input
                      type="date"
                      value={filter.dateFrom}
                      onChange={(e) =>
                        onChange({ ...filter, dateFrom: e.target.value })
                      }
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div>
                    <label
                      className="form-label mb-1"
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-text-secondary)",
                      }}
                    >
                      Sampai tanggal
                    </label>
                    <input
                      type="date"
                      value={filter.dateTo}
                      onChange={(e) =>
                        onChange({ ...filter, dateTo: e.target.value })
                      }
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="d-flex justify-content-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onChange({ ...filter, dateFrom: "", dateTo: "" });
                        setOpenDropdown(null);
                      }}
                      className="btn btn-sm btn-link text-decoration-none p-0"
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(null)}
                      className="btn btn-sm px-2 py-1 rounded-2"
                      style={{
                        fontSize: "0.75rem",
                        backgroundColor: "var(--color-brand-primary)",
                        color: "var(--color-text-light)",
                      }}
                    >
                      Terapkan
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="btn btn-sm d-inline-flex align-items-center gap-1 px-2 py-1 rounded-2"
              style={{
                fontSize: "0.8125rem",
                color: "var(--color-text-secondary)",
              }}
            >
              <X size={14} />
              <span>Reset filter</span>
            </button>
          )}
        </div>

        <span
          style={{
            fontSize: "0.8125rem",
            color: "var(--color-text-muted)",
          }}
        >
          Menampilkan 30 hari terakhir
        </span>
      </div>

      {dateError && (
        <div
          className="px-3 py-2 rounded-3 border"
          style={{
            backgroundColor: "var(--color-danger-bg)",
            borderColor: "var(--color-danger)",
            color: "var(--color-danger)",
            fontSize: "0.8125rem",
          }}
        >
          {dateError}
        </div>
      )}
    </div>
  );
}
