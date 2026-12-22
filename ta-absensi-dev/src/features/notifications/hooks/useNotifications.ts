import { useSearchParams } from "react-router-dom";
import { createContext, useContext, useEffect, useState } from "react";
import { useSessionRoles } from "@/core/dummy/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { fetchNotifications, fetchUnreadCount, markRead, sampleFeed } from "../services/notificationService";
import type { NotificationItem } from "../types/notification";

const PREVIEW_SIZE = 4;

export function useNotificationFeed() {
  const { user, token } = useAuth();
  const roles = useSessionRoles();
  const id = user?.id;
  const demo = token?.startsWith("dummy-token-") ?? false;
  const [params, setParams] = useSearchParams();
  const scenario = demo ? params.get("notif") : null;
  // Sesi asli: hanya cuplikan untuk lonceng; halaman notifikasi memuat halamannya sendiri.
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [serverUnread, setServerUnread] = useState(0);
  const [version, setVersion] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [banner, setBanner] = useState("");

  useEffect(() => {
    if (id == null) return;
    const controller = new AbortController();
    setItems([]);
    setStatus("loading");
    if (demo) {
      setItems(scenario === "empty" ? [] : sampleFeed(id, roles));
      setStatus("ready");
      return;
    }
    Promise.all([
      fetchNotifications({ page: 1, perPage: PREVIEW_SIZE }, controller.signal),
      fetchUnreadCount(controller.signal),
    ]).then(([feed, count]) => {
      if (!controller.signal.aborted) {
        setItems(feed.items);
        setServerUnread(count);
        setStatus("ready");
      }
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("error");
    });
    return () => controller.abort();
  }, [id, roles, demo, attempt, scenario]);

  async function read(item?: NotificationItem) {
    if (id == null) return;
    setBanner(item?.expired ? "Link unduh sudah kedaluwarsa, silakan export ulang" : "");
    if (item?.read) return;
    const ids = item ? [item.id] : items.filter(n => !n.read).map(n => n.id);
    try {
      await markRead(id, ids, demo, item?.id);
      setItems(current => current.map(n => !item || n.id === item.id ? { ...n, read: true } : n));
      setServerUnread(count => item ? Math.max(0, count - 1) : 0);
      setVersion(value => value + 1);
    } catch {
      setBanner("Gagal menyimpan status baca. Silakan coba lagi.");
    }
  }

  const visibleStatus = scenario === "loading" || scenario === "error" ? scenario : status;
  return {
    items, demo, version, status: visibleStatus, read, banner,
    unread: visibleStatus !== "ready" ? 0 : demo ? items.filter(item => !item.read).length : serverUnread,
    retry: () => {
      if (scenario === "error") {
        const next = new URLSearchParams(params);
        next.delete("notif");
        setParams(next, { replace: true });
      }
      setStatus("loading");
      setAttempt(value => value + 1);
    },
    dismiss: () => setBanner(""),
  };
}

export const NotificationContext = createContext<ReturnType<typeof useNotificationFeed> | null>(null);

export function useNotifications() {
  const feed = useContext(NotificationContext);
  if (!feed) throw new Error("NotificationContext diperlukan");
  return feed;
}
