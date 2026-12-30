import { hasAnyRole, NAVIGATION_GROUPS } from "@/core/config/navigation";
import type { NotificationKind } from "../types/notification";

// Alamat di link_url server tidak ada di frontend, jadi tujuan ditentukan dari jenis notifikasi.
const PATHS: Record<NotificationKind, string> = {
  journal: "/jurnal-mengajar",
  alpha: "/peringatan-alpha",
  activity: "/jadwal-kelas",
  cancelled: "/jadwal-kelas",
  approved: "/leave-requests/status",
  rejected: "/leave-requests/status",
  dispensationApproved: "/dispensasi",
  dispensationRejected: "/dispensasi",
  joined: "/kelas",
  appointed: "/kelas",
  revoked: "/kelas",
  exportReady: "/rekap-terpadu",
  exportFailed: "/rekap-terpadu",
};
const EXPORT_PATHS: Record<string, string> = { guru_self: "/rekap", wali_kelas_self: "/rekap-kelas" };

export function destination(kind: NotificationKind, exportScope?: string) {
  return (exportScope && EXPORT_PATHS[exportScope]) || PATHS[kind];
}

export function canOpen(path: string, roles: string[]) {
  return NAVIGATION_GROUPS.flatMap((group) => group.items).some(
    (entry) =>
      (entry.path === path || entry.activePaths?.includes(path)) &&
      hasAnyRole(roles, entry.roles),
  );
}

export function relativeTime(minutes: number) {
  if (minutes >= 1440) return Math.floor(minutes / 1440) + " hari lalu";
  if (minutes >= 60) return Math.floor(minutes / 60) + " jam lalu";
  return minutes >= 1 ? Math.floor(minutes) + " menit lalu" : "Baru saja";
}
