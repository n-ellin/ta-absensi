import type { RouteObject } from "react-router-dom";
import AppShell from "@/components/layout/AppShell";
import masterData from "@/features/master-data/routes";
import teacherAttendance from "@/features/teacher-attendance/routes";
import migration from "@/features/migration/routes";

// Halaman berlayout sidebar (data dummy, tanpa login) untuk Epic 3, 6, 10.
const appRoutes: RouteObject = {
  element: <AppShell />,
  children: [...masterData, ...teacherAttendance, ...migration],
};

export default appRoutes;
