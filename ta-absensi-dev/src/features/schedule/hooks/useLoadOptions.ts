import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";

/** Muat pilihan filter; bila gagal, tampilkan pesan dengan tombol "Coba Lagi". */
export function useLoadOptions<T>(
  fetchOptions: () => Promise<T>,
  apply: (options: T) => void,
  enabled = true,
) {
  const toast = useToast((s) => s.show);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (!enabled) return;
    fetchOptions()
      .then(apply)
      .catch(() =>
        toast("Pilihan filter gagal dimuat.", "danger", { label: "Coba Lagi", onClick: retry }),
      );
  }, [fetchOptions, apply, enabled, attempt, toast, retry]);
}
