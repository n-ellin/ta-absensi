import { useState } from "react";
import { getErrorCode, getErrorMessage } from "@/features/student-attendance/utils";
import type { AttRow } from "../data/dummy";
import { correctionSchema, type CorrectionForm } from "../schemas/correctionSchema";

export type ModalVariant =
  | "default" | "filled" | "error" | "loading" | "stale" | "notfound"
  | "locked" | "absent" | "invalid-combo" | "manual" | "manual-recorded";

type Failure = { kind: "stale" | "notfound" | "other"; message: string };

const STALE: Failure = { kind: "stale", message: "Data telah diubah pihak lain, muat ulang halaman" };
const RECORDED: Failure = { kind: "stale", message: "Kehadiran jadwal ini baru saja tercatat. Muat ulang halaman untuk melakukan koreksi." };
const INVALID_COMBO: Failure = { kind: "other", message: "Kombinasi status dan guru terkonfirmasi tidak valid" };
const NOT_FOUND: Failure = { kind: "notfound", message: "" };

const DEMO_FAILURE: Partial<Record<ModalVariant, Failure>> = {
  stale: STALE, "manual-recorded": RECORDED, "invalid-combo": INVALID_COMBO, notfound: NOT_FOUND,
};

const FAILURE_BY_CODE: Record<string, Failure> = {
  STALE_DATA: STALE,
  TEACHER_ATTENDANCE_ALREADY_RECORDED: RECORDED,
  TEACHER_ATTENDANCE_NOT_FOUND: NOT_FOUND,
};

function demoValues(variant: ModalVariant): CorrectionForm {
  if (["filled", "stale", "loading", "invalid-combo"].includes(variant))
    return { status: "Pengganti", sub: "Yusuf Hidayat", reason: "Bu Dewi izin sakit; kelas diisi Pak Yusuf sesuai konfirmasi Waka Kurikulum." };
  if (["locked", "manual", "manual-recorded"].includes(variant))
    return { status: "Hadir", sub: "", reason: "Kelas tanpa perangkat dan tanpa Siswa Inti; guru hadir sesuai jadwal." };
  if (variant === "absent")
    return { status: "Tidak Hadir", sub: "", reason: "Guru tidak hadir dan tidak ada pengganti sesuai laporan Waka Kurikulum." };
  return { status: variant === "error" ? "Pengganti" : "", sub: "", reason: "" };
}

export function useCorrectionForm({ row, variant, demo, onSave }: {
  row: AttRow;
  variant: ModalVariant;
  demo: boolean;
  onSave: (values: CorrectionForm) => Promise<void>;
}) {
  const [values, setValues] = useState<CorrectionForm>(() => (demo ? demoValues(variant) : { status: "", sub: "", reason: "" }));
  const [touched, setTouched] = useState(demo && variant === "error");
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure | null>((demo && DEMO_FAILURE[variant]) || null);

  const check = correctionSchema.safeParse(values);
  const errors = (field: keyof CorrectionForm) =>
    touched ? check.error?.issues.find((issue) => issue.path[0] === field)?.message : undefined;

  const submit = async () => {
    setTouched(true);
    if (!check.success) return;
    setSaving(true);
    setFailure(null);
    try {
      await onSave(check.data);
    } catch (error) {
      setFailure(FAILURE_BY_CODE[getErrorCode(error) ?? ""] ?? { kind: "other", message: getErrorMessage(error, "Gagal menyimpan kehadiran. Periksa koneksi, lalu coba lagi.") });
    } finally {
      setSaving(false);
    }
  };

  return {
    values, errors, submit, failure,
    manual: row.status === "Belum Tercatat",
    saving: saving || (demo && variant === "loading"),
    set: (patch: Partial<CorrectionForm>) => setValues((v) => ({ ...v, ...patch })),
  };
}
