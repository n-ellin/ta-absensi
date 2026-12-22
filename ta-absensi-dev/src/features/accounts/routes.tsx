import type { RouteObject } from "react-router-dom";
import { RoleGuard } from "@/core/routes/RoleGuard";
import { DetailGate } from "@/features/master-data/components/common";
import { useAccounts } from "./hooks/useAccounts";
import { base } from "./types";
import "./accounts.css";

const form = async () => ({
  Component: (await import("./pages/AccountForm")).AccountForm,
});

const loadAccount = (id: string) => useAccounts.getState().refresh(id);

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
        lazy: async () => {
          const { AccountDetail } = await import("./pages/AccountDetail");
          return { element: <DetailGate load={loadAccount}><AccountDetail /></DetailGate> };
        },
      },
      {
        path: ":id/ubah",
        lazy: async () => {
          const { AccountForm } = await import("./pages/AccountForm");
          return { element: <DetailGate load={loadAccount}><AccountForm /></DetailGate> };
        },
      },
    ],
  },
];
export default routes;
