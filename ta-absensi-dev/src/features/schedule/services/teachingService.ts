/**
 * Mock data Jadwal Mengajar (guru mapel). Ganti dengan pemanggilan API nyata
 * saat backend tersedia; bentuk balikan sudah disusun sebagai kontrak awal (Q5).
 */
import type {
  TeachingCell,
  TeachingDay,
  TeachingSlot,
  TeachingWeek,
} from "../interface/schedule";
import { formatLongDate, toDate, toIsoDate } from "../utils/date";

const delay = (ms = 120) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Minggu acuan mock: minggu yang tampil persis seperti frame Figma E4-21
 * (Senin 12 Okt – Sabtu 17 Okt 2026). "Minggu Ini" selalu kembali ke sini.
 */
export const TEACHING_ANCHOR_WEEK = "2026-10-12";

const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const SLOTS: TeachingSlot[] = [
  { timeStart: "07.00", timeEnd: "08.30", timeLabel: "07.00–08.30" },
  { timeStart: "08.30", timeEnd: "10.00", timeLabel: "08.30–10.00" },
  { timeStart: "10.15", timeEnd: "11.45", timeLabel: "10.15–11.45" },
];

const KEGIATAN = "Class Meeting";

/** Matriks sel persis frame Figma E4-21: [slot][hari Sen..Sab]. */
const FIGMA_CELLS: TeachingCell[][] = [
  [
    { kind: "pelajaran", subject: "Matematika", className: "XII TKJ 1", jurnal: true },
    { kind: "pelajaran", subject: "Matematika", className: "X RPL 1" },
    { kind: "kegiatan", subject: KEGIATAN },
    { kind: "kosong" },
    { kind: "pelajaran", subject: "Matematika", className: "XI RPL 2" },
    { kind: "libur" },
  ],
  [
    { kind: "pelajaran", subject: "Matematika", className: "XI RPL 2" },
    { kind: "kosong" },
    { kind: "kegiatan", subject: KEGIATAN },
    { kind: "pelajaran", subject: "Matematika", className: "XII TKJ 1" },
    { kind: "kosong" },
    { kind: "kosong" },
  ],
  [
    { kind: "kosong" },
    { kind: "pelajaran", subject: "Matematika", className: "XII TKJ 1" },
    { kind: "pelajaran", subject: "Matematika", className: "X RPL 1" },
    { kind: "pelajaran", subject: "Matematika", className: "X RPL 1" },
    { kind: "pelajaran", subject: "Matematika", className: "XII TKJ 1" },
    { kind: "kosong" },
  ],
];

export function addDaysIso(iso: string, days: number): string {
  const date = toDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** Senin dari minggu yang memuat `iso`. */
export function mondayOfIso(iso: string): string {
  const date = toDate(iso);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return toIsoDate(date);
}

function buildDays(startIso: string, isAnchor: boolean): TeachingDay[] {
  return DAY_NAMES.map((weekday, index) => {
    const date = addDaysIso(startIso, index);
    const shortDate = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(toDate(date));
    return {
      date,
      shortLabel: `${weekday} ${shortDate}`,
      longLabel: `${weekday}, ${formatLongDate(date)}`,
      ...(isAnchor && index === 5 ? { holiday: "Hari Libur" } : {}),
    };
  });
}

function emptyCells(): TeachingCell[][] {
  return SLOTS.map(() => DAY_NAMES.map(() => ({ kind: "kosong" as const })));
}

export async function fetchTeachingWeek(startIso: string): Promise<TeachingWeek> {
  await delay();
  const isAnchor = startIso === TEACHING_ANCHOR_WEEK;
  return {
    startDate: startIso,
    days: buildDays(startIso, isAnchor),
    slots: SLOTS,
    cells: isAnchor ? FIGMA_CELLS : emptyCells(),
  };
}
