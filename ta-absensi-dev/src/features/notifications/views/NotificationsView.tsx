import { Button } from "@/components/ui/Button";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { MarkAll, NotificationList } from "../components/NotificationList";
import { useNotifications } from "../hooks/useNotifications";
import { fetchNotifications } from "../services/notificationService";
import type { NotificationItem } from "../types/notification";

const pageSize = 7;

export default function NotificationsView() {
  const { items, demo, version } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; items: NotificationItem[]; total: number; failed?: boolean }>();
  const key = unreadOnly + "/" + page;

  // version berubah setelah status baca tersimpan; daftar lama tetap tampil selama dimuat ulang.
  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    fetchNotifications({ page, perPage: pageSize, unreadOnly }, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      if (!data.items.length && page > 1) setPage(page - 1);
      else setResult({ key, ...data });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ key, items: [], total: 0, failed: true });
    });
    return () => controller.abort();
  }, [demo, key, page, unreadOnly, version, attempt]);

  const filtered = unreadOnly ? items.filter(item => !item.read) : items;
  const loaded = result?.key === key ? result : undefined;
  const total = demo ? filtered.length : result?.total ?? 0;
  const pages = Math.ceil(total / pageSize);
  const current = demo ? Math.min(page, pages || 1) : page;
  const start = (current - 1) * pageSize;

  return <section className="nt-page">
    <Button variant="custom" className="nt-button" onClick={() => location.state?.fromBell ? navigate(-1) : navigate("/dashboard")}>
      <ArrowLeft size={18} /> Kembali
    </Button>
    <div className="nt-toolbar"><h1>Notifikasi</h1><MarkAll /></div>
    <div className="nt-filters">
      {[false, true].map(value => (
        <Button variant="custom" key={String(value)} className="nt-button" aria-pressed={unreadOnly === value}
          onClick={() => { setUnreadOnly(value); setPage(1); }}>
          {value ? "Belum Dibaca" : "Semua"}
        </Button>
      ))}
    </div>
    <div className="nt-panel">
      <NotificationList key={String(unreadOnly) + current}
        items={demo ? filtered.slice(start, start + pageSize) : loaded?.items ?? []} unreadOnly={unreadOnly}
        {...(!demo && {
          status: !loaded ? "loading" as const : loaded.failed ? "error" as const : "ready" as const,
          retry: () => { setResult(undefined); setAttempt(value => value + 1); },
        })} />
      <Pagination
        page={current}
        pages={pages}
        total={total}
        offset={start}
        shown={Math.min(pageSize, total - start)}
        unit="item"
        onPage={setPage}
      />
    </div>
  </section>;
}
