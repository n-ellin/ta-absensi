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

const categories: Record<string, string> = {
  akun_role: "Akun & Role", data_master: "Data Master", jadwal_kegiatan: "Jadwal, Hari Libur & Kegiatan",
  absensi_siswa: "Absensi Siswa", kehadiran_guru: "Kehadiran Guru", jurnal_mengajar: "Jurnal Mengajar",
  absensi_kegiatan: "Absensi Kegiatan", kelas_wali_kelas: "Perwalian", rekap_export: "Rekap & Export", notifikasi: "Notifikasi",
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

export async function loadActivityLogs(signal: AbortSignal) {
  const records = new Map<number, ActivityLogItem>();
  let page = 1;
  let pages: number;
  do {
    const response = await api.get<{ data: { items: AuditRecord[]; meta: { total_pages: number } } }>(
      "/activity-logs", { params: { page, limit: 100 }, signal },
    );
    for (const record of response.data.data.items ?? []) records.set(record.id, toItem(record));
    pages = response.data.data.meta.total_pages;
    page++;
  } while (page <= pages);
  return [...records.values()];
}
