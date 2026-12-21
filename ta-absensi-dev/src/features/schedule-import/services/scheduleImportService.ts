import api from "@/core/api/api";
import { buildDummyValidationResult } from "../data/dummy";
import type { FileError, FileErrorKind, ScheduleRow, ValidationResult } from "../types";
import { createHeaderWorkbook, readFirstSheet } from "./xlsx";

const USE_DUMMY = import.meta.env.VITE_USE_DUMMY === "true";

export const REQUIRED_HEADERS = [
  "Tanggal",
  "Jam_Mulai",
  "Jam_Selesai",
  "Nama_Kelas",
  "Kode_Mata_Pelajaran",
  "Email_Guru",
] as const;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const SESSION_TTL_MS = 10 * 60 * 1000;

/** Pemicu state error saat development, mis. ?simulate=download,import */
export type Scenario = "download" | "import" | "expired" | "year";
export const isSimulated = (scenario: Scenario) =>
  import.meta.env.DEV &&
  (new URLSearchParams(window.location.search).get("simulate") ?? "")
    .split(",")
    .includes(scenario);

const delay = (ms = 600) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const fileError = (kind: FileErrorKind, alert: string, detail = alert): FileError => ({
  kind,
  alert,
  detail,
});

let lastImportToken: string | null = null;

/** Pemeriksaan sebelum parsing: ekstensi, kosong, ukuran. */
export function checkFile(file: File): FileError | null {
  if (!file.name.toLowerCase().endsWith(".xlsx"))
    return fileError(
      "format",
      "Format file harus .xlsx",
      "Format file yang Anda pilih bukan .xlsx",
    );
  if (file.size === 0)
    return fileError("empty", "File kosong. Pilih file yang berisi data.");
  if (file.size > MAX_FILE_BYTES)
    return fileError("size", "Ukuran file melebihi batas 5 MB.");
  return null;
}

export type ValidationOutcome =
  | { status: "ok"; result: ValidationResult }
  | { status: "empty" }
  | { status: "error"; error: FileError };

interface BePreviewRow {
  row_number: number;
  day: string;
  start_time: string;
  end_time: string;
  class_name: string;
  subject_code: string;
  teacher_email: string;
  reason?: string;
  errors?: string[];
}

interface BePreviewResponse {
  data: {
    import_token: string;
    valid_rows: BePreviewRow[];
    skipped_rows: BePreviewRow[];
    error_rows: BePreviewRow[];
  };
}

function mapPreviewRow(r: BePreviewRow): ScheduleRow {
  return {
    line: r.row_number,
    date: r.day,
    time: `${r.start_time.slice(0, 5)}–${r.end_time.slice(0, 5)}`,
    className: r.class_name,
    subject: r.subject_code,
    teacher: r.teacher_email,
    reason: r.reason ?? (r.errors ?? []).join("; "),
  };
}

export async function validateSchedule(file: File): Promise<ValidationOutcome> {
  const basic = checkFile(file);
  if (basic) return { status: "error", error: basic };

  if (USE_DUMMY) {
    await delay();
    let rows: string[][];
    try {
      rows = await readFirstSheet(await file.arrayBuffer());
    } catch {
      return {
        status: "error",
        error: fileError(
          "unreadable",
          "File tidak dapat dibaca. Pastikan file tidak rusak atau terkunci.",
        ),
      };
    }

    const header = rows[0] ?? [];
    const missing = REQUIRED_HEADERS.filter((name) => !header.includes(name));
    if (missing.length) {
      return {
        status: "error",
        error: fileError(
          "header",
          "Format kolom tidak sesuai template. Unduh ulang template dan sesuaikan.",
          `Struktur kolom tidak valid: header ${missing.map((m) => `'${m}'`).join(", ")} tidak ditemukan`,
        ),
      };
    }
    return rows.length < 2
      ? { status: "empty" }
      : { status: "ok", result: buildDummyValidationResult() };
  }

  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<BePreviewResponse>(
    "/schedule-templates/import/preview",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  const payload = response.data.data;
  lastImportToken = payload.import_token;
  const total =
    (payload.valid_rows?.length ?? 0) +
    (payload.skipped_rows?.length ?? 0) +
    (payload.error_rows?.length ?? 0);

  if (total === 0) return { status: "empty" };

  return {
    status: "ok",
    result: {
      valid: (payload.valid_rows ?? []).map(mapPreviewRow),
      skipped: (payload.skipped_rows ?? []).map(mapPreviewRow),
      errors: (payload.error_rows ?? []).map(mapPreviewRow),
      validatedAt: Date.now(),
    },
  };
}

export async function commitImport(attempt: number): Promise<void> {
  if (USE_DUMMY) {
    await delay(900);
    if (attempt === 1 && isSimulated("import")) throw new Error("Simulasi gagal impor");
    return;
  }

  if (!lastImportToken) {
    throw new Error("Sesi validasi tidak ditemukan. Silakan validasi ulang file.");
  }

  const response = await api.post("/schedule-templates/import/confirm", {
    import_token: lastImportToken,
  });
  lastImportToken = null;
  return response.data;
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadTemplate(attempt: number): Promise<void> {
  if (USE_DUMMY) {
    await delay(400);
    if (attempt === 1 && isSimulated("download")) throw new Error("Simulasi gagal unduh");
    saveBlob(createHeaderWorkbook(REQUIRED_HEADERS), "template_pola_jadwal_mingguan.xlsx");
    return;
  }

  const response = await api.get("/schedule-templates/template", {
    responseType: "blob",
  });
  saveBlob(response.data as Blob, "template_pola_jadwal.xlsx");
}

export function downloadErrorList(rows: ScheduleRow[]) {
  const quote = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [
    ["Baris", "Tanggal", "Kelas", "Alasan"],
    ...rows.map((r) => [r.line, r.date, r.className, r.reason]),
  ];
  const csv = "\ufeff" + lines.map((l) => l.map(quote).join(",")).join("\r\n");
  saveBlob(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
    "daftar_error_jadwal.csv",
  );
}
