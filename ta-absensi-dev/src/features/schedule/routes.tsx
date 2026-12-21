import { lazy, Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import { PageSkeleton } from "@/components/ui/PageLoader";
import { ROLES, type RoleCode } from "@/core/config/navigation";
import { RoleGuard } from "@/core/routes/RoleGuard";

const ScheduleListPage = lazy(() => import("./pages/ScheduleListPage"));
const WeeklyPatternPage = lazy(() => import("./pages/WeeklyPatternPage"));
const HolidayPage = lazy(() => import("./pages/HolidayPage"));
const TeachingSchedulePage = lazy(() => import("./pages/TeachingSchedulePage"));
const SchoolActivityPage = lazy(() => import("./pages/SchoolActivityPage"));
const ImportSchedulePage = lazy(
  () => import("@/features/schedule-import/pages/ImportSchedulePage"),
);

const withSuspense = (el: ReactElement) => (
  <Suspense fallback={<PageSkeleton />}>{el}</Suspense>
);

function guard(path: string, allow: RoleCode[], element: ReactElement): RouteObject {
  return {
    element: <RoleGuard allow={allow} />,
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
    [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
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
  ),
  guard("/jadwal-mengajar", [ROLES.GURU_MAPEL], <TeachingSchedulePage />),
  guard(
    "/jadwal-kelas",
    [ROLES.WALI_KELAS, ROLES.SISWA_INTI, ROLES.SISWA],
    <TeachingSchedulePage />,
  ),
];

export default scheduleRoutes;
