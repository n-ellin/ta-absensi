import { isAxiosError } from "axios";
import api from "@/core/api/api";
import { accountService } from "@/features/accounts/services/accountService";
import type { ActivityLogItem, ActorAccountStatus } from "../interface/activityLog";
import { activitySummary, formatTime, roleText, sentence, type Payload } from "../utils/describeActivity";

interface AuditRecord {
  id: number;
  actor_user_id: number | null;
  actor_name_snapshot: string;
  actor_role_snapshot: string | null;
  is_system_actor: boolean;
  created_at: string;
  event_code: string;
  epic_source: string;
  target_description: string;
  payload?: Payload | null;
}

export const categories: Record<string, string> = {
  akun_role: "Akun & Role", data_master: "Data Master", jadwal_kegiatan: "Jadwal, Hari Libur & Kegiatan",
  absensi_siswa: "Absensi Siswa", kehadiran_guru: "Kehadiran Guru", jurnal_mengajar: "Jurnal Mengajar",
  absensi_kegiatan: "Absensi Kegiatan Sekolah", kelas_wali_kelas: "Kelas & Wali Kelas", migrasi_tahun_ajaran: "Migrasi Tahun Ajaran", rekap_export: "Rekap & Export", notifikasi: "Notifikasi",
};

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("").toUpperCase();

function toItem(row: AuditRecord): ActivityLogItem {
  return {
    id: String(row.id),
    timestampDisplay: formatTime(row.created_at),
    timestampFullDisplay: formatTime(row.created_at, true),
    isoDate: new Date(row.created_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" }),
    type: categories[row.epic_source] ?? sentence(row.epic_source),
    summary: activitySummary(row.event_code, row.target_description, row.payload),
    actor: {
      id: row.is_system_actor ? "system" : String(row.actor_user_id ?? row.actor_name_snapshot),
      name: row.actor_name_snapshot,
      initials: initials(row.actor_name_snapshot),
      roleSnapshot: roleText(row.actor_role_snapshot),
      accountStatus: row.is_system_actor ? "system" : row.actor_user_id == null ? "deleted" : "unknown",
    },
    payload: row.payload ?? undefined,
  };
}

async function fetchPage(epic: string | undefined, page: number, limit: number, signal: AbortSignal) {
  const response = await api.get<{ data: { items: AuditRecord[] | null; meta: { total: number; total_pages: number } } }>(
    "/activity-logs", { params: { epic_source: epic, page, limit }, signal },
  );
  const { items, meta } = response.data.data;
  return { items: (items ?? []).map(toItem), meta };
}

export async function loadActivityLog(id: string) {
  const response = await api.get<{ data: AuditRecord }>(`/activity-logs/${id}`);
  return toItem(response.data.data);
}

/** Akun yang sudah dihapus dijawab 404 oleh server. */
export async function loadActorStatus(id: string): Promise<ActorAccountStatus> {
  try {
    return (await accountService.getById(id)).archived ? "archived" : "active";
  } catch (error) {
    return isAxiosError(error) && error.response?.status === 404 ? "deleted" : "unknown";
  }
}

export async function loadActivityPage(epic: string | undefined, page: number, limit: number, signal: AbortSignal) {
  const { items, meta } = await fetchPage(epic, page, limit, signal);
  return { items, total: meta.total };
}

/**
 * Dipakai saat filter pengguna/tanggal aktif, karena BE belum punya parameternya.
 * shortcut: menelusuri log terbaru sampai dateFrom, ganti saat BE menerima actor_user_id/date_from/date_to.
 */
export async function loadActivityLogs(epic: string | undefined, dateFrom: string, signal: AbortSignal) {
  const records = new Map<string, ActivityLogItem>();
  for (let page = 1; ; page++) {
    const { items, meta } = await fetchPage(epic, page, 100, signal);
    for (const item of items) records.set(item.id, item);
    const oldest = items[items.length - 1];
    if (!oldest || page >= meta.total_pages || (dateFrom && oldest.isoDate < dateFrom)) break;
  }
  return { items: [...records.values()], total: records.size };
}
