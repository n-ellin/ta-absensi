import type { Role } from "@/core/session";
import api from "@/core/api/api";
import { saveFile } from "@/features/reporting/shared";
import type { NotificationItem, NotificationKind } from "../types/notification";
import { destination, relativeTime } from "../utils/notification";
import { sampleNotifications } from "@/core/dummyData";

// Slicing Epic 12. Only demo sessions use the Figma sample feed.
const kinds: Record<string, NotificationKind> = {
  JOURNAL_REMINDER: "journal", ALPHA_WARNING: "alpha", SCHEDULE_TO_ACTIVITY: "activity",
  ACTIVITY_CANCELLED: "cancelled", LEAVE_REQUEST_APPROVED: "approved",
  LEAVE_REQUEST_REJECTED: "rejected", DISPENSATION_APPROVED: "dispensationApproved", DISPENSATION_REJECTED: "dispensationRejected", CLASS_INVITE: "joined", SISWA_INTI_ASSIGNED: "appointed",
  SISWA_INTI_REVOKED: "revoked", EXPORT_COMPLETED: "exportReady", EXPORT_FAILED: "exportFailed",
};

export interface NotificationQuery { page: number; perPage: number; unreadOnly?: boolean }

interface Metadata {
  job_id?: number; scope?: string; schedule_id?: number;
  school_activity_id?: number; leave_request_id?: number; date?: string;
}

/** Pengingat jurnal tidak membawa tanggal, tetapi server hanya mengirimnya pada hari jadwal itu (WIB). */
const jakartaDate = (iso: string) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });

/** State navigasi untuk membuka satu data; kosong kalau notifikasinya tidak membawa nomor data. */
function detailState(kind: NotificationKind | undefined, data: Metadata, createdAt: string) {
  if (kind === "journal" && data.schedule_id)
    return { isiJurnal: String(data.schedule_id), tanggal: jakartaDate(createdAt) };
  if ((kind === "activity" || kind === "cancelled") && data.school_activity_id && data.date)
    return { kegiatan: { id: data.school_activity_id, date: data.date, cancelled: kind === "cancelled" } };
  if ((kind === "approved" || kind === "rejected") && data.leave_request_id && data.date)
    return { pengajuan: { id: data.leave_request_id, date: data.date } };
}

interface FeedPage {
  items: {
    id: string; title: string; message: string; type: string; is_read: boolean; created_at: string;
    metadata?: Metadata | null;
  }[];
  pagination: { total: number; per_page: number };
}

export async function fetchNotifications({ page, perPage, unreadOnly }: NotificationQuery, signal: AbortSignal) {
  const response = await api.get<{ data: FeedPage }>("/notifications", {
    params: { page, per_page: perPage, unread_only: unreadOnly || undefined }, signal,
  });
  const { items, pagination } = response.data.data;
  return {
    items: (items ?? []).map((row): NotificationItem => {
      const kind = kinds[row.type] as NotificationKind | undefined;
      return {
        id: row.id, title: row.title, message: row.message, kind: kind ?? "activity", read: row.is_read,
        time: relativeTime((Date.now() - Date.parse(row.created_at)) / 60_000),
        path: kind && destination(kind, row.metadata?.scope),
        state: detailState(kind, row.metadata ?? {}, row.created_at),
        jobId: kind === "exportReady" ? row.metadata?.job_id : undefined,
      };
    }),
    total: pagination.total,
  };
}

export async function fetchUnreadCount(signal: AbortSignal) {
  const response = await api.get<{ data: { unread_count: number } }>("/notifications/unread-count", { signal });
  return response.data.data.unread_count;
}

export function sampleFeed(userId: number, roles: Role[]) {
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
    // 5xx diterima di sini supaya interceptor tidak memindahkan pengguna ke halaman error.
    const response = await api.patch(
      itemId ? `/notifications/${encodeURIComponent(itemId)}/read` : "/notifications/read-all",
      undefined,
      { validateStatus: status => (status >= 200 && status < 300) || status >= 500 },
    );
    if (response.status >= 500) throw new Error("Status baca gagal disimpan");
    return;
  }
  const key = "notifications:read:" + userId;
  const previous: string[] = JSON.parse(localStorage.getItem(key) ?? "[]");
  localStorage.setItem(key, JSON.stringify([...new Set([...previous, ...ids])]));
}

/** Unduh file export; `false` berarti file masih diproses. */
export async function downloadExport(jobId: number) {
  const response = await api.get<Blob>(`/reports/export/${jobId}/download`, { responseType: "blob" });
  if (response.status === 202) return false;
  saveFile(response.data, `Rekap_${jobId}.xlsx`);
  return true;
}
