import { useCallback, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useData } from "@/features/reporting/shared";
import { HomeroomError, searchStaff } from "../services/homeroomService";
import type { Assignment, Candidate } from "../types/homeroom";

function savedMessage({ title, kelas, holder }: Assignment, pick: Candidate | null) {
  if (kelas) return pick ? `Wali Kelas berhasil ${holder ? "diubah" : "ditetapkan"}` : "Penugasan Wali Kelas berhasil dihapus";
  return pick
    ? `${pick.nama} ditetapkan sebagai ${title} dan telah diberi notifikasi`
    : `Posisi ${title} berhasil dicabut dari ${holder?.nama}`;
}

export function useAssignment() {
  const [dialog, setDialog] = useState<Assignment | null>(null);
  const show = useToast(s => s.show);
  async function save(pick: Candidate | null) {
    if (!dialog) return;
    try {
      await dialog.save(pick);
      show(savedMessage(dialog, pick));
    } catch (e) {
      // Galat lain tampil di dialog, supaya pilihan pengguna tidak hilang.
      if (!(e instanceof HomeroomError && e.outdated)) throw e;
      show(e.message, "danger");
      dialog.reload();
    }
    setDialog(null);
  }
  return { dialog, open: setDialog, close: () => setDialog(null), save };
}

/** Calon yang cocok dengan kata kunci: dari daftar yang diberikan, atau akun staf dari server. */
export function useCandidates(dialog: Assignment | null, query: string) {
  const q = query.trim();
  const load = useCallback(() => searchStaff(q), [q]);
  const staff = useData(load, !!dialog && !dialog.candidates && !!q);
  const found = dialog?.candidates ? dialog.candidates.filter(c => matches(q, c.nama, c.detail)) : staff.data;
  return { results: found?.filter(c => c.id !== dialog?.holder?.id), error: staff.error, retry: staff.retry };
}

export function matches(query: string, ...fields: string[]) {
  return fields.join(" ").toLowerCase().includes(query.trim().toLowerCase());
}
