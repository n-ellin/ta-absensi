import { Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import { PageSkeleton } from "@/components/ui/PageLoader";
import { ROLES } from "@/core/config/navigation";
import lazyWithRetry from "@/core/routes/lazyWithRetry";
import { RoleGuard } from "@/core/routes/RoleGuard";

const ActivityLogPage = lazyWithRetry(() => import("./pages/ActivityLogPage"));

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
