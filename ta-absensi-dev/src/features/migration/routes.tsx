import type { RouteObject } from "react-router-dom";
import { RoleGuard } from "@/core/routes/RoleGuard";
import { useDummySession } from "@/core/dummy/session";
import { MigrationPage } from "./MigrationPage";
import { HistorySection } from "./HistorySection";

function MigrationEntry() {
  const isWaka = useDummySession((s) => s.roles.includes("waka_kurikulum"));
  if (isWaka) return <MigrationPage />;
  return (
    <div>
      <h1 className="h4 fw-bold mb-0">Riwayat migrasi</h1>
      <p className="text-secondary small mb-3">
        Pindahkan semester atau naikkan kelas seluruh sekolah.
      </p>
      <HistorySection />
    </div>
  );
}

const routes: RouteObject[] = [
  {
    element: <RoleGuard allow={["waka_kurikulum", "admin"]} />,
    children: [{ path: "migrasi", element: <MigrationEntry /> }],
  },
];
export default routes;
