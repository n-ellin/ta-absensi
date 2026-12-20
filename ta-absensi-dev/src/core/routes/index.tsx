import { Suspense, type ReactElement } from "react";
import { createBrowserRouter, Outlet } from "react-router-dom";
import lazyWithRetry from "./lazyWithRetry";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import MainLayout from "@/components/layout/MainLayout";
import PageLoader from "@/components/ui/PageLoader";

const ErrorPage = lazyWithRetry(() =>
  import("@/features/errors/pages/ErrorPage").then((m) => ({
    default: m.ErrorPage,
  })),
);
const RegisterPage = lazyWithRetry(
  () => import("@/features/auth/pages/RegisterPage"),
);
const LoginPage = lazyWithRetry(
  () => import("@/features/auth/pages/LoginPage"),
);
const DashboardPage = lazyWithRetry(() =>
  import("@/features/dashboard/pages/DashboardPage").then((m) => ({
    default: (m as any).default ?? (m as any).DashboardPage,
  })),
);
const ForgotPasswordPage = lazyWithRetry(
  () => import("@/features/password/pages/ForgotPasswordPage"),
);
const VerifyOtpPage = lazyWithRetry(
  () => import("@/features/password/pages/VerifyOtpPage"),
);
const ResetPasswordPage = lazyWithRetry(
  () => import("@/features/password/pages/ResetPasswordPage"),
);
const AttendanceChecklistPage = lazyWithRetry(
  () => import("@/features/student-attendance/pages/AttendanceChecklistPage").then((m) => ({ default: (m as any).default ?? Object.values(m)[0] as any })),
);
const AttendanceListPage = lazyWithRetry(
  () => import("@/features/student-attendance/pages/AttendanceListPage").then((m) => ({ default: (m as any).default ?? Object.values(m)[0] as any })),
);
const AttendanceRecapPage = lazyWithRetry(
  () => import("@/features/student-attendance/pages/AttendanceRecapPage").then((m) => ({ default: (m as any).default ?? Object.values(m)[0] as any })),
);
const MyAttendancePage = lazyWithRetry(
  () => import("@/features/student-attendance/pages/MyAttendancePage").then((m) => ({ default: (m as any).default ?? Object.values(m)[0] as any })),
);
const LeaveRequestSubmitPage = lazyWithRetry(
  () => import("@/features/student-attendance/pages/LeaveRequestSubmitPage").then((m) => ({ default: (m as any).default ?? Object.values(m)[0] as any })),
);
const LeaveRequestStatusPage = lazyWithRetry(
  () => import("@/features/student-attendance/pages/LeaveRequestStatusPage").then((m) => ({ default: (m as any).default ?? Object.values(m)[0] as any })),
);
const LeaveRequestReviewPage = lazyWithRetry(
  () => import("@/features/student-attendance/pages/LeaveRequestReviewPage").then((m) => ({ default: (m as any).default ?? Object.values(m)[0] as any })),
);
const PermissionLetterPage = lazyWithRetry(
  () => import("@/features/student-attendance/pages/PermissionLetterPage").then((m) => ({ default: (m as any).default ?? Object.values(m)[0] as any })),
);

// Ganti Kata Sandi hanya untuk pengguna yang sudah login. Namun LoginForm
// belum mengisi authStore (TODO setAuth di useLogin), sehingga ProtectedRoute
// akan selalu mengarahkan ke /login. Karena itu guard hanya dilewati saat
// development agar route bisa diuji; build production memakai guard penuh.
const RequireAuth = () =>
  import.meta.env.DEV ? <Outlet /> : <ProtectedRoute />;

const withSuspense = (element: ReactElement) => (
  <Suspense fallback={<PageLoader />}>{element}</Suspense>
);

const router = createBrowserRouter([
  {
    // Menangkap error runtime/loader di semua child route sebagai 500
    errorElement: withSuspense(<ErrorPage code="500" />),
    children: [
      // Halaman yang butuh login
      {
        path: "/",
        element: <ProtectedRoute />,
        children: [
          { index: true, element: withSuspense(<DashboardPage />) },
          {
            path: "attendance/checklist/:scheduleId",
            element: <RoleRoute roles={["guru_mapel", "wali_kelas"]} />,
            children: [{ index: true, element: withSuspense(<AttendanceChecklistPage />) }],
          },
          {
            path: "attendance",
            element: <RoleRoute roles={["admin", "waka_kurikulum", "waka_kesiswaan", "guru_mapel", "wali_kelas"]} />,
            children: [{ index: true, element: withSuspense(<AttendanceListPage />) }],
          },
          {
            path: "attendance/recap",
            element: <RoleRoute roles={["admin", "waka_kurikulum", "waka_kesiswaan", "guru_mapel", "wali_kelas"]} />,
            children: [{ index: true, element: withSuspense(<AttendanceRecapPage />) }],
          },
          {
            path: "my-attendance",
            element: <RoleRoute roles={["siswa", "siswa_inti"]} />,
            children: [{ index: true, element: withSuspense(<MyAttendancePage />) }],
          },
          {
            path: "leave-requests/new",
            element: <RoleRoute roles={["siswa", "siswa_inti"]} />,
            children: [{ index: true, element: withSuspense(<LeaveRequestSubmitPage />) }],
          },
          {
            path: "leave-requests/status",
            element: <RoleRoute roles={["siswa", "siswa_inti"]} />,
            children: [{ index: true, element: withSuspense(<LeaveRequestStatusPage />) }],
          },
          {
            path: "leave-requests/review",
            element: <RoleRoute roles={["wali_kelas"]} />,
            children: [{ index: true, element: withSuspense(<LeaveRequestReviewPage />) }],
          },
          {
            path: "permission-letters",
            element: <RoleRoute roles={["admin", "waka_kurikulum", "waka_kesiswaan", "guru_mapel", "wali_kelas", "siswa_inti"]} />,
            children: [{ index: true, element: withSuspense(<PermissionLetterPage />) }],
          },
          {
            element: <MainLayout />,
            children: [
              { index: true, element: withSuspense(<DashboardPage />) },
            ],
          },
        ],
      },
      // Halaman auth tanpa login
      {
        path: "/login",
        element: withSuspense(<LoginPage />),
      },
      {
        path: "/register",
        element: withSuspense(<RegisterPage />),
      },
      {
        path: "/forgot-password",
        element: withSuspense(<ForgotPasswordPage />),
      },
      {
        path: "/forgot-password/verify",
        element: withSuspense(<VerifyOtpPage />),
      },
      {
        path: "/forgot-password/new-password",
        element: withSuspense(<ResetPasswordPage />),
      },
      {
        // Ganti Kata Sandi: halaman yang sama dengan Lupa Kata Sandi, hanya
        // beda pintu masuk (flow="change"). Nantinya tombol di Pengaturan Akun
        // cukup diarahkan ke /change-password.
        element: <RequireAuth />,
        children: [
          {
            path: "/change-password",
            element: withSuspense(<ForgotPasswordPage flow="change" />),
          },
          {
            path: "/change-password/verify",
            element: withSuspense(<VerifyOtpPage flow="change" />),
          },
          {
            path: "/change-password/new-password",
            element: withSuspense(<ResetPasswordPage flow="change" />),
          },
        ],
      },
      // Taruh route aplikasi lain di sini, di atas catch-all
      {
        path: "/error/:code",
        element: withSuspense(<ErrorPage />),
      },
      {
        path: "*",
        element: withSuspense(<ErrorPage code="404" />),
      },
    ],
  },
]);

export default router;


