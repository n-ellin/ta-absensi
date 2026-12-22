import { useMemo, useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { ActivityLogDetailPanel } from "../components/ActivityLogDetailPanel";
import { ActivityLogFilterBar } from "../components/ActivityLogFilterBar";
import { ActivityTypeBadge, ActorRoleBadge } from "../components/ActivityBadge";
import { useData, useDemo } from "@/features/reporting/shared";
import { loadActivityLogs } from "../data/loadActivityLogs";
import { MOCK_ACTIVITY_LOGS } from "../data/mockActivityLogs";
import type {
  ActivityActor,
  ActivityLogFilter,
  ActivityLogItem,
} from "../interface/activityLog";
import "../activityLog.css";

const PAGE_SIZE = 10;

const INITIAL_FILTER: ActivityLogFilter = {
  actorId: "all",
  type: "all",
  dateFrom: "",
  dateTo: "",
};

export default function ActivityLogPage() {
  const [filter, setFilter] = useState<ActivityLogFilter>(INITIAL_FILTER);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<ActivityLogItem | null>(null);

  const demo = useDemo();
  const result = useData(loadActivityLogs, !demo);
  const logs = demo ? MOCK_ACTIVITY_LOGS : result.data;
  const distinctActors = useMemo<ActivityActor[]>(() => {
    const map = new Map<string, ActivityActor>();
    for (const item of logs ?? []) {
      if (!map.has(item.actor.id)) map.set(item.actor.id, item.actor);
    }
    return Array.from(map.values());
  }, [logs]);

  const dateError = useMemo(() => {
    if (filter.dateFrom && filter.dateTo && filter.dateFrom > filter.dateTo) {
      return "Rentang tanggal tidak valid: tanggal mulai harus sebelum tanggal selesai.";
    }
    return null;
  }, [filter.dateFrom, filter.dateTo]);

  const filteredLogs = useMemo(() => {
    if (dateError) return [];
    return (logs ?? []).filter((item) => {
      if (filter.actorId !== "all" && item.actor.id !== filter.actorId) return false;
      if (filter.type !== "all" && item.type !== filter.type) return false;
      if (filter.dateFrom && item.isoDate < filter.dateFrom) return false;
      if (filter.dateTo && item.isoDate > filter.dateTo) return false;
      return true;
    });
  }, [logs, filter, dateError]);

  const totalItems = filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedLogs = useMemo(
    () => filteredLogs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredLogs, safePage],
  );

  const handleFilterChange = (next: ActivityLogFilter) => {
    setFilter(next);
    setCurrentPage(1);
  };

  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER);
    setCurrentPage(1);
  };

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;

  return (
    <div className="al-page">
      <header className="al-title-block">
        <h1 className="al-title">Log Aktivitas</h1>
        <p className="al-subtitle">
          Riwayat seluruh aktivitas di sistem, terbaru lebih dulu
        </p>
      </header>

      {result.error && <p role="alert">{result.error} <button onClick={result.retry}>Coba lagi</button></p>}
      {!logs && !result.error && <p role="status">Memuat log aktivitas…</p>}
      <ActivityLogFilterBar
        types={[...new Set(logs?.map(item => item.type))]}
        filter={filter}
        actors={distinctActors}
        onChange={handleFilterChange}
        onReset={handleResetFilter}
        dateError={dateError}
      />

      {logs && <div className="al-table-card">
        {paginatedLogs.length === 0 ? (
          <div className="al-empty">
            <span>Tidak ada aktivitas ditemukan</span>
            <span>Tidak ada catatan aktivitas yang sesuai dengan filter yang dipilih.</span>
            <button type="button" onClick={handleResetFilter}>
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="al-table-scroll">
            <table className="al-table">
              <colgroup>
                <col style={{ width: 170 }} />
                <col style={{ width: 270 }} />
                <col style={{ width: 240 }} />
                <col style={{ width: 344 }} />
                <col style={{ width: 90 }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Waktu</th>
                  <th scope="col">Pelaku</th>
                  <th scope="col">Tipe Aktivitas</th>
                  <th scope="col">Ringkasan Aktivitas</th>
                  <th scope="col" className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.map((item) => (
                  <tr key={item.id}>
                    <td className="al-time">{item.timestampDisplay}</td>
                    <td>
                      <div className="al-actor">
                        {item.actor.accountStatus !== "system" && (
                          <span className="al-actor-name">{item.actor.name}</span>
                        )}
                        <ActorRoleBadge
                          status={item.actor.accountStatus}
                          role={item.actor.roleSnapshot}
                        />
                      </div>
                    </td>
                    <td><ActivityTypeBadge type={item.type} /></td>
                    <td className="al-summary" title={item.summary}>{item.summary}</td>
                    <td className="al-aksi">
                      <button
                        type="button"
                        className="al-detail-btn"
                        onClick={() => setSelectedLog(item)}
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

        {totalItems > 0 && (
          <Pagination
            page={safePage}
            pages={totalPages}
            onPage={setCurrentPage}
            total={totalItems}
            offset={startItem - 1}
            shown={paginatedLogs.length}
            unit="aktivitas"
            className="al-pagination"
          />
        )}
      </div>}

      <ActivityLogDetailPanel
        item={selectedLog}
        onClose={() => setSelectedLog(null)}
      />
    </div>
  );
}
