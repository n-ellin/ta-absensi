import { useState } from "react";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { useAuthStore } from "@/core/store/authStore";
import { useSim } from "@/features/master-data/components/common";
import { accountService } from "../services/accountService";
import { base, isStudent } from "../types";
import { useAccount } from "./useAccounts";

export function useAccountForm() {
  const { rows, account, id, save } = useAccount();
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [sim, setSim] = useSim();
  const navigate = useNavigate();
  const toast = useToast();
  const [name, setName] = useState(account?.name ?? "");
  const [email, setEmail] = useState(account?.email ?? "");
  const [roles, setRoles] = useState(account?.roles ?? []);
  const [submitted, setSubmitted] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const address = email.trim().toLowerCase();
  const duplicate = rows.some(
    (a) => a.id !== id && a.email.toLowerCase() === address,
  );
  const errors = {
    name: !name.trim() ? "Nama lengkap wajib diisi" : "",
    email: !address
      ? "Surel wajib diisi"
      : !z.email().safeParse(address).success
        ? "Format surel tidak valid"
        : duplicate
          ? id
            ? "Surel sudah terdaftar. Gunakan surel lain"
            : "Surel sudah terdaftar"
          : "",
    roles: !roles.length ? "Pilih minimal 1 peran" : "",
  };
  const back = id ? base + "/" + id : base;
  const blocked =
    sim === "loading" ||
    sim === "stale" ||
    sim === "noaccount" ||
    !!(id && (!account || isStudent(account)));
  async function commit() {
    if (blocked || Object.values(errors).some(Boolean)) return;
    if (demo) {
      save({
        ...account,
        id: id ?? crypto.randomUUID(),
        name: name.trim(),
        email: address,
        roles,
        active: account?.active ?? true,
      });
    } else {
      try {
        const saved = id
          ? await accountService.update(id, {
              name: name.trim(),
              email: address,
              updated_at: account?.updatedAt,
            })
          : await accountService.create({
              name: name.trim(),
              email: address,
              roles,
            });
        save(saved);
      } catch {
        toast.show(
          id ? "Gagal memperbarui data akun" : "Gagal menambahkan akun",
          "danger",
        );
        return;
      }
    }
    toast.show(
      id ? "Data akun berhasil diperbarui" : "Akun berhasil ditambahkan",
    );
    navigate(back, { replace: true });
  }
  function submit() {
    setSubmitted(true);
    if (blocked || Object.values(errors).some(Boolean)) return;
    if (account && address !== account.email.toLowerCase()) setConfirm(true);
    else commit();
  }
  function reload() {
    setName(account?.name ?? "");
    setEmail(account?.email ?? "");
    setSubmitted(false);
    setSim("");
  }
  return {
    account,
    id,
    sim,
    name,
    setName,
    email,
    setEmail,
    roles,
    setRoles,
    errors: submitted ? errors : undefined,
    back,
    blocked,
    confirm,
    setConfirm,
    commit,
    submit,
    reload,
  };
}
