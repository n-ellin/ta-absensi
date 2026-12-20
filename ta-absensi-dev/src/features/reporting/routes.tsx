import { RoleGuard } from "@/core/routes/RoleGuard";
import type { Role } from "@/core/dummy/session";
import type { RouteObject } from "react-router-dom";

const journal = async () => ({
  Component: (await import("./Journals")).default,
});
const report = async () => ({ Component: (await import("./Reports")).default });
function page(path: string, roles: Role[], lazy: typeof journal): RouteObject {
  return { element: <RoleGuard allow={roles} />, children: [{ path, lazy }] };
}
export default [
  page("/kelola-jurnal", ["admin"], journal),
  page("/rekap-jurnal", ["waka_kurikulum", "admin"], journal),
  page("/jurnal-mengajar", ["guru_mapel"], journal),
  page("/rekap-terpadu", ["admin", "waka_kurikulum", "waka_kesiswaan"], report),
  page("/rekap", ["guru_mapel"], report),
  page("/rekap-kelas", ["wali_kelas"], report),
];
