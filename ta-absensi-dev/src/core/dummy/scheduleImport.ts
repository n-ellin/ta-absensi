import type { ScheduleRow, ValidationResult } from "@/features/schedule-import/types";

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

export function buildDummyValidationResult(): ValidationResult {
  const duplicate = "Sudah ada jadwal pada kelas, tanggal, dan jam ini";
  const skippedLines = [5, 31, 44, 58];
  const errors = [
    row(9, 2, { reason: "Mata pelajaran tidak ditemukan atau tidak aktif" }),
    row(17, 0, {
      date: "Sel, 20 Okt 2026",
      className: "XI TKJ 1",
      reason: "Jam mulai harus sebelum jam selesai",
    }),
    row(23, 3, {
      date: "Rab, 21 Okt 2026",
      reason: "Guru tidak ditemukan atau bukan akun guru mata pelajaran",
    }),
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
