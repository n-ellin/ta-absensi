import { useCallback, useState } from "react";
import { getErrorCode, getErrorMessage } from "../utils/error";

/** Jalankan simpan/hapus dari modal: modal ditutup hanya bila berhasil, pesan gagal tetap tampil di modal. */
export function useModalAction(onDone: () => void, fallback: string) {
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<{ message: string; code?: string } | null>(null);

  const clearError = useCallback(() => setFailure(null), []);

  const run = async (task: () => Promise<unknown>) => {
    setSaving(true);
    setFailure(null);
    try {
      await task();
      onDone();
    } catch (err) {
      setFailure({ message: getErrorMessage(err, fallback), code: getErrorCode(err) });
    } finally {
      setSaving(false);
    }
  };

  return { saving, error: failure?.message, errorCode: failure?.code, run, clearError };
}
