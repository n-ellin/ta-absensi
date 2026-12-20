import { Suspense, type ReactElement } from "react";
import { createBrowserRouter, Outlet } from "react-router-dom";
import lazyWithRetry from "./lazyWithRetry";
import ProtectedRoute from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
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
const DashboardPage = lazyWithRetry(
  () => import("@/features/dashboard/pages/DashboardPage"),
);
const ScheduleListPage = lazyWithRetry(
  () => import("@/features/schedule/pages/ScheduleListPage"),
);
const ImportSchedulePage = lazyWithRetry(
  () => import("@/features/schedule-import/pages/ImportSchedulePage"),
);
const WeeklyPatternPage = lazyWithRetry(
  () => import("@/features/schedule/pages/WeeklyPatternPage"),
);
const HolidayPage = lazyWithRetry(
  () => import("@/features/schedule/pages/HolidayPage"),
);
const TeachingSchedulePage = lazyWithRetry(
  () => import("@/features/schedule/pages/TeachingSchedulePage"),
);
const ActivityLogPage = lazyWithRetry(
  () => import("@/features/activity-log/pages/ActivityLogPage"),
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
          {
            element: <MainLayout />,
            children: [
              { index: true, element: withSuspense(<DashboardPage />) },
              {
                element: <RoleRoute permission="page.schedule.list" />,
                children: [
                  {
                    path: "jadwal/daftar",
                    element: withSuspense(<ScheduleListPage />),
                  },
                ],
              },
              {
                element: <RoleRoute permission="page.schedule.import" />,
                children: [
                  {
                    path: "jadwal/daftar/import",
                    element: withSuspense(<ImportSchedulePage />),
                  },
                ],
              },
              {
                element: <RoleRoute permission="page.schedule.pattern" />,
                children: [
                  {
                    path: "jadwal/pola-mingguan",
                    element: withSuspense(<WeeklyPatternPage />),
                  },
                ],
              },
              {
                element: <RoleRoute permission="page.schedule.holiday" />,
                children: [
                  {
                    path: "jadwal/hari-libur",
                    element: withSuspense(<HolidayPage />),
                  },
                ],
              },
              {
                element: <RoleRoute permission="page.schedule.teaching" />,
                children: [
                  {
                    path: "jadwal-mengajar",
                    element: withSuspense(<TeachingSchedulePage />),
                  },
                ],
              },
              {
                element: <RoleRoute permission="page.activityLog" />,
                children: [
                  {
                    path: "log-aktivitas",
                    element: withSuspense(<ActivityLogPage />),
                  },
                ],
              },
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
