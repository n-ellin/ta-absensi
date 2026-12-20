import { useState } from "react";
import { useParams } from "react-router-dom";
import { create } from "zustand";
import type { Role } from "@/core/dummy/session";
import { useAuthStore } from "@/core/store/authStore";
import { usePaged } from "@/features/master-data/components/common";
import type { Account } from "../types";
import { accounts } from "../data";

type Directory = {
  rows: Account[];
  save: (account: Account) => void;
  remove: (id: string) => void;
};

export const useAccounts = create<Directory>((set) => ({
  rows: accounts,
  save: (account) =>
    set(({ rows }) => ({
      rows: rows.some((a) => a.id === account.id)
        ? rows.map((a) => (a.id === account.id ? account : a))
        : [account, ...rows],
    })),
  remove: (id) =>
    set(({ rows }) => ({ rows: rows.filter((a) => a.id !== id) })),
}));

export function useAccount() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);
  const directory = useAccounts();
  const account = directory.rows.find((a) => a.id === id);
  const self =
    !!account &&
    (account.id === String(user?.id) || account.email === user?.email);
  const lastAdmin =
    !!account?.active &&
    account.roles.includes("admin") &&
    !directory.rows.some(
      (a) => a.id !== id && a.active && a.roles.includes("admin"),
    );
  return { ...directory, account, self, lastAdmin, id };
}

export function useAccountList() {
  const rows = useAccounts((s) => s.rows);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<Role[]>([]);
  const [status, setStatus] = useState("");
  const [archive, setArchive] = useState(false);
  const search = query.trim().toLowerCase();
  const filtered = rows.filter(
    (a) =>
      (archive || !a.archived) &&
      (!role.length || a.roles.some((r) => role.includes(r))) &&
      (!status || a.active === (status === "active")) &&
      (a.name + " " + a.email).toLowerCase().includes(search),
  );
  const paging = usePaged(
    filtered,
    JSON.stringify([query, role, status, archive]),
  );
  return {
    query,
    setQuery,
    role,
    setRole,
    status,
    setStatus,
    archive,
    setArchive,
    paging,
    total: filtered.length,
  };
}
