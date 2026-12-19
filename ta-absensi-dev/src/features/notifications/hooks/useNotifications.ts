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
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [banner, setBanner] = useState("");

  useEffect(() => {
    if (id == null) return;
    let active = true;
    listNotifications(id, roles, demo).then(data => {
      if (active) {
        setItems(data);
        setStatus("ready");
      }
    }).catch(() => {
      if (active) setStatus("error");
    });
    return () => { active = false; };
  }, [id, roles, demo, attempt]);

  function read(item?: NotificationItem) {
    if (id == null) return;
    setBanner(item?.expired ? "Link unduh sudah kedaluwarsa, silakan export ulang" : "");
    if (item?.read) return;
    const ids = item ? [item.id] : items.filter(n => !n.read).map(n => n.id);
    try {
      markRead(id, ids);
      setItems(current => current.map(n => ids.includes(n.id) ? { ...n, read: true } : n));
    } catch {
      setBanner("Gagal menyimpan status baca. Silakan coba lagi.");
    }
  }

  return {
    items, status, read, banner,
    unread: items.filter(item => !item.read).length,
    retry: () => {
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
