import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import type { Role } from "@/core/dummy/session";
import { useAuthStore } from "@/core/store/authStore";
import { getServerMessage } from "@/features/auth/utils/authError";
import { useSim } from "@/features/master-data/components/common";
import { accountService } from "../services/accountService";
import {
  base,
  isStudent,
  type Account,
  type AccountAction,
} from "../types";
import { useAccount } from "./useAccounts";
import { isAssignable } from "./useRoles";

const REASON_REQUIRED = "Alasan wajib dipilih";
const ROLE_REQUIRED = "Akun harus memiliki minimal 1 peran";

export function useAccountActions(
  a: Account,
  action: AccountAction,
  onClose: () => void,
) {
  const { account, self, lastAdmin, save, remove } = useAccount();
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [sim] = useSim();
  const navigate = useNavigate();
  const toast = useToast();
  const [reason, setReasonState] = useState("");
  const [email, setEmailState] = useState("");
  const [roles, setRolesState] = useState(
    a.roles.filter(isAssignable),
  );
  const [confirm, setConfirm] = useState(false);
  const [error, setErrorRaw] = useState("");
  // Setelah server menolak, tombol aksi di dialog dinonaktifkan (02-34, 02-39).
  const [rejected, setRejected] = useState(false);
  const [saving, setSaving] = useState(false);
  const student = isStudent(a);
  const revoked = a.roles.filter(
    (r) => isAssignable(r) && !roles.includes(r),
  );
  function setError(value: string) {
    setErrorRaw(value);
  }
  function setReason(value: string) {
    setReasonState(value);
    setRejected(false);
  }
  function setEmail(value: string) {
    setEmailState(value);
    setRejected(false);
  }
  function setRoles(value: Role[]) {
    setRolesState(value);
    setRejected(false);
  }
  async function submit() {
    if (saving) return;
    setSaving(true);
    try {
      await perform();
    } finally {
      setSaving(false);
    }
  }
  async function perform() {
    if (!account || sim === "noaccount")
      return setError("Akun ini sudah dihapus");
    if (action === "status" && (sim === "stale" || account.active !== a.active))
      return setError(
        a.active
          ? "Status akun sudah berubah, muat ulang halaman"
          : "Akun sudah aktif.",
      );
    if (lastAdmin && (action !== "roles" || revoked.includes("admin")))
      return setError("Sistem harus memiliki minimal 1 Admin aktif");
    if (self && (action !== "roles" || revoked.includes("admin")))
      return setError("Tidak dapat melakukan aksi ini pada akun sendiri");
    if (action === "roles") {
      if (student) return;
      if (a.scheduled && revoked.includes("guru_mapel"))
        return setError(
          "Peran Guru Mata Pelajaran tidak dapat dicabut karena masih memiliki jadwal mengajar aktif. Alihkan atau selesaikan penugasannya di Jadwal Mengajar terlebih dahulu.",
        );
      if (!roles.length) return setError(ROLE_REQUIRED);
      if (revoked.length && !confirm) return setConfirm(true);
      const nextRoles = [...roles, ...a.roles.filter((r) => !isAssignable(r))];
      if (demo) {
        save({ ...a, roles: nextRoles });
      } else {
        try {
          const updated = await accountService.updateRoles(a.id, nextRoles);
          save(updated);
        } catch (err) {
          setRejected(true);
          return setError(
            getServerMessage(err, "Gagal memperbarui peran akun"),
          );
        }
      }
      toast.show("Peran akun berhasil diperbarui");
    } else if (action === "status") {
      if (a.active && !reason) return setError(REASON_REQUIRED);
      if (demo) {
        save({
          ...a,
          active: !a.active,
          archived: false,
          reason: a.active ? reason : undefined,
          since: a.active
            ? new Date().toLocaleDateString("id-ID", { dateStyle: "long" })
            : undefined,
        });
      } else {
        try {
          const updated = await accountService.updateStatus(a.id, {
            is_active: !a.active,
            inactive_reason: a.active ? reason : undefined,
            deactivation_reason: a.active ? reason : undefined,
          });
          save(updated);
        } catch (err) {
          setRejected(true);
          return setError(
            getServerMessage(err, "Gagal memperbarui status akun"),
          );
        }
      }
      toast.show(
        a.active
          ? "Akun berhasil dinonaktifkan"
          : "Akun berhasil diaktifkan kembali",
      );
    } else {
      if (student || email !== a.email) return;
      if (a.history)
        return setError("Akun ini memiliki riwayat dan tidak dapat dihapus.");
      if (!demo) {
        try {
          await accountService.remove(a.id);
        } catch (err) {
          setRejected(true);
          return setError(getServerMessage(err, "Gagal menghapus akun"));
        }
      }
      remove(a.id);
      toast.show("Akun berhasil dihapus");
      navigate(base, { replace: true });
    }
    onClose();
  }
  return {
    self,
    student,
    reason,
    setReason,
    email,
    setEmail,
    roles,
    setRoles,
    confirm,
    setConfirm,
    error,
    rejected,
    saving,
    reasonError: error === REASON_REQUIRED ? error : undefined,
    rolesError: error === ROLE_REQUIRED ? error : undefined,
    setError,
    revoked,
    submit,
  };
}
