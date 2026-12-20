import { useSearchParams } from "react-router-dom";
import { createContext, useContext, useEffect, useState } from "react";
import { useSessionRoles } from "@/core/dummy/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { listNotifications, markRead } from "../services/notificationService";
import type { NotificationItem } from "../types/notification";

export function useNotificationFeed() {
  const { user, token } = useAuth();
  const roles = useSessionRoles();
  const id = user?.id;
  const demo = token?.startsWith("dummy-token-") ?? false;
  const [params, setParams] = useSearchParams();
  const scenario = demo ? params.get("notif") : null;
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [banner, setBanner] = useState("");

  useEffect(() => {
    if (id == null) return;
    const controller = new AbortController();
    setItems([]);
    setStatus("loading");
    listNotifications(id, roles, demo, controller.signal).then(data => {
      if (!controller.signal.aborted) {
        setItems(scenario === "empty" ? [] : data);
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
      setItems(current => current.map(n => ids.includes(n.id) ? { ...n, read: true } : n));
    } catch {
      setBanner("Gagal menyimpan status baca. Silakan coba lagi.");
    }
  }

  const visibleStatus = scenario === "loading" || scenario === "error" ? scenario : status;
  return {
    items, status: visibleStatus, read, banner,
    unread: visibleStatus === "ready" ? items.filter(item => !item.read).length : 0,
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
