import { Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import PageLoader from "@/components/ui/PageLoader";
import { PRD_REVISI } from "@/core/prdRevisi";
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
const DispensationSubmitPage = lazyWithRetry(
  () => import("./pages/DispensationSubmitPage"),
);

const DispensationHistoryPage = lazyWithRetry(
  () => import("./pages/DispensationHistoryPage"),
);
const LateAttendancePage = lazyWithRetry(
  () => import("./pages/LateAttendancePage"),
);
const DispensationReviewPage = lazyWithRetry(
  () => import("./pages/DispensationReviewPage"),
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
    element: <RoleGuard allow={["guru_mapel", "wali_kelas"]} message="Absensi Kelas dan form ceklis hanya untuk Guru dan Wali Kelas. Admin dapat mengubah absensi lewat halaman Absensi Siswa." />,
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
      <RoleGuard allow={["admin", "waka_kurikulum", "waka_kesiswaan"]} message="Absensi Siswa hanya untuk Admin dan Waka. Guru dan Wali Kelas memakai halaman Absensi Kelas." />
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
        message="Rekap dan daftar absensi tidak tersedia untuk Siswa. Lihat Riwayat Absensi untuk kehadiran Anda."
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
    element: <RoleGuard allow={["siswa", "siswa_inti"]} message="Halaman ini hanya untuk Siswa." />,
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
    element: <RoleGuard allow={["wali_kelas"]} message="Tinjau Pengajuan hanya untuk Wali Kelas." />,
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
          "siswa",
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
    element: <RoleGuard allow={["siswa_inti"]} message="Unggah Surat dan Ajukan Dispensasi hanya untuk Siswa Inti." />,
    children: [
      {
        path: "permission-letters/ajukan",
        element: withSuspense(<DispensationSubmitPage />),
      },
      {
        path: "unggah-surat",
        element: withSuspense(<PermissionLetterPage />),
      },
    ],
  },
  ...(PRD_REVISI
    ? [
        {
          element: <RoleGuard allow={["admin", "waka_kurikulum"]} message="Mencatat absensi yang sudah lewat 7 hari hanya untuk Admin dan Waka Kurikulum." />,
          children: [{ path: "absensi-siswa/catat/:scheduleId", element: withSuspense(<LateAttendancePage />) }],
        },
        {
          element: <RoleGuard allow={["wali_kelas"]} message="Tinjau Pengajuan hanya untuk Wali Kelas." />,
          children: [{ path: "tinjau-dispensasi", element: withSuspense(<DispensationReviewPage />) }],
        },
        {
          element: <RoleGuard allow={["admin", "waka_kurikulum", "waka_kesiswaan", "guru_mapel", "wali_kelas", "siswa_inti", "siswa"]} />,
          children: [{ path: "dispensasi", element: withSuspense(<DispensationHistoryPage />) }],
        },
      ]
    : []),
];

export default routes;
