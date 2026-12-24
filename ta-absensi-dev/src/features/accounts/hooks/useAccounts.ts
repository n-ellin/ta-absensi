import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { create } from "zustand";
import type { Role } from "@/core/session";
import { useAuthStore } from "@/core/store/authStore";
import { usePaged } from "@/features/master-data/components/common";
import type { Account } from "../types";
import { accounts } from "@/core/dummyData";
import { accountService } from "../services/accountService";
import { useRoles } from "./useRoles";

type Directory = {
  rows: Account[];
  loading: boolean;
  error: string | null;
  loadedForToken: string | null;
  fetchAll: (token: string | null) => Promise<void>;
  save: (account: Account) => void;
  remove: (id: string) => void;
  refresh: (id: string) => Promise<void>;
};

export const useAccounts = create<Directory>((set, get) => ({
  rows: accounts,
  loading: false,
  error: null,
  loadedForToken: null,
  fetchAll: async (token) => {
    const demo = !token || token.startsWith("dummy-token-");
    if (demo) {
      set({ rows: accounts, loading: false, error: null, loadedForToken: token });
      return;
    }
    if (get().loading) return;
    set({ loading: true, error: null });
    try {
      const rows: Account[] = [];
      for (let page = 1; ; page++) {
        const { items, meta } = await accountService.list({ page, limit: 100, include_archived: true });
        rows.push(...items);
        if (page >= (meta?.total_pages ?? 1)) break;
      }
      set({ rows, loading: false, error: null, loadedForToken: token });
    } catch {
      set({ loading: false, error: "Gagal memuat daftar akun" });
    }
  },
  save: (account) =>
    set(({ rows }) => ({
      rows: rows.some((a) => a.id === account.id)
        ? rows.map((a) => (a.id === account.id ? account : a))
        : [account, ...rows],
    })),
  remove: (id) =>
    set(({ rows }) => ({ rows: rows.filter((a) => a.id !== id) })),
  refresh: async (id) => {
    const token = useAuthStore.getState().token;
    // Daftar dimuat lebih dulu supaya tidak menimpa detail yang lebih baru.
    await Promise.all([
      useRoles.getState().load(),
      get().loadedForToken !== token && get().fetchAll(token),
    ]);
    try {
      get().save(await accountService.getById(id));
    } catch (err) {
      if (!isAxiosError(err) || err.response?.status !== 404) throw err;
      get().remove(id);
    }
  },
}));

export function useAccount() {
  const { id } = useParams();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const directory = useAccounts();
  useEffect(() => {
    if (directory.loadedForToken !== token) {
      void directory.fetchAll(token);
    }
  }, [token, directory.loadedForToken]);
  const account = directory.rows.find((a) => a.id === id);
  const self =
    !!account &&
    (account.id === String(user?.id) || account.email === user?.email);
  const lastAdmin =
    !!account?.active &&
    account.roles.includes("admin") &&
    !directory.rows.some(
      (a) => a.id !== id && a.active && !a.archived && a.roles.includes("admin"),
    );
  return { ...directory, account, self, lastAdmin, id };
}

export function useAccountList() {
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const rows = useAccounts((s) => s.rows);
  const storeLoading = useAccounts((s) => s.loading);
  const storeError = useAccounts((s) => s.error);
  const loadedForToken = useAccounts((s) => s.loadedForToken);
  const fetchAll = useAccounts((s) => s.fetchAll);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [role, setRole] = useState<Role[]>([]);
  const [status, setStatus] = useState("");
  const [archive, setArchive] = useState(false);
  const [page, setPage] = useState(1);
  const [serverRows, setServerRows] = useState<Account[]>([]);
  const [serverTotal, setServerTotal] = useState(0);
  const [serverPages, setServerPages] = useState(1);
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, role, status, archive]);

  useEffect(() => {
    if (demo) {
      if (loadedForToken !== token) void fetchAll(token);
      return;
    }
    let cancelled = false;
    setServerLoading(true);
    setServerError(null);
    accountService
      .list({
        page,
        limit: 10,
        q: debouncedQuery || undefined,
        role: role.length ? role : undefined,
        status: status || undefined,
        include_archived: archive,
      })
      .then(({ items, meta }) => {
        if (cancelled) return;
        setServerRows(items);
        setServerTotal(meta?.total ?? items.length);
        setServerPages(Math.max(1, meta?.total_pages ?? 1));
        setServerLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setServerLoading(false);
        setServerError("Gagal memuat daftar akun");
      });
    return () => {
      cancelled = true;
    };
  }, [demo, token, loadedForToken, fetchAll, page, debouncedQuery, role, status, archive, reloadKey]);

  const search = query.trim().toLowerCase();
  const filtered = demo
    ? rows.filter(
        (a) =>
          (archive || !a.archived) &&
          (!role.length || a.roles.some((r) => role.includes(r))) &&
          (!status || a.active === (status === "active")) &&
          (a.name + " " + a.email).toLowerCase().includes(search),
      )
    : serverRows;

  const demoPaging = usePaged(
    filtered,
    JSON.stringify([query, role, status, archive]),
  );

  const paging = demo
    ? demoPaging
    : {
        page,
        pages: serverPages,
        total: serverTotal,
        offset: (page - 1) * 10,
        slice: serverRows,
        setPage,
        go: setPage,
        perPage: 10,
      };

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
    total: demo ? filtered.length : serverTotal,
    loading: demo ? storeLoading : serverLoading,
    error: demo ? storeError : serverError,
    retry: () => {
      if (demo) void fetchAll(token);
      else setReloadKey((k) => k + 1);
    },
  };
}
