import { Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import PageLoader from "@/components/ui/PageLoader";
import lazyWithRetry from "@/core/routes/lazyWithRetry";
import { RoleGuard } from "@/core/routes/RoleGuard";

const AttendanceChecklistPage = lazyWithRetry(
  () => import("./pages/AttendanceChecklistPage"),
);
const AttendanceListPage = lazyWithRetry(
  () => import("./pages/AttendanceListPage"),
);
const AttendanceRecapPage = lazyWithRetry(
  () => import("./pages/AttendanceRecapPage"),
);
const AlphaWarningsPage = lazyWithRetry(
  () => import("./pages/AlphaWarningsPage"),
);
const MyAttendancePage = lazyWithRetry(
  () => import("./pages/MyAttendancePage"),
);
const LeaveRequestSubmitPage = lazyWithRetry(
  () => import("./pages/LeaveRequestSubmitPage"),
);
const LeaveRequestStatusPage = lazyWithRetry(
  () => import("./pages/LeaveRequestStatusPage"),
);
const LeaveRequestReviewPage = lazyWithRetry(
  () => import("./pages/LeaveRequestReviewPage"),
);
const PermissionLetterPage = lazyWithRetry(
  () => import("./pages/PermissionLetterPage"),
);

const withSuspense = (element: ReactElement) => (
  <Suspense fallback={<PageLoader />}>{element}</Suspense>
);

const routes: RouteObject[] = [
  {
    element: <RoleGuard allow={["admin", "waka_kurikulum", "waka_kesiswaan", "wali_kelas"]} />,
    children: [{ path: "peringatan-alpha", element: withSuspense(<AlphaWarningsPage />) }],
  },
  {
    element: <RoleGuard allow={["guru_mapel", "wali_kelas"]} />,
    children: [
      {
        path: "attendance/checklist/:scheduleId",
        element: withSuspense(<AttendanceChecklistPage />),
      },
      {
        path: "absensi-kelas",
        element: withSuspense(<AttendanceListPage />),
      },
    ],
  },
  {
    element: (
      <RoleGuard allow={["admin", "waka_kurikulum", "waka_kesiswaan"]} />
    ),
    children: [
      {
        path: "absensi-siswa",
        element: withSuspense(<AttendanceListPage />),
      },
    ],
  },
  {
    element: (
      <RoleGuard
        allow={[
          "admin",
          "waka_kurikulum",
          "waka_kesiswaan",
          "guru_mapel",
          "wali_kelas",
        ]}
      />
    ),
    children: [
      {
        path: "attendance",
        element: withSuspense(<AttendanceListPage />),
      },
      {
        path: "attendance/recap",
        element: withSuspense(<AttendanceRecapPage />),
      },
    ],
  },
  {
    element: <RoleGuard allow={["siswa", "siswa_inti"]} />,
    children: [
      {
        path: "my-attendance",
        element: withSuspense(<MyAttendancePage />),
      },
      {
        path: "riwayat-absensi",
        element: withSuspense(<MyAttendancePage />),
      },
      {
        path: "leave-requests/new",
        element: withSuspense(<LeaveRequestSubmitPage />),
      },
      {
        path: "izin-sakit",
        element: withSuspense(<LeaveRequestSubmitPage />),
      },
      {
        path: "leave-requests/status",
        element: withSuspense(<LeaveRequestStatusPage />),
      },
    ],
  },
  {
    element: <RoleGuard allow={["wali_kelas"]} />,
    children: [
      {
        path: "leave-requests/review",
        element: withSuspense(<LeaveRequestReviewPage />),
      },
      {
        path: "tinjau-izin",
        element: withSuspense(<LeaveRequestReviewPage />),
      },
    ],
  },
  {
    element: (
      <RoleGuard
        allow={[
          "admin",
          "waka_kurikulum",
          "waka_kesiswaan",
          "guru_mapel",
          "wali_kelas",
          "siswa_inti",
        ]}
      />
    ),
    children: [
      {
        path: "permission-letters",
        element: withSuspense(<PermissionLetterPage />),
      },
    ],
  },
  {
    element: <RoleGuard allow={["siswa_inti"]} />,
    children: [
      {
        path: "unggah-surat",
        element: withSuspense(<PermissionLetterPage />),
      },
    ],
  },
];

export default routes;
