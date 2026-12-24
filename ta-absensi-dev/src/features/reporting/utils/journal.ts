import type { Entry } from "../journalData";

const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function formatJournalDate(iso: string, withWeekday = false): string {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  const short = `${d} ${MONTHS_ID[m - 1] ?? m} ${y}`;
  return withWeekday ? `${DAYS_ID[new Date(y, m - 1, d).getDay()]}, ${short}` : short;
}

/** "07.00–08.30" */
export const formatJournalTime = (entry: Entry) =>
  `${entry.start_time}–${entry.end_time}`.replace(/:/g, ".");

export type JournalStatus = "filled" | "pending" | "missed";

export const journalStatus = (entry: Entry): JournalStatus =>
  entry.journal ? "filled" : entry.status_label === "Belum Diisi" ? "pending" : "missed";

export function countJournals(entries: Entry[]) {
  const counts = { filled: 0, pending: 0, missed: 0 };
  for (const entry of entries) counts[journalStatus(entry)] += 1;
  const total = entries.length;
  return { ...counts, total, percent: total ? Math.round((100 * counts.filled) / total) : 0 };
}

export const STATUS_OPTIONS = [
  { value: "", label: "Semua" },
  { value: "true", label: "Terisi" },
  { value: "false", label: "Belum terisi" },
];
