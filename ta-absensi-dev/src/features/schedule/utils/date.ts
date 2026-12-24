import { USE_DUMMY } from "@/core/dummyFlags";

const shortDate = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const numericDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const longDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const fullDate = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "2026-10-12" → "Sen, 12 Okt 2026" (tanpa pergeseran zona waktu). */
export function toDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function formatDateLabel(value: string): string {
  return shortDate.format(toDate(value));
}

export function formatShortDate(value: string): string {
  return numericDate.format(toDate(value));
}

export function formatLongDate(value: string): string {
  return longDate.format(toDate(value));
}

/** "2026-10-12" → "Senin, 12 Oktober 2026" (header tanggal mobile). */
export function formatFullDate(value: string): string {
  return fullDate.format(toDate(value));
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function addDaysIso(iso: string, days: number): string {
  const date = toDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

export function mondayOfIso(iso: string): string {
  const date = toDate(iso);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return toIsoDate(date);
}

/** Data dummy hanya terisi pada minggu 12 Oktober 2026; API asli dibuka pada hari ini. */
export const INITIAL_DATE =
  USE_DUMMY ? "2026-10-12" : todayIso();

/** "07.00" → menit sejak tengah malam; null bila format salah. */
export function parseTime(value: string): number | null {
  const match = /^(\d{2})[.:](\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function timeRangeLabel(start: string, end: string): string {
  return `${start}–${end}`;
}
