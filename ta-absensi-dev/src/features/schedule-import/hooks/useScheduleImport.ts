import { useRef, useState } from "react";
import { getErrorCode, getErrorMessage } from "@/features/schedule/utils/error";
import {
  SESSION_TTL_MS, checkFile, commitImport, downloadTemplate, isSimulated, validateSchedule,
} from "../services/scheduleImportService";
import type { FileError, Step, ValidationResult } from "../types";

export type Busy = "download" | "validate" | "import" | null;

export function useScheduleImport() {
  const [step, setStep] = useState<Step>(0);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<FileError | null>(null);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [isEmpty, setEmpty] = useState(false);
  const [expired, setExpired] = useState(false);
  const [importStatus, setImportStatus] = useState<"success" | "failed" | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [downloadStatus, setDownloadStatus] = useState<"success" | "failed" | null>(null);

  const lock = useRef(false); // cegah double submit sebelum re-render
  const run = useRef(0); // hasil proses yang dibatalkan diabaikan
  const attempts = useRef({ download: 0, import: 0 });

  const exclusive = async (kind: Exclude<Busy, null>, task: (isCurrent: () => boolean) => Promise<void>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(kind);
    const id = run.current;
    try {
      await task(() => id === run.current);
    } finally {
      if (id === run.current) {
        lock.current = false;
        setBusy(null);
      }
    }
  };

  const clearValidation = () => {
    setResult(null);
    setEmpty(false);
    setExpired(false);
    setImportStatus(null);
  };

  const selectFile = (next: File | null) => {
    run.current++;
    lock.current = false;
    setBusy(null);
    setFile(next);
    setError(next ? checkFile(next) : null);
    clearValidation();
  };

  const validate = () =>
    exclusive("validate", async (isCurrent) => {
      if (!file) return;
      clearValidation();
      setError(null);
      try {
        const outcome = await validateSchedule(file);
        if (!isCurrent()) return;
        if (outcome.status === "ok") setResult(outcome.result);
        else if (outcome.status === "empty") setEmpty(true);
        else setError(outcome.error);
      } catch (err) {
        if (!isCurrent()) return;
        const message = getErrorMessage(err, "Validasi gagal diproses. Coba lagi.");
        const kind = getErrorCode(err) === "IMPORT_FILE_INVALID" ? "header" : "server";
        setError({ kind, alert: message, detail: message });
      }
    });

  const startImport = () =>
    exclusive("import", async (isCurrent) => {
      if (!result?.valid.length) return;
      const expire = () => {
        setResult(null);
        setImportStatus(null);
        setExpired(true);
        setStep(1);
      };
      if (isSimulated("expired") || Date.now() - result.validatedAt > SESSION_TTL_MS) return expire();
      try {
        await commitImport(++attempts.current.import);
        if (!isCurrent()) return;
        setImportStatus("success");
      } catch (err) {
        if (!isCurrent()) return;
        if (getErrorCode(err) === "IMPORT_NOT_VALIDATED") return expire();
        setImportStatus("failed");
      }
      setStep(2);
    });

  const download = () =>
    exclusive("download", async () => {
      setDownloadStatus(null);
      try {
        await downloadTemplate(++attempts.current.download);
        setDownloadStatus("success");
      } catch {
        setDownloadStatus("failed");
      }
    });

  const restart = (toStep: Step) => {
    selectFile(null);
    setStep(toStep);
  };

  return {
    step, setStep, file, error, result, isEmpty, expired, importStatus, busy, downloadStatus,
    setDownloadStatus, selectFile, validate, startImport, download, restart,
  };
}

export type ScheduleImport = ReturnType<typeof useScheduleImport>;
