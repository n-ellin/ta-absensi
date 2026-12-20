import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import type { Assignment } from "../types/homeroom";

export function useAssignment() {
  const [dialog, setDialog] = useState<Assignment | null>(null);
  const show = useToast(s => s.show);
  async function save(id: string | null) {
    if (!dialog) return;
    try {
      await dialog.save(id);
      const action = !id ? "dicabut" : dialog.current ? "diubah" : "ditetapkan";
      show((dialog.position ?? "Wali Kelas") + " berhasil " + action + ".");
      setDialog(null);
    } catch (err) {
      show(err instanceof Error ? err.message : "Gagal menyimpan penugasan.", "danger");
    }
  }
  return { dialog, open: setDialog, close: () => setDialog(null), save };
}

export function matches(query: string, ...fields: string[]) {
  return fields.join(" ").toLowerCase().includes(query.trim().toLowerCase());
}
