import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { useSim } from "@/features/master-data/components/common";
import {
  base,
  isStudent,
  staffRoles,
  type Account,
  type AccountAction,
} from "../types";
import { useAccount } from "./useAccounts";

export function useAccountActions(
  a: Account,
  action: AccountAction,
  onClose: () => void,
) {
  const { account, self, lastAdmin, save, remove } = useAccount();
  const [sim] = useSim();
  const navigate = useNavigate();
  const toast = useToast();
  const [reason, setReason] = useState("");
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState(
    a.roles.filter((r) => staffRoles.includes(r)),
  );
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const student = isStudent(a);
  const revoked = a.roles.filter(
    (r) => staffRoles.includes(r) && !roles.includes(r),
  );
  function submit() {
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
      if (!roles.length) return setError("Akun harus memiliki minimal 1 peran");
      if (revoked.length && !confirm) return setConfirm(true);
      save({
        ...a,
        roles: [...roles, ...a.roles.filter((r) => !staffRoles.includes(r))],
      });
      toast.show("Peran akun berhasil diperbarui");
    } else if (action === "status") {
      if (a.active && !reason) return setError("Alasan wajib dipilih");
      save({
        ...a,
        active: !a.active,
        archived: false,
        reason: a.active ? reason : undefined,
        since: a.active
          ? new Date().toLocaleDateString("id-ID", { dateStyle: "long" })
          : undefined,
      });
      toast.show(
        a.active
          ? "Akun berhasil dinonaktifkan"
          : "Akun berhasil diaktifkan kembali",
      );
    } else {
      if (student || email !== a.email) return;
      if (a.history)
        return setError("Akun ini memiliki riwayat dan tidak dapat dihapus.");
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
    setError,
    revoked,
    submit,
  };
}
