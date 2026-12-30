import { useEffect, useState } from "react";
import { migrationService, type MigrationHistory, type MigrationRecord } from "../services/migrationService";

export const HISTORY_LIMIT = 10;

export function useMigrationHistory() {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [history, setHistory] = useState<MigrationHistory | "loading" | "error">("loading");
  const [selected, setSelected] = useState<number | null>(null);
  const [detail, setDetail] = useState<MigrationRecord | "loading" | "error">("loading");

  useEffect(() => {
    let active = true;
    migrationService()
      .history({ page, limit: HISTORY_LIMIT })
      .then((data) => active && setHistory(data))
      .catch(() => active && setHistory("error"));
    return () => {
      active = false;
    };
  }, [page, attempt]);

  useEffect(() => {
    if (selected === null) return;
    let active = true;
    migrationService()
      .historyDetail(selected)
      .then((data) => active && setDetail(data))
      .catch(() => active && setDetail("error"));
    return () => {
      active = false;
    };
  }, [selected]);

  return {
    history,
    page,
    selected,
    detail,
    goTo: (next: number) => {
      setHistory("loading");
      setPage(next);
    },
    retry: () => {
      setHistory("loading");
      setAttempt((n) => n + 1);
    },
    open: (id: number) => {
      setDetail("loading");
      setSelected(id);
    },
    close: () => setSelected(null),
  };
}
