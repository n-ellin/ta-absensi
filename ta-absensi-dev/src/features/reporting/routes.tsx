import { Suspense, type ReactElement } from "react";
import { PageSkeleton } from "@/components/ui/PageLoader";
import lazyWithRetry from "@/core/routes/lazyWithRetry";
import { RoleGuard } from "@/core/routes/RoleGuard";
import type { Role } from "@/core/session";
import type { RouteObject } from "react-router-dom";

const Journals = lazyWithRetry(() => import("./Journals"));
const Reports = lazyWithRetry(() => import("./Reports"));

function page(path: string, roles: Role[], element: ReactElement, message?: string): RouteObject {
  return { element: <RoleGuard allow={roles} message={message} />, children: [{ path, element: <Suspense fallback={<PageSkeleton />}>{element}</Suspense> }] };
}
export default [
  page("/kelola-jurnal", ["admin"], <Journals />, "Kelola jurnal hanya tersedia untuk Admin"),
  page("/rekap-jurnal", ["waka_kurikulum", "admin"], <Journals />, "Anda hanya dapat membuka jurnal pada jadwal Anda sendiri atau jadwal yang Anda gantikan"),
  page("/jurnal-mengajar", ["guru_mapel"], <Journals />, "Jurnal mengajar hanya tersedia untuk Guru Mata Pelajaran, Waka Kurikulum, dan Admin"),
  page("/rekap-terpadu", ["admin", "waka_kurikulum", "waka_kesiswaan"], <Reports />),
  page("/rekap", ["guru_mapel"], <Reports />),
  page("/rekap-kelas", ["wali_kelas"], <Reports />),
];
