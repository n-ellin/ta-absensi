import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { useToast } from "@/components/ui/Toast";
import { useSessionRoles } from "@/core/dummy/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { LINK_EXPIRED, LINK_EXPIRED_TEXT } from "@/features/reporting/utils/report";
import { downloadExport, fetchNotifications, fetchUnreadCount, markRead, sampleFeed } from "../services/notificationService";
import type { NotificationItem } from "../types/notification";
import { canOpen } from "../utils/notification";

const PREVIEW_SIZE = 4;

interface Feed { items: NotificationItem[]; unread: number; status: "loading" | "ready" | "error" }
const EMPTY: Feed = { items: [], unread: 0, status: "loading" };

export function useNotificationFeed() {
  const { user, token } = useAuth();
  const roles = useSessionRoles();
  const navigate = useNavigate();
  const toast = useToast(s => s.show);
  const onPage = useLocation().pathname === "/notifikasi";
  const id = user?.id;
  const demo = token?.startsWith("dummy-token-") ?? false;
  const [params, setParams] = useSearchParams();
  const scenario = demo ? params.get("notif") : null;
  const [version, setVersion] = useState(0);
  const [attempt, setAttempt] = useState(0);
  // Data disimpan bersama akunnya; akun berganti atau "Coba Lagi" langsung kembali ke keadaan memuat.
  const key = [id, roles, demo, scenario, attempt].join("/");
  const [stored, setStored] = useState({ key: "", ...EMPTY });
  const { items, status, unread } = stored.key === key ? stored : EMPTY;
  const update = useCallback((change: (feed: Feed) => Partial<Feed>) => setStored(current => {
    const feed = current.key === key ? current : { key, ...EMPTY };
    return { ...feed, ...change(feed) };
  }), [key]);

  // Sesi asli: hanya cuplikan untuk lonceng; halaman notifikasi memuat halamannya sendiri.
  // version dan onPage memuat ulang diam-diam, supaya lonceng dan halaman selalu sama.
  useEffect(() => {
    if (id == null) return;
    if (demo) {
      update(() => ({ items: scenario === "empty" ? [] : sampleFeed(id, roles), status: "ready" }));
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    fetchUnreadCount(signal).then(count => {
      if (!signal.aborted) update(() => ({ unread: count }));
    }).catch(() => undefined);
    fetchNotifications({ page: 1, perPage: PREVIEW_SIZE }, signal).then(feed => {
      if (!signal.aborted) update(() => ({ items: feed.items, status: "ready" }));
    }).catch(() => {
      if (!signal.aborted) update(feed => ({ status: feed.status === "ready" ? "ready" : "error" }));
    });
    return () => controller.abort();
  }, [id, roles, demo, scenario, version, onPage, update]);

  const refresh = () => setVersion(value => value + 1);

  async function read(item?: NotificationItem) {
    if (id == null || item?.read) return;
    const ids = item ? [item.id] : items.filter(n => !n.read).map(n => n.id);
    try {
      await markRead(id, ids, demo, item?.id);
      update(feed => ({
        items: feed.items.map(n => !item || n.id === item.id ? { ...n, read: true } : n),
        unread: item ? Math.max(0, feed.unread - 1) : 0,
      }));
      refresh();
    } catch {
      toast("Gagal menyimpan status baca. Silakan coba lagi.", "danger");
    }
  }

  async function download(jobId: number, path: string) {
    try {
      if (await downloadExport(jobId)) toast("Rekap berhasil diunduh", "success");
      else toast("Sedang diproses, coba lagi nanti", "info");
    } catch (error) {
      const code = isAxiosError(error) ? error.response?.status : undefined;
      // Pengguna yang sudah pindah halaman tidak ditarik kembali ke halaman rekap.
      if (code === 410 && window.location.pathname === path) await navigate(path, { replace: true, state: LINK_EXPIRED });
      else if (code === 410) toast(LINK_EXPIRED_TEXT, "warning");
      else if (code === 403) toast("Anda tidak memiliki akses untuk mengunduh file ini", "danger");
      else if (code === 404) toast("File export sudah tidak ada, silakan export ulang", "warning");
      else toast("File belum berhasil diunduh. Periksa koneksi, lalu coba lagi.", "danger");
    }
  }

  async function open(item: NotificationItem) {
    void read(item);
    if (!item.path) return;
    if (!canOpen(item.path, roles)) return toast("Halaman tujuan tidak tersedia untuk akun atau perangkat Anda", "warning");
    await navigate(item.path, { state: item.expired ? LINK_EXPIRED : item.state });
    if (item.jobId && !item.expired) await download(item.jobId, item.path);
  }

  const visibleStatus = scenario === "loading" || scenario === "error" ? scenario : status;
  return {
    items, demo, version, status: visibleStatus, read, open, refresh,
    unread: demo ? items.filter(item => !item.read).length : unread,
    retry: () => {
      if (scenario === "error") {
        const next = new URLSearchParams(params);
        next.delete("notif");
        setParams(next, { replace: true });
      }
      setAttempt(value => value + 1);
    },
  };
}

export const NotificationContext = createContext<ReturnType<typeof useNotificationFeed> | null>(null);

export function useNotifications() {
  const feed = useContext(NotificationContext);
  if (!feed) throw new Error("NotificationContext diperlukan");
  return feed;
}
