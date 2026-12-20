import type { RouteObject } from "react-router-dom";
import { RoleGuard } from "@/core/routes/RoleGuard";
import { useHasRole } from "@/core/dummy/session";
import { MigrationPage } from "./MigrationPage";
import { HistorySection } from "./HistorySection";
import "./migration.css";

function MigrationHistoryOnly() {
  return (
    <div className="mg-page">
      <div>
        <h1 className="page-header__title">Riwayat Migrasi Tahun Ajaran</h1>
        <p className="page-header__subtitle">
          Catatan seluruh migrasi, hanya untuk dibaca.
        </p>
      </div>
      <HistorySection isAdminPage />
    </div>
  );
}

function MigrationEntry() {
  const isWaka = useHasRole("waka_kurikulum");
  return isWaka ? <MigrationPage /> : <MigrationHistoryOnly />;
}

const routes: RouteObject[] = [
  {
    element: <RoleGuard allow={["waka_kurikulum"]} />,
    children: [{ path: "/migrasi-tahun-ajaran", element: <MigrationPage /> }],
  },
  {
    element: <RoleGuard allow={["admin"]} />,
    children: [{ path: "/riwayat-migrasi", element: <MigrationHistoryOnly /> }],
  },
  {
    element: <RoleGuard allow={["waka_kurikulum", "admin"]} />,
    children: [{ path: "/migrasi", element: <MigrationEntry /> }],
  },
];
export default routes;
