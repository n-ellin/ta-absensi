import { useState } from "react";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { useAuthStore } from "@/core/store/authStore";
import { getErrorCode, getServerMessage } from "@/features/auth/utils/authError";
import { useSim } from "@/features/master-data/components/common";
import { accountService } from "../services/accountService";
import { base, isStudent } from "../types";
import { useAccount, useAccounts } from "./useAccounts";

/** Penolakan server saat simpan (02-07): sebab tampil sesuai Figma. */
type Rejection = { kind: "stale" | "notfound" | "other"; message: string };

export function useAccountForm() {
  const { rows, account, id, save, refresh } = useAccount();
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [sim, setSim] = useSim();
  const navigate = useNavigate();
  const toast = useToast();
  const [name, setNameRaw] = useState(account?.name ?? "");
  const [email, setEmailRaw] = useState(account?.email ?? "");
  const [roles, setRoles] = useState(account?.roles ?? []);
  const [submitted, setSubmitted] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [rejection, setRejection] = useState<Rejection | null>(null);
  const [emailError, setEmailError] = useState("");
  const [saving, setSaving] = useState(false);
  const address = email.trim().toLowerCase();
  const duplicate = rows.some(
    (a) => a.id !== id && a.email.toLowerCase() === address,
  );
  const errors = {
    name: !name.trim() ? "Nama lengkap wajib diisi" : "",
    email:
      emailError ||
      (!address
        ? "Surel wajib diisi"
        : !z.email().safeParse(address).success
          ? "Format surel tidak valid"
          : duplicate
            ? "Surel sudah terdaftar. Gunakan surel lain"
            : ""),
    roles: !roles.length ? "Pilih minimal 1 peran" : "",
  };
  const back = id ? base + "/" + id : base;
  const blocked =
    saving ||
    sim === "loading" ||
    sim === "stale" ||
    sim === "noaccount" ||
    !!rejection ||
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
      setSaving(true);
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
      } catch (err) {
        const code = getErrorCode(err);
        if (code === "STALE_DATA")
          setRejection({
            kind: "stale",
            message: getServerMessage(
              err,
              "Data telah berubah, muat ulang lalu coba lagi",
            ),
          });
        else if (code === "ACCOUNT_NOT_FOUND")
          setRejection({
            kind: "notfound",
            message: getServerMessage(err, "Akun tidak ditemukan"),
          });
        else if (code === "EMAIL_ALREADY_EXISTS")
          setEmailError(
            getServerMessage(err, "Surel sudah terdaftar. Gunakan surel lain"),
          );
        else
          setRejection({
            kind: "other",
            message: getServerMessage(
              err,
              id ? "Gagal memperbarui data akun" : "Gagal menambahkan akun",
            ),
          });
        return;
      } finally {
        setSaving(false);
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
  // Mengubah isian membuka kembali tombol Simpan; penolakan data berubah
  // dan akun hilang tetap sampai halaman dimuat ulang.
  function setName(value: string) {
    setNameRaw(value);
    setRejection((r) => (r?.kind === "other" ? null : r));
  }
  function setEmail(value: string) {
    setEmailRaw(value);
    setEmailError("");
    setRejection((r) => (r?.kind === "other" ? null : r));
  }
  async function reload() {
    setRejection(null);
    setEmailError("");
    setSubmitted(false);
    if (demo) {
      setSim("");
      return;
    }
    if (id) {
      try {
        await refresh(id);
      } catch {
        return;
      }
      const fresh = useAccounts.getState().rows.find((r) => r.id === id);
      if (fresh) {
        setNameRaw(fresh.name);
        setEmailRaw(fresh.email);
      }
    }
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
    rejection,
    back,
    blocked,
    saving: saving || sim === "loading",
    confirm,
    setConfirm,
    commit,
    submit,
    reload,
  };
}
