import type { RouteObject } from "react-router-dom";
import { RoleGuard } from "@/core/routes/RoleGuard";
import { base } from "./types";
import "./accounts.css";

const form = async () => ({
  Component: (await import("./pages/AccountForm")).AccountForm,
});

const routes: RouteObject[] = [
  {
    path: base,
    element: (
      <RoleGuard
        allow={["admin"]}
        message="Hanya Admin yang dapat mengakses Manajemen Akun."
      />
    ),
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("./pages/AccountList")).AccountList,
        }),
      },
      { path: "tambah", lazy: form },
      {
        path: ":id",
        lazy: async () => ({
          Component: (await import("./pages/AccountDetail")).AccountDetail,
        }),
      },
      { path: ":id/ubah", lazy: form },
    ],
  },
];
export default routes;
