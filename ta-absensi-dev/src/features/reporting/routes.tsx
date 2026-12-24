import { RoleGuard } from "@/core/routes/RoleGuard";
import type { Role } from "@/core/dummy/session";
import type { RouteObject } from "react-router-dom";

const journal = async () => ({
  Component: (await import("./Journals")).default,
});
const report = async () => ({ Component: (await import("./Reports")).default });
function page(path: string, roles: Role[], lazy: typeof journal, message?: string): RouteObject {
  return { element: <RoleGuard allow={roles} message={message} />, children: [{ path, lazy }] };
}
export default [
  page("/kelola-jurnal", ["admin"], journal, "Kelola jurnal hanya tersedia untuk Admin"),
  page("/rekap-jurnal", ["waka_kurikulum", "admin"], journal, "Anda hanya dapat membuka jurnal pada jadwal Anda sendiri atau jadwal yang Anda gantikan"),
  page("/jurnal-mengajar", ["guru_mapel"], journal, "Jurnal mengajar hanya tersedia untuk Guru Mata Pelajaran, Waka Kurikulum, dan Admin"),
  page("/rekap-terpadu", ["admin", "waka_kurikulum", "waka_kesiswaan"], report),
  page("/rekap", ["guru_mapel"], report),
  page("/rekap-kelas", ["wali_kelas"], report),
];
