import { lazy, Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import { PageSkeleton } from "@/components/ui/PageLoader";
import { ROLES } from "@/core/config/navigation";
import { RoleGuard } from "@/core/routes/RoleGuard";

const ActivityLogPage = lazy(() => import("./pages/ActivityLogPage"));

const withSuspense = (element: ReactElement) => (
  <Suspense fallback={<PageSkeleton />}>{element}</Suspense>
);

const activityLogRoutes: RouteObject[] = [
  {
    element: (
      <RoleGuard
        allow={[ROLES.ADMIN]}
        message="Hanya Admin yang dapat melihat Log Aktivitas."
      />
    ),
    children: [
      {
        path: "/log-aktivitas",
        element: withSuspense(<ActivityLogPage />),
      },
    ],
  },
];

export default activityLogRoutes;
