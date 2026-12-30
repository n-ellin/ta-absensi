import { Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import { PageSkeleton } from "@/components/ui/PageLoader";
import lazyWithRetry from "@/core/routes/lazyWithRetry";
import { RoleGuard } from "@/core/routes/RoleGuard";
import "./homeroom.css";

const Classroom = lazyWithRetry(() => import("./views/Classroom").then((m) => ({ default: m.Classroom })));
const Management = lazyWithRetry(() => import("./views/Management").then((m) => ({ default: m.Management })));

const withSuspense = (element: ReactElement) => (
  <Suspense fallback={<PageSkeleton />}>{element}</Suspense>
);

const routes: RouteObject[] = [
  {
    element: <RoleGuard allow={["admin", "waka_kurikulum", "waka_kesiswaan"]}
      message="Manajemen Wali Kelas hanya untuk Admin, Waka Kurikulum, dan Waka Kesiswaan." />,
    children: [{
      path: "/manajemen-wali-kelas",
      element: withSuspense(<Management />),
    }],
  },
  {
    element: <RoleGuard allow={["wali_kelas", "siswa", "siswa_inti"]}
      message="Pengelolaan kelas hanya untuk Wali Kelas. Akun Anda tidak memiliki menu ini." />,
    children: [
      { path: "/kelas", element: withSuspense(<Classroom />) },
      { path: "/kelas-saya", element: withSuspense(<Classroom />) },
    ],
  },
];
export default routes;
