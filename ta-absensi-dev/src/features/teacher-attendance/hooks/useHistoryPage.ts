import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/core/store/authStore";
import { usePaged } from "@/features/master-data/components/common";
import { inAttendanceRange } from "../data/dateRange";
import { HISTORY_ROWS } from "@/core/dummyData";
import type { HistoryRow } from "../types";
import { teacherAttendanceService } from "../services/teacherAttendanceService";
import { toHistoryRow } from "../utils";
import { useDemoMode } from "./useDemoMode";

const PAGE_SIZE = 10;

export function useHistoryPage() {
  const demo = useDemoMode();
  const [params] = useSearchParams();
  const userId = useAuthStore((s) => s.user?.id);
  const [status, setStatusValue] = useState("Semua");
  const [period, setPeriodValue] = useState(demo ? { start: "2026-12-01", end: "2026-12-08" } : { start: "", end: "" });
  const [serverPeriod, setServerPeriod] = useState({ start: "", end: "" });
  const [draft, setDraft] = useState({ status, period });
  const [apiRows, setApiRows] = useState<HistoryRow[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, total_pages: 1 });
  const [phase, setPhase] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const filterStatus = status === "Semua" ? undefined : status.toLowerCase().replace(/ /g, "_");

  useEffect(() => {
    if (demo) return;
    let active = true;
    setPhase("loading");
    teacherAttendanceService.list({
      page, limit: PAGE_SIZE, date_from: period.start || undefined, date_to: period.end || undefined, status: filterStatus,
    }).then((data) => {
      if (!active) return;
      setApiRows((data.items ?? []).map((item) => toHistoryRow(item, userId)));
      setMeta(data.meta);
      setServerPeriod({ start: data.date_from, end: data.date_to });
      setPhase("default");
    }).catch(() => { if (active) setPhase("error"); });
    return () => { active = false; };
  }, [demo, userId, period.start, period.end, filterStatus, page, attempt]);

  const demoRows = HISTORY_ROWS.filter((r) => inAttendanceRange(r.date, period) && (status === "Semua" || r.status === status));
  const demoPaging = usePaged(demoRows, JSON.stringify([period, status]));
  const shownPeriod = period.start ? period : serverPeriod;
  const applyFilter = (next: typeof draft) => { setStatusValue(next.status); setPeriodValue(next.period); setPage(1); };
  const state = demo ? params.get("state") ?? "default" : phase;
  const rows = demo ? demoPaging.slice : apiRows;

  return {
    status, rows,
    state: state === "default" && !rows.length ? "empty" : state,
    // Tanpa pilihan pengguna, server memakai bulan berjalan; tampilkan rentang itu.
    period: shownPeriod,
    // Filter di HP: pilihan baru berlaku setelah "Terapkan".
    sheet: {
      draft,
      setStatus: (value: string) => setDraft((d) => ({ ...d, status: value })),
      setPeriod: (value: typeof period) => setDraft((d) => ({ ...d, period: value })),
      open: () => setDraft({ status, period: shownPeriod }),
      apply: () => applyFilter(draft),
      reset: () => applyFilter({ status: "Semua", period: { start: "", end: "" } }),
    },
    setPeriod: (value: typeof period) => { setPeriodValue(value); setPage(1); },
    setStatus: (value: string) => { setStatusValue(value); setPage(1); },
    paging: demo
      ? { page: demoPaging.page, pages: demoPaging.pages, total: demoPaging.total, offset: demoPaging.offset, onPage: demoPaging.setPage }
      : { page, pages: Math.max(1, meta.total_pages), total: meta.total, offset: (page - 1) * PAGE_SIZE, onPage: setPage },
    reload: () => setAttempt((n) => n + 1),
  };
}
