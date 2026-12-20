import { useMemo, useState } from "react";
import { Activity, ChevronLeft, ChevronRight } from "lucide-react";
import { ActivityLogDetailPanel } from "../components/ActivityLogDetailPanel";
import { ActivityLogFilterBar } from "../components/ActivityLogFilterBar";
import { MOCK_ACTIVITY_LOGS } from "../data/mockActivityLogs";
import type {
  ActivityActor,
  ActivityLogFilter,
  ActivityLogItem,
} from "../interface/activityLog";

const PAGE_SIZE = 10;

const INITIAL_FILTER: ActivityLogFilter = {
  actorId: "all",
  actorSearch: "",
  type: "all",
  dateFrom: "",
  dateTo: "",
};

export default function ActivityLogPage() {
  const [filter, setFilter] = useState<ActivityLogFilter>(INITIAL_FILTER);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<ActivityLogItem | null>(null);

  const distinctActors = useMemo<ActivityActor[]>(() => {
    const map = new Map<string, ActivityActor>();
    for (const item of MOCK_ACTIVITY_LOGS) {
      if (!map.has(item.actor.id)) {
        map.set(item.actor.id, item.actor);
      }
    }
    return Array.from(map.values());
  }, []);

  const dateError = useMemo(() => {
    if (filter.dateFrom && filter.dateTo && filter.dateFrom > filter.dateTo) {
      return "Rentang tanggal tidak valid: tanggal mulai harus sebelum tanggal selesai.";
    }
    return null;
  }, [filter.dateFrom, filter.dateTo]);

  const filteredLogs = useMemo(() => {
    if (dateError) return [];
    return MOCK_ACTIVITY_LOGS.filter((item) => {
      if (filter.actorId !== "all" && item.actor.id !== filter.actorId) {
        return false;
      }
      if (filter.type !== "all" && item.type !== filter.type) {
        return false;
      }
      if (filter.dateFrom && item.isoDate < filter.dateFrom) {
        return false;
      }
      if (filter.dateTo && item.isoDate > filter.dateTo) {
        return false;
      }
      return true;
    });
  }, [filter, dateError]);

  const totalItems = filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedLogs = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, safePage]);

  const handleFilterChange = (next: ActivityLogFilter) => {
    setFilter(next);
    setCurrentPage(1);
  };

  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER);
    setCurrentPage(1);
  };

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(safePage * PAGE_SIZE, totalItems);

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <header className="d-flex flex-column gap-1">
        <h1
          className="mb-0 fw-semibold"
          style={{
            fontSize: "1.375rem",
            color: "var(--color-text-primary)",
            letterSpacing: "-0.01em",
          }}
        >
          Log Aktivitas
        </h1>
        <p
          className="mb-0"
          style={{
            fontSize: "0.875rem",
            color: "var(--color-text-muted)",
          }}
        >
          Riwayat seluruh aktivitas di sistem, terbaru lebih dulu
        </p>
      </header>

      {/* Filter Bar */}
      <ActivityLogFilterBar
        filter={filter}
        actors={distinctActors}
        onChange={handleFilterChange}
        onReset={handleResetFilter}
        dateError={dateError}
      />

      {/* Table Card */}
      <div
        className="rounded-3 border overflow-hidden"
        style={{
          backgroundColor: "var(--color-bg-card)",
          borderColor: "var(--color-border)",
        }}
      >
        {paginatedLogs.length === 0 ? (
          <div className="d-flex flex-column align-items-center text-center py-5 px-3 gap-2">
            <div
              className="d-flex align-items-center justify-content-center rounded-circle mb-1"
              style={{
                width: 44,
                height: 44,
                backgroundColor: "var(--color-bg-soft)",
                color: "var(--color-text-muted)",
              }}
            >
              <Activity size={20} />
            </div>
            <h6
              className="fw-semibold mb-0"
              style={{ color: "var(--color-text-primary)" }}
            >
              Tidak ada aktivitas ditemukan
            </h6>
            <p
              className="mb-2"
              style={{
                fontSize: "0.8125rem",
                color: "var(--color-text-muted)",
                maxWidth: 360,
              }}
            >
              Tidak ada catatan aktivitas yang sesuai dengan filter yang dipilih.
            </p>
            <button
              type="button"
              onClick={handleResetFilter}
              className="btn btn-sm px-3 py-2 rounded-3"
              style={{
                backgroundColor: "var(--color-brand-primary)",
                color: "var(--color-text-light)",
                fontSize: "0.8125rem",
              }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr
                  style={{
                    backgroundColor: "var(--color-bg-soft)",
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <th
                    className="py-3 px-3 fw-medium"
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--color-text-secondary)",
                      width: 155,
                    }}
                  >
                    Waktu
                  </th>
                  <th
                    className="py-3 px-3 fw-medium"
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--color-text-secondary)",
                      width: 210,
                    }}
                  >
                    Pelaku
                  </th>
                  <th
                    className="py-3 px-3 fw-medium"
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--color-text-secondary)",
                      width: 200,
                    }}
                  >
                    Tipe Aktivitas
                  </th>
                  <th
                    className="py-3 px-3 fw-medium"
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--color-text-secondary)",
                    }}
                  >
                    Ringkasan Aktivitas
                  </th>
                  <th
                    className="py-3 px-3 fw-medium text-end"
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--color-text-secondary)",
                      width: 90,
                    }}
                  >
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.map((item) => (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: "1px solid var(--color-border)",
                      fontSize: "0.8125rem",
                    }}
                  >
                    <td
                      className="py-3 px-3 text-nowrap"
                      style={{
                        color: "var(--color-text-secondary)",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {item.timestampDisplay}
                    </td>
                    <td className="py-3 px-3">
                      <div className="d-flex flex-column">
                        <span
                          className="fw-medium"
                          style={{ color: "var(--color-text-primary)" }}
                        >
                          {item.actor.name}
                        </span>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          {item.actor.accountStatus === "system"
                            ? "Otomatis"
                            : item.actor.roleSnapshot}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className="d-inline-block px-2 py-1 rounded-2 fw-medium"
                        style={{
                          fontSize: "0.75rem",
                          backgroundColor: "var(--color-bg-soft)",
                          color: "var(--color-text-secondary)",
                          border: "1px solid var(--color-border)",
                        }}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td
                      className="py-3 px-3"
                      style={{ color: "var(--color-text-primary)" }}
                    >
                      {item.summary}
                    </td>
                    <td className="py-3 px-3 text-end">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(item)}
                        className="btn btn-sm px-2 py-1 rounded-2 border"
                        style={{
                          fontSize: "0.75rem",
                          backgroundColor: "var(--color-bg-card)",
                          borderColor: "var(--color-border)",
                          color: "var(--color-text-primary)",
                        }}
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalItems > 0 && (
          <div
            className="d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-3 border-top"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-bg-card)",
              fontSize: "0.8125rem",
            }}
          >
            <span style={{ color: "var(--color-text-muted)" }}>
              Menampilkan {startItem} sampai {endItem} dari {totalItems}{" "}
              aktivitas
            </span>

            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="btn btn-sm d-inline-flex align-items-center gap-1 px-2 py-1 rounded-2 border"
                style={{
                  fontSize: "0.75rem",
                  borderColor: "var(--color-border)",
                  color: "var(--color-text-primary)",
                }}
              >
                <ChevronLeft size={14} />
                <span>Sebelumnya</span>
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className="btn btn-sm px-2 py-1 rounded-2 border"
                    style={{
                      minWidth: 30,
                      fontSize: "0.75rem",
                      backgroundColor:
                        page === safePage
                          ? "var(--color-brand-primary)"
                          : "var(--color-bg-card)",
                      borderColor:
                        page === safePage
                          ? "var(--color-brand-primary)"
                          : "var(--color-border)",
                      color:
                        page === safePage
                          ? "var(--color-text-light)"
                          : "var(--color-text-primary)",
                    }}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="btn btn-sm d-inline-flex align-items-center gap-1 px-2 py-1 rounded-2 border"
                style={{
                  fontSize: "0.75rem",
                  borderColor: "var(--color-border)",
                  color: "var(--color-text-primary)",
                }}
              >
                <span>Berikutnya</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Side Panel Detail */}
      <ActivityLogDetailPanel
        item={selectedLog}
        onClose={() => setSelectedLog(null)}
      />
    </div>
  );
}
