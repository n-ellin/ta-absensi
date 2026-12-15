export interface ClassMapping {
  id: string;
  oldName: string;
  level: string;
  newName: string; // kosong = perlu nama manual
  status: "auto" | "merged" | "manual";
  students: number;
}

export const SEMESTER_STATUS = {
  year: "2026/2027",
  start: "13 Juli 2026",
  end: "30 Juni 2027",
};

export const LAST_MIGRATION = {
  s1: "1 Juli 2026 — Kenaikan Kelas",
  s2: "5 Januari 2027 — Transisi Semester",
};

export const COOLDOWN_TEXT = {
  s1: "Migrasi terakhir baru dijalankan 12 hari yang lalu pada 1 Juli 2026.",
  s2: "Migrasi terakhir baru dijalankan 12 hari yang lalu pada 5 Januari 2027.",
};

export const PROMOTION_SUMMARY = [
  { value: 812, label: "Siswa naik kelas" },
  { value: 398, label: "Siswa lulus (dinonaktifkan)" },
  { value: 4, label: "Tanpa kelas (dilewati)" },
  { value: 24, label: "Kelas baru dibuat" },
  { value: 36, label: "Kelas lama dinonaktifkan" },
];

export const CLASS_MAPPINGS: ClassMapping[] = [
  { id: "1", oldName: "X RPL 1", level: "XI", newName: "XI RPL 1", status: "auto", students: 36 },
  { id: "2", oldName: "XI RPL 1", level: "XII", newName: "XII RPL 1", status: "auto", students: 34 },
  { id: "3", oldName: "X TKJ 2", level: "XI", newName: "XI TKJ 2", status: "merged", students: 35 },
  { id: "4", oldName: "X Industri A", level: "XI", newName: "", status: "manual", students: 32 },
];

export const EFFECTS = [
  "Seluruh kelas tahun ajaran lama dinonaktifkan, data historis tetap utuh.",
  "Role Wali Kelas lama dicabut dan Siswa Inti direset.",
  "Data kelas siswa lulus tetap disimpan.",
];

export interface HistoryRow {
  id: string;
  at: string;
  type: "Kenaikan Kelas" | "Transisi Semester";
  period: string;
  promoted: number;
  graduated: number;
  newClasses: number;
  note: boolean;
  actor: string;
}

export const HISTORY: HistoryRow[] = [
  {
    id: "h1",
    at: "1 Jul 2027, 08.15",
    type: "Kenaikan Kelas",
    period: "2026/2027 (Sem 2) → 2027/2028 (Sem 1)",
    promoted: 812,
    graduated: 398,
    newClasses: 24,
    note: true,
    actor: "Hendra Wijaya",
  },
  {
    id: "h2",
    at: "5 Jan 2027, 09.02",
    type: "Transisi Semester",
    period: "2026/2027 (Sem 1 → Sem 2)",
    promoted: 0,
    graduated: 0,
    newClasses: 0,
    note: false,
    actor: "Hendra Wijaya",
  },
];

export const HISTORY_DETAIL = {
  title: "Kenaikan Kelas, 1 Juli 2027 oleh Hendra Wijaya",
  stats: [
    "Siswa naik kelas: 812",
    "Siswa lulus: 398",
    "Kelas baru dibuat: 24",
    "Kelas lama dinonaktifkan: 36",
    "Role Wali Kelas dicabut: 36",
    "Siswa Inti direset: 108",
  ],
  notes: [
    "Dilewati karena sudah dibuat manual: XI TKJ 2.",
    "Nama diisi manual: XI Industri A.",
    "Pengaman cooldown dilewati: tidak.",
  ],
};
