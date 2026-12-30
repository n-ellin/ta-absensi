import { Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import { PageSkeleton } from "@/components/ui/PageLoader";
import ProtectedRoute from "./ProtectedRoute";
import lazyWithRetry from "./lazyWithRetry";
import masterData from "@/features/master-data/routes";
import teacherAttendance from "@/features/teacher-attendance/routes";
import studentAttendance from "@/features/student-attendance/routes";
import migration from "@/features/migration/routes";
import accounts from "@/features/accounts/routes";
import homeroom from "@/features/homeroom/routes";
import reporting from "@/features/reporting/routes";
import schedule from "@/features/schedule/routes";
import activityLog from "@/features/activity-log/routes";

const NotificationsView = lazyWithRetry(
  () => import("@/features/notifications/views/NotificationsView"),
);

const DashboardPage = lazyWithRetry(
  () => import("@/features/dashboard/pages/DashboardPage"),
);

const ProfilePage = lazyWithRetry(
  () => import("@/features/profile/pages/ProfilePage"),
);

const withSuspense = (element: ReactElement) => (
  <Suspense fallback={<PageSkeleton />}>{element}</Suspense>
);

// Semua halaman aplikasi berlayout sidebar, wajib login & dicek sesuai role user.
const appRoutes: RouteObject = {
  element: <ProtectedRoute />,
  children: [
    {
      element: <MainLayout />,
      children: [
        { path: "dashboard", element: withSuspense(<DashboardPage />) },
        { path: "notifikasi", element: withSuspense(<NotificationsView />) },
        { path: "profil", element: withSuspense(<ProfilePage />) },
        ...masterData,
        ...homeroom,
        ...reporting,
        ...schedule,
        ...activityLog,
        ...accounts,
        ...teacherAttendance,
        ...studentAttendance,
        ...migration,
      ],
    },
  ],
};

export default appRoutes;
