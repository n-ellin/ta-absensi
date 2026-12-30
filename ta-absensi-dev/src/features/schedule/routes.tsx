import { Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import { PageSkeleton } from "@/components/ui/PageLoader";
import { ROLES, type RoleCode } from "@/core/config/navigation";
import lazyWithRetry from "@/core/routes/lazyWithRetry";
import { RoleGuard } from "@/core/routes/RoleGuard";

const ScheduleListPage = lazyWithRetry(() => import("./pages/ScheduleListPage"));
const WeeklyPatternPage = lazyWithRetry(() => import("./pages/WeeklyPatternPage"));
const HolidayPage = lazyWithRetry(() => import("./pages/HolidayPage"));
const TeachingSchedulePage = lazyWithRetry(() => import("./pages/TeachingSchedulePage"));
const SchoolActivityPage = lazyWithRetry(() => import("./pages/SchoolActivityPage"));
const ActivityHistoryPage = lazyWithRetry(() => import("./pages/ActivityHistoryPage"));
const ActivityChecklistPage = lazyWithRetry(() => import("./pages/ActivityChecklistPage"));
const ImportSchedulePage = lazyWithRetry(
  () => import("@/features/schedule-import/pages/ImportSchedulePage"),
);

const withSuspense = (el: ReactElement) => (
  <Suspense fallback={<PageSkeleton />}>{el}</Suspense>
);

function guard(path: string, allow: RoleCode[], element: ReactElement, message?: string): RouteObject {
  return {
    element: <RoleGuard allow={allow} message={message} />,
    children: [{ path, element: withSuspense(element) }],
  };
}

const scheduleRoutes: RouteObject[] = [
  guard(
    "/jadwal/daftar",
    [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
    <ScheduleListPage />,
  ),
  guard(
    "/jadwal/daftar/import",
    [ROLES.ADMIN],
    <ImportSchedulePage />,
  ),
  guard(
    "/jadwal/pola-mingguan",
    [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
    <WeeklyPatternPage />,
  ),
  guard(
    "/jadwal/hari-libur",
    [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
    <HolidayPage />,
  ),
  guard(
    "/kegiatan-sekolah",
    [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN, ROLES.WALI_KELAS],
    <SchoolActivityPage />,
    "Absensi kegiatan sekolah hanya untuk Wali Kelas, Admin, dan Waka.",
  ),
  guard(
    "/kegiatan-sekolah/riwayat",
    [ROLES.WALI_KELAS],
    <ActivityHistoryPage />,
    "Riwayat kegiatan kelas hanya untuk Wali Kelas. Admin dan Waka memantau lewat Absensi Kegiatan.",
  ),
  guard(
    "/kegiatan-sekolah/:activityId/kelas/:classId",
    [ROLES.WALI_KELAS],
    <ActivityChecklistPage />,
    "Form ceklis absensi kegiatan hanya untuk Wali Kelas. Admin dan Waka memantau lewat Absensi Kegiatan.",
  ),
  guard("/jadwal-mengajar", [ROLES.GURU_MAPEL], <TeachingSchedulePage />),
  guard(
    "/jadwal-kelas",
    [ROLES.WALI_KELAS, ROLES.SISWA_INTI, ROLES.SISWA],
    <TeachingSchedulePage kelas />,
  ),
];

export default scheduleRoutes;
