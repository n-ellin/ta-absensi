import type { RouteObject } from "react-router-dom";
import { RoleGuard } from "@/core/routes/RoleGuard";
import AdminAttendancePage from "./pages/AdminAttendancePage";
import ScanPage from "./pages/ScanPage";
import BackupCodePage from "./pages/BackupCodePage";
import { HistoryPage } from "./pages/HistoryPage";
import { ConfirmPage } from "./pages/ConfirmPage";

const routes: RouteObject[] = [
  {
    element: <RoleGuard allow={["admin", "waka_kurikulum"]} message="Kehadiran guru hanya tersedia untuk Admin dan Waka Kurikulum." />,
    children: [{ path: "/kehadiran-guru", element: <AdminAttendancePage /> }],
  },
  {
    element: <RoleGuard allow={["guru_mapel"]} />,
    children: [
      { path: "/kehadiran", element: <ScanPage /> },
      { path: "/kehadiran-guru/scan", element: <ScanPage /> },
      { path: "/kehadiran-guru/kode-cadangan", element: <BackupCodePage /> },
      { path: "/kehadiran-guru/riwayat", element: <HistoryPage /> },
    ],
  },
  {
    element: <RoleGuard allow={["wali_kelas", "siswa_inti"]} />,
    children: [
      { path: "/generate-qr", element: <ConfirmPage /> },
      { path: "/kehadiran-guru/konfirmasi", element: <ConfirmPage /> },
    ],
  },
];

export default routes;
