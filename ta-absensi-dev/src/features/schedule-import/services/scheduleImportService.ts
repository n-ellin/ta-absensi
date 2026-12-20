/**
 * Pemeriksaan file berjalan sungguhan di browser. Validasi isi baris dan penyimpanan
 * masih SIMULASI: ganti validateSchedule() dan commitImport() saat API tersedia.
 */
import type { FileError, FileErrorKind, ScheduleRow, ValidationResult } from "../types";
import { createHeaderWorkbook, readFirstSheet } from "./xlsx";

export const REQUIRED_HEADERS = [
  "Tanggal", "Jam_Mulai", "Jam_Selesai", "Nama_Kelas", "Kode_Mata_Pelajaran", "Email_Guru",
] as const;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const SESSION_TTL_MS = 10 * 60 * 1000;

/** Pemicu state error saat development, mis. ?simulate=download,import */
export type Scenario = "download" | "import" | "expired" | "year";
export const isSimulated = (scenario: Scenario) =>
  import.meta.env.DEV &&
  (new URLSearchParams(window.location.search).get("simulate") ?? "").split(",").includes(scenario);

const delay = (ms = 900) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const fileError = (kind: FileErrorKind, alert: string, detail = alert): FileError =>
  ({ kind, alert, detail });

/** Pemeriksaan sebelum parsing: ekstensi, kosong, ukuran. */
export function checkFile(file: File): FileError | null {
  if (!file.name.toLowerCase().endsWith(".xlsx"))
    return fileError("format", "Format file harus .xlsx", "Format file yang Anda pilih bukan .xlsx");
  if (file.size === 0) return fileError("empty", "File kosong. Pilih file yang berisi data.");
  if (file.size > MAX_FILE_BYTES) return fileError("size", "Ukuran file melebihi batas 5 MB.");
  return null;
}

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
function row(line: number, i: number, extra: Partial<ScheduleRow> = {}): ScheduleRow {
  const day = Math.floor(i / 24) % 6;
  return {
    line,
    date: `${DAYS[day]}, ${19 + day} Okt 2026`,
    time: i % 4 < 2 ? "07.00–08.30" : "08.30–10.00",
    className: ["X TKJ 1", "XI RPL 1", "X RPL 1", "XII RPL 1"][i % 4],
    subject: i % 2 ? "Matematika" : "Bahasa Indonesia",
    teacher: i % 2 ? "Bu Rina" : "Bu Yuni",
    reason: "",
    ...extra,
  };
}

function mockResult(): ValidationResult {
  const duplicate = "Sudah ada jadwal pada kelas, tanggal, dan jam ini";
  const skippedLines = [5, 31, 44, 58];
  const errors = [
    row(9, 2, { reason: "Mata pelajaran tidak ditemukan atau tidak aktif" }),
    row(17, 0, { date: "Sel, 20 Okt 2026", className: "XI TKJ 1", reason: "Jam mulai harus sebelum jam selesai" }),
    row(23, 3, { date: "Rab, 21 Okt 2026", reason: "Guru tidak ditemukan atau bukan akun guru mata pelajaran" }),
  ];
  const used = new Set([...skippedLines, ...errors.map((e) => e.line)]);
  const valid: ScheduleRow[] = [];
  for (let line = 2; valid.length < 118; line++) {
    if (!used.has(line)) valid.push(row(line, valid.length));
  }
  return {
    valid,
    skipped: skippedLines.map((line, i) => row(line, i + 1, { reason: duplicate })),
    errors,
    validatedAt: Date.now(),
  };
}

export type ValidationOutcome =
  | { status: "ok"; result: ValidationResult }
  | { status: "empty" }
  | { status: "error"; error: FileError };

export async function validateSchedule(file: File): Promise<ValidationOutcome> {
  const basic = checkFile(file);
  if (basic) return { status: "error", error: basic };
  await delay();

  let rows: string[][];
  try {
    rows = await readFirstSheet(await file.arrayBuffer());
  } catch {
    return {
      status: "error",
      error: fileError("unreadable", "File tidak dapat dibaca. Pastikan file tidak rusak atau terkunci."),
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
  return rows.length < 2 ? { status: "empty" } : { status: "ok", result: mockResult() };
}

/** Simulasi: tidak mengirim apa pun ke server. */
export async function commitImport(attempt: number): Promise<void> {
  await delay(1200);
  if (attempt === 1 && isSimulated("import")) throw new Error("Simulasi gagal impor");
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
  await delay(500);
  if (attempt === 1 && isSimulated("download")) throw new Error("Simulasi gagal unduh");
  saveBlob(createHeaderWorkbook(REQUIRED_HEADERS), "template_pola_jadwal_mingguan.xlsx");
}

export function downloadErrorList(rows: ScheduleRow[]) {
  const quote = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [["Baris", "Tanggal", "Kelas", "Alasan"], ...rows.map((r) => [r.line, r.date, r.className, r.reason])];
  const csv = "\ufeff" + lines.map((l) => l.map(quote).join(",")).join("\r\n");
  saveBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "daftar_error_jadwal.csv");
}
