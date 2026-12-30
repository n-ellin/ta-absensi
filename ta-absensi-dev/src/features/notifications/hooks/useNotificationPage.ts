import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { fetchNotifications } from "../services/notificationService";
import type { NotificationItem } from "../types/notification";
import { useNotifications } from "./useNotifications";

const PAGE_SIZE = 7;

interface Result { key: string; page: number; items: NotificationItem[]; total: number; failed?: boolean }

/** Daftar notifikasi: per halaman di web, "Muat Lebih Banyak" di HP. */
export function useNotificationPage() {
  const feed = useNotifications();
  const { demo, version } = feed;
  const navigate = useNavigate();
  const fromBell = !!useLocation().state?.fromBell;
  const phone = useMediaQuery("(max-width: 767.98px)");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  // Di HP daftar lama tetap tampil selama halaman berikutnya dimuat.
  const key = unreadOnly + "/" + (phone ? "all" : page);

  // version berubah setelah status baca tersimpan; daftar lama tetap tampil selama dimuat ulang.
  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    const { signal } = controller;
    const wanted = phone ? Array.from({ length: page }, (_, index) => index + 1) : [page];
    Promise.all(wanted.map(number => fetchNotifications({ page: number, perPage: PAGE_SIZE, unreadOnly }, signal))).then(pages => {
      if (signal.aborted) return;
      // Notifikasi baru bisa menggeser baris ke halaman berikutnya, jadi id yang sama dipakai sekali.
      const items = [...new Map(pages.flatMap(data => data.items).map(item => [item.id, item])).values()];
      if (!items.length && page > 1) setPage(page - 1);
      else setResult({ key, page, items, total: pages[0].total });
    }).catch(() => {
      if (!signal.aborted) setResult({ key, page, items: [], total: 0, failed: true });
    });
    return () => controller.abort();
  }, [demo, key, page, phone, unreadOnly, version, attempt]);

  const filtered = unreadOnly ? feed.items.filter(item => !item.read) : feed.items;
  const loaded = result?.key === key ? result : undefined;
  const total = demo ? filtered.length : result?.total ?? 0;
  const pages = Math.ceil(total / PAGE_SIZE);
  const current = demo ? Math.min(page, pages || 1) : page;
  const start = (current - 1) * PAGE_SIZE;

  return {
    phone, unreadOnly, page: current, pages, total, start,
    shown: Math.min(PAGE_SIZE, total - start),
    items: demo ? filtered.slice(phone ? 0 : start, start + PAGE_SIZE) : loaded?.items ?? [],
    status: demo ? feed.status : !loaded ? "loading" as const : loaded.failed ? "error" as const : "ready" as const,
    loadingMore: !demo && !!loaded && loaded.page !== page,
    setPage,
    filter: (value: boolean) => { setUnreadOnly(value); setPage(1); },
    retry: demo ? feed.retry : () => { setResult(undefined); setAttempt(value => value + 1); },
    back: () => fromBell ? navigate(-1) : navigate("/dashboard"),
  };
}
