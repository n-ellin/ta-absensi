import type { Role } from "@/core/dummy/session";
import api from "@/core/api/api";
import type { NotificationItem, NotificationKind } from "../types/notification";
import { sampleNotifications } from "./fixtures";

// Slicing Epic 12. Only demo sessions use the Figma sample feed.
const kinds: Record<string, NotificationKind> = {
  JOURNAL_REMINDER: "journal", ALPHA_WARNING: "alpha", SCHEDULE_TO_ACTIVITY: "activity",
  ACTIVITY_CANCELLED: "cancelled", LEAVE_REQUEST_APPROVED: "approved",
  LEAVE_REQUEST_REJECTED: "rejected", CLASS_INVITE: "joined", SISWA_INTI_ASSIGNED: "appointed",
  SISWA_INTI_REVOKED: "revoked", EXPORT_COMPLETED: "exportReady", EXPORT_FAILED: "exportFailed",
};

interface FeedPage {
  items: { id: string; title: string; message: string; type: string; is_read: boolean; created_at: string }[];
  pagination: { total: number; per_page: number };
}

export async function listNotifications(userId: number, roles: Role[], demo: boolean, signal: AbortSignal) {
  if (!demo) {
    const items = new Map<string, NotificationItem>();
    for (let page = 1; ; page++) {
      const response = await api.get<{ data: FeedPage }>("/notifications", {
        params: { page, per_page: 100 }, signal,
      });
      const batch = response.data?.data;
      if (!batch?.items?.length) break;
      for (const row of batch.items) {
        items.set(row.id, {
          id: row.id, title: row.title, message: row.message, kind: kinds[row.type] ?? "activity",
          read: row.is_read, time: new Date(row.created_at).toLocaleString("id-ID"),
        });
      }
      if (page * batch.pagination.per_page >= batch.pagination.total) break;
    }
    return [...items.values()];
  }
  const readIds = new Set<string>(
    JSON.parse(localStorage.getItem("notifications:read:" + userId) ?? "[]"),
  );
  return sampleNotifications(roles).map(item => ({
    ...item,
    read: item.read || readIds.has(item.id),
  }));
}

export async function markRead(userId: number, ids: string[], demo: boolean, itemId?: string) {
  if (!demo) {
    await api.patch(itemId ? `/notifications/${encodeURIComponent(itemId)}/read` : "/notifications/read-all");
    return;
  }
  const key = "notifications:read:" + userId;
  const previous: string[] = JSON.parse(localStorage.getItem(key) ?? "[]");
  localStorage.setItem(key, JSON.stringify([...new Set([...previous, ...ids])]));
}
