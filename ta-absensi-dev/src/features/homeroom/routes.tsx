import type { RouteObject } from "react-router-dom";
import { RoleGuard } from "@/core/routes/RoleGuard";
import "./homeroom.css";

const classroom = async () => ({ Component: (await import("./views/Classroom")).Classroom });
const routes: RouteObject[] = [
  {
    element: <RoleGuard allow={["admin", "waka_kurikulum", "waka_kesiswaan"]} />,
    children: [{
      path: "/manajemen-wali-kelas",
      lazy: async () => ({ Component: (await import("./views/Management")).Management }),
    }],
  },
  {
    element: <RoleGuard allow={["wali_kelas", "siswa", "siswa_inti"]} />,
    children: [
      { path: "/kelas", lazy: classroom },
      { path: "/kelas-saya", lazy: classroom },
    ],
  },
];
export default routes;
