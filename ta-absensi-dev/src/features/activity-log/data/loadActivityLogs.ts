import api from "@/core/api/api";
import type { ActivityLogItem } from "../interface/activityLog";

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
  payload?: Record<string, unknown>;
}

export const categories: Record<string, string> = {
  akun_role: "Akun & Role", data_master: "Data Master", jadwal_kegiatan: "Jadwal, Hari Libur & Kegiatan",
  absensi_siswa: "Absensi Siswa", kehadiran_guru: "Kehadiran Guru", jurnal_mengajar: "Jurnal Mengajar",
  absensi_kegiatan: "Absensi Kegiatan", kelas_wali_kelas: "Perwalian", migrasi_tahun_ajaran: "Migrasi Tahun Ajaran", rekap_export: "Rekap & Export", notifikasi: "Notifikasi",
};

function toItem(row: AuditRecord): ActivityLogItem {
  const date = new Date(row.created_at);
  const display = date.toLocaleString("id-ID");
  return {
    id: String(row.id),
    timestampDisplay: display,
    timestampFullDisplay: display,
    isoDate: date.toLocaleDateString("sv-SE"),
    type: categories[row.epic_source] ?? row.epic_source,
    summary: row.target_description || row.event_code,
    actor: {
      id: row.is_system_actor ? "system" : String(row.actor_user_id ?? row.actor_name_snapshot),
      name: row.actor_name_snapshot,
      initials: row.actor_name_snapshot.slice(0, 2),
      roleSnapshot: row.actor_role_snapshot ?? "—",
      accountStatus: row.is_system_actor ? "system" : "unknown",
    },
    details: [
      { label: "Peristiwa", value: row.event_code },
      ...Object.entries(row.payload ?? {}).map(([label, value]) => ({
        label, value: typeof value === "string" ? value : JSON.stringify(value),
      })),
    ],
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
