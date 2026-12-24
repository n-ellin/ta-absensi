import { useCallback, useRef } from "react";
import { useToast } from "@/components/ui/Toast";
import { getErrorMessage } from "../utils/error";

/** Buka dialog ubah dengan data terbaru dari server (GET /:id), bukan salinan dari tabel. */
export function useOpenDetail<T extends { id: string }>(
  fetchDetail: (id: string) => Promise<T>,
  open: (item: T) => void,
) {
  const toast = useToast((s) => s.show);
  const latest = useRef("");
  return useCallback(
    async (row: Pick<T, "id">) => {
      latest.current = row.id;
      try {
        const item = await fetchDetail(row.id);
        if (latest.current === row.id) open(item);
      } catch (err) {
        toast(getErrorMessage(err, "Gagal memuat detail. Coba lagi."), "danger");
      }
    },
    [fetchDetail, open, toast],
  );
}
