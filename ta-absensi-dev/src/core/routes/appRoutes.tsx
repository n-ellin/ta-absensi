import { Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import PageLoader from "@/components/ui/PageLoader";
import ProtectedRoute from "./ProtectedRoute";
import lazyWithRetry from "./lazyWithRetry";
import masterData from "@/features/master-data/routes";
import teacherAttendance from "@/features/teacher-attendance/routes";
import migration from "@/features/migration/routes";

const DashboardPage = lazyWithRetry(
  () => import("@/features/dashboard/pages/DashboardPage"),
);

const withSuspense = (element: ReactElement) => (
  <Suspense fallback={<PageLoader />}>{element}</Suspense>
);

// Semua halaman aplikasi berlayout sidebar, wajib login & dicek sesuai role user.
const appRoutes: RouteObject = {
  path: "/",
  element: <ProtectedRoute />,
  children: [
    {
      element: <MainLayout />,
      children: [
        { index: true, element: withSuspense(<DashboardPage />) },
        ...masterData,
        ...teacherAttendance,
        ...migration,
      ],
    },
  ],
};

export default appRoutes;
