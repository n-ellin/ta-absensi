import { Navigate, type RouteObject } from "react-router-dom";
import { RoleGuard } from "@/core/routes/RoleGuard";
import { useHasRole } from "@/core/dummy/session";
import { MigrationPage } from "./MigrationPage";
import { HistoryPage } from "./HistoryPage";

function MigrationEntry() {
  const isWaka = useHasRole("waka_kurikulum");
  return <Navigate to={isWaka ? "/migrasi-tahun-ajaran" : "/riwayat-migrasi"} replace />;
}

const routes: RouteObject[] = [
  {
    element: <RoleGuard allow={["waka_kurikulum"]} />,
    children: [
      { path: "/migrasi-tahun-ajaran", element: <MigrationPage /> },
      { path: "/migrasi-tahun-ajaran/riwayat", element: <HistoryPage /> },
    ],
  },
  {
    element: <RoleGuard allow={["admin"]} />,
    children: [{ path: "/riwayat-migrasi", element: <HistoryPage /> }],
  },
  {
    element: <RoleGuard allow={["waka_kurikulum", "admin"]} />,
    children: [{ path: "/migrasi", element: <MigrationEntry /> }],
  },
];
export default routes;
