import { isAxiosError } from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ROLE_LABEL } from "@/core/session";
import { useAuthStore } from "@/core/store/authStore";
import { useAccounts } from "@/features/accounts/hooks/useAccounts";
import { useData, useDemo } from "@/features/reporting/shared";
import { categories, loadActivityLog, loadActivityLogs, loadActivityPage, loadActorStatus } from "../data/loadActivityLogs";
import { MOCK_ACTIVITY_LOGS } from "@/core/dummyData";
import type { ActivityLogFilter, ActivityLogItem } from "../interface/activityLog";
import { activityDetails } from "../utils/describeActivity";

const PAGE_SIZE = 10;

function getInitialFilter(): ActivityLogFilter {
  const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const end = new Date();
  const start = new Date(end);
  start.setDate(end.getDate() - 29);
  return { actorId: "all", type: "all", dateFrom: fmt(start), dateTo: fmt(end) };
}

export function useActivityLog() {
  const [filter, setFilter] = useState<ActivityLogFilter>(getInitialFilter);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<ActivityLogItem | null>(null);

  const demo = useDemo();
  const token = useAuthStore((s) => s.token);
  const { rows, loadedForToken, fetchAll } = useAccounts();
  useEffect(() => {
    if (!demo && loadedForToken !== token) void fetchAll(token);
  }, [demo, token, loadedForToken, fetchAll]);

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

  // Sebelum daftar akun termuat, store masih berisi akun contoh.
  const accounts = useMemo(
    () => (!demo && loadedForToken === token ? rows : []),
    [demo, loadedForToken, token, rows],
  );
  const actors = useMemo(() => {
    const options = new Map([["system", { value: "system", label: "Sistem", description: "Aktivitas otomatis" }]]);
    for (const { id, name, roles } of accounts)
      options.set(id, { value: id, label: name, description: roles.map((role) => ROLE_LABEL[role]).join(" + ") });
    for (const { actor } of logs ?? [])
      if (!options.has(actor.id)) options.set(actor.id, { value: actor.id, label: actor.name, description: actor.roleSnapshot });
    return [...options.values()];
  }, [accounts, logs]);
  const userNames = useMemo(() => new Map(accounts.map(({ id, name }) => [id, name])), [accounts]);

  const filteredLogs = useMemo(() => (logs ?? []).filter((item) =>
    (filter.actorId === "all" || item.actor.id === filter.actorId) &&
    (filter.type === "all" || item.type === filter.type) &&
    (!filter.dateFrom || item.isoDate >= filter.dateFrom) &&
    (!filter.dateTo || item.isoDate <= filter.dateTo)), [logs, filter]);

  const total = paged ? (result.data?.total ?? 0) : filteredLogs.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(currentPage, pages);
  const offset = (page - 1) * PAGE_SIZE;

  const changeFilter = (next: ActivityLogFilter) => {
    setFilter(next);
    setCurrentPage(1);
  };

  // Panel langsung terbuka dengan data baris, lalu diganti data lengkap dari server.
  const open = (item: ActivityLogItem) => {
    const update = (change: (current: ActivityLogItem) => ActivityLogItem) =>
      setSelectedLog((current) => (current?.id === item.id ? change(current) : current));
    setSelectedLog(item);
    if (demo) return;
    loadActivityLog(item.id)
      .then((next) => update((current) => ({ ...next, actor: current.actor })))
      .catch((error) => update((current) => ({
        ...current,
        detailErrorState: isAxiosError(error) && error.response?.status === 404 ? "not_found" : "load_error",
      })));
    if (item.actor.accountStatus === "unknown")
      void loadActorStatus(item.actor.id).then((accountStatus) =>
        update((current) => ({ ...current, actor: { ...current.actor, accountStatus } })));
  };

  const selected = useMemo(
    () => selectedLog?.payload ? { ...selectedLog, ...activityDetails(selectedLog.payload, userNames) } : selectedLog,
    [selectedLog, userNames],
  );

  return {
    filter, actors, types: Object.values(categories),
    filtered: localFilter || filter.type !== "all",
    changeFilter,
    resetFilter: () => changeFilter(getInitialFilter()),
    status: logs ? "ready" as const : result.error ? "error" as const : "loading" as const,
    retry: result.retry,
    items: paged ? filteredLogs : filteredLogs.slice(offset, offset + PAGE_SIZE),
    total, pages, page, offset, setPage: setCurrentPage,
    selected, open,
    close: () => setSelectedLog(null),
    retryDetail: () => selectedLog && open({ ...selectedLog, detailErrorState: undefined }),
  };
}
