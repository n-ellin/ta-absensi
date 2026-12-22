import { isAxiosError } from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { ActivityLogDetailPanel } from "../components/ActivityLogDetailPanel";
import { ActivityLogFilterBar } from "../components/ActivityLogFilterBar";
import { ActivityTypeBadge, ActorRoleBadge } from "../components/ActivityBadge";
import { useData, useDemo } from "@/features/reporting/shared";
import { useAuthStore } from "@/core/store/authStore";
import { useAccounts } from "@/features/accounts/hooks/useAccounts";
import { categories, loadActivityLog, loadActivityLogs, loadActivityPage } from "../data/loadActivityLogs";
import { ACTIVITY_TYPES, MOCK_ACTIVITY_LOGS } from "../data/mockActivityLogs";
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
  const token = useAuthStore((s) => s.token);
  const directory = useAccounts();
  useEffect(() => {
    if (!demo && directory.loadedForToken !== token) void directory.fetchAll(token);
  }, [demo, token, directory.loadedForToken, directory.fetchAll]);

  const epic = Object.keys(categories).find((key) => categories[key] === filter.type);
  // Pengguna & tanggal belum bisa difilter server, jadi baru dimuat penuh saat dipakai.
  const localFilter = filter.actorId !== "all" || !!filter.dateFrom || !!filter.dateTo;
  const serverPage = localFilter ? 0 : currentPage;
  const load = useCallback(
    (signal: AbortSignal) => serverPage
      ? loadActivityPage(epic, serverPage, PAGE_SIZE, signal)
      : loadActivityLogs(epic, filter.dateFrom, signal),
    [epic, serverPage, filter.dateFrom],
  );
  const result = useData(load, !demo);
  const logs = demo ? MOCK_ACTIVITY_LOGS : result.data?.items;
  const paged = !demo && !localFilter;
  const distinctActors = useMemo<ActivityActor[]>(() => {
    const map = new Map<string, ActivityActor>();
    if (!demo) {
      map.set("system", { id: "system", name: "Sistem", initials: "SYS", roleSnapshot: "—", accountStatus: "system" });
      for (const { id, name } of directory.rows)
        map.set(id, { id, name, initials: name.slice(0, 2), roleSnapshot: "—", accountStatus: "unknown" });
    }
    for (const item of logs ?? []) {
      if (!map.has(item.actor.id)) map.set(item.actor.id, item.actor);
    }
    return Array.from(map.values());
  }, [demo, directory.rows, logs]);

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

  const totalItems = paged ? (result.data?.total ?? 0) : filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedLogs = useMemo(
    () => paged ? filteredLogs : filteredLogs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [paged, filteredLogs, safePage],
  );

  const handleFilterChange = (next: ActivityLogFilter) => {
    setFilter(next);
    setCurrentPage(1);
  };

  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER);
    setCurrentPage(1);
  };

  // Panel langsung terbuka dengan data baris, lalu diganti data lengkap dari server.
  const openLog = (item: ActivityLogItem) => {
    const replace = (next: ActivityLogItem) =>
      setSelectedLog((current) => (current?.id === item.id ? next : current));
    setSelectedLog(item);
    if (demo) return;
    loadActivityLog(item.id).then(replace).catch((err) =>
      replace({
        ...item,
        detailErrorState: isAxiosError(err) && err.response?.status === 404 ? "not_found" : "load_error",
      }));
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
        types={demo ? ACTIVITY_TYPES : Object.values(categories)}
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
                        onClick={() => openLog(item)}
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
        onRetry={selectedLog?.detailErrorState === "load_error"
          ? () => openLog({ ...selectedLog, detailErrorState: undefined })
          : undefined}
      />
    </div>
  );
}
