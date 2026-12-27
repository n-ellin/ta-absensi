import { Suspense, type ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import { PageSkeleton } from "@/components/ui/PageLoader";
import lazyWithRetry from "@/core/routes/lazyWithRetry";
import { RoleGuard } from "@/core/routes/RoleGuard";
import { DetailGate } from "@/features/master-data/components/common";
import { useAccounts } from "./hooks/useAccounts";
import { base } from "./types";
import "./accounts.css";

const AccountList = lazyWithRetry(() => import("./pages/AccountList").then((m) => ({ default: m.AccountList })));
const AccountDetail = lazyWithRetry(() => import("./pages/AccountDetail").then((m) => ({ default: m.AccountDetail })));
const AccountForm = lazyWithRetry(() => import("./pages/AccountForm").then((m) => ({ default: m.AccountForm })));

const withSuspense = (element: ReactElement) => (
  <Suspense fallback={<PageSkeleton />}>{element}</Suspense>
);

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
        element: withSuspense(<AccountList />),
      },
      { path: "tambah", element: withSuspense(<AccountForm />) },
      {
        path: ":id",
        element: withSuspense(<DetailGate load={loadAccount}><AccountDetail /></DetailGate>),
      },
      {
        path: ":id/ubah",
        element: withSuspense(<DetailGate load={loadAccount}><AccountForm /></DetailGate>),
      },
    ],
  },
];
export default routes;
