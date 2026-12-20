// Data DUMMY Epic 6 (tanpa API).
export type AttStatus = "Hadir" | "Pengganti" | "Tidak Hadir" | "Belum Tercatat";

export interface AttRow {
  id: number;
  date: string;
  time: string;
  cls: string;
  scheduled: string;
  confirmed: string; // "-" bila kosong
  subject: string;
  status: AttStatus;
  note: string; // "-" bila kosong
  selfConfirm?: boolean;
  method?: string;
  confirmedAt?: string;
  qrBy?: string;
}

export const ATT_ROWS: AttRow[] = [
  { id: 1, date: "8 Des 2026", time: "07.00–08.30", cls: "X TKJ 1", scheduled: "Bambang Susilo", confirmed: "-", subject: "Pemrograman Web", status: "Belum Tercatat", note: "-" },
  { id: 2, date: "7 Des 2026", time: "07.00–08.30", cls: "XI RPL 1", scheduled: "Rina Marlina", confirmed: "Rina Marlina", subject: "Pemrograman Web", status: "Hadir", note: "-", method: "Scan QR", confirmedAt: "7 Des 2026, 07.02", qrBy: "Ahmad Fauzi (Siswa Inti, XI RPL 1)" },
  { id: 3, date: "7 Des 2026", time: "07.00–08.30", cls: "XI TKJ 1", scheduled: "Agus Setiawan", confirmed: "Yusuf Hidayat", subject: "Basis Data", status: "Pengganti", note: "Sakit, kelas diisi Pak Yusuf", method: "Scan QR", confirmedAt: "7 Des 2026, 07.04", qrBy: "Ahmad Fauzi (Siswa Inti, XI TKJ 1)" },
  { id: 4, date: "7 Des 2026", time: "08.30–10.00", cls: "X RPL 1", scheduled: "Dewi Anggraini", confirmed: "-", subject: "Basis Data", status: "Tidak Hadir", note: "-" },
  { id: 5, date: "7 Des 2026", time: "08.30–10.00", cls: "XII RPL 1", scheduled: "Yusuf Hidayat", confirmed: "Yusuf Hidayat", subject: "Pemrograman Web", status: "Hadir", note: "-", selfConfirm: true, method: "Kode cadangan", confirmedAt: "7 Des 2026, 08.33", qrBy: "Yusuf Hidayat (Wali Kelas, XII RPL 1)" },
  { id: 6, date: "4 Des 2026", time: "07.00–08.30", cls: "XI RPL 1", scheduled: "Agus Setiawan", confirmed: "-", subject: "Basis Data", status: "Tidak Hadir", note: "Izin tanpa keterangan" },
  { id: 7, date: "4 Des 2026", time: "08.30–10.00", cls: "X RPL 1", scheduled: "Dewi Anggraini", confirmed: "Dewi Anggraini", subject: "Basis Data", status: "Hadir", note: "-" },
  { id: 8, date: "2 Des 2026", time: "07.00–08.30", cls: "X TKJ 1", scheduled: "Bambang Susilo", confirmed: "-", subject: "Pemrograman Web", status: "Tidak Hadir", note: "-" },
  { id: 9, date: "2 Des 2026", time: "07.00–08.30", cls: "XI RPL 1", scheduled: "Rina Marlina", confirmed: "Rina Marlina", subject: "Pemrograman Web", status: "Hadir", note: "-", method: "Scan QR", confirmedAt: "2 Des 2026, 07.02", qrBy: "Ahmad Fauzi (Siswa Inti, XI RPL 1)" },
  { id: 10, date: "2 Des 2026", time: "07.00–08.30", cls: "XI TKJ 1", scheduled: "Agus Setiawan", confirmed: "Yusuf Hidayat", subject: "Basis Data", status: "Pengganti", note: "Sakit, kelas diisi Pak Yusuf", method: "Scan QR", confirmedAt: "2 Des 2026, 07.04", qrBy: "Ahmad Fauzi (Siswa Inti, XI TKJ 1)" },
  { id: 11, date: "2 Des 2026", time: "08.30–10.00", cls: "X RPL 1", scheduled: "Dewi Anggraini", confirmed: "-", subject: "Basis Data", status: "Tidak Hadir", note: "-" },
  { id: 12, date: "2 Des 2026", time: "08.30–10.00", cls: "XII RPL 1", scheduled: "Yusuf Hidayat", confirmed: "Yusuf Hidayat", subject: "Pemrograman Web", status: "Hadir", note: "-", selfConfirm: true, method: "Kode cadangan", confirmedAt: "2 Des 2026, 08.33", qrBy: "Yusuf Hidayat (Wali Kelas, XII RPL 1)" },
];

export const STATUS_OPTIONS = ["Semua", "Hadir", "Pengganti", "Tidak Hadir", "Belum Tercatat"] as const;

export const SUBSTITUTE_TEACHERS = ["Yusuf Hidayat", "Rina Marlina", "Bambang Susilo"];

export interface HistoryRow {
  date: string;
  time: string;
  cls: string;
  subject: string;
  role: string;
  status: "Hadir" | "Guru Pengganti" | "Tidak Hadir";
  note: string;
  selfConfirm?: boolean;
}

export const HISTORY_ROWS: HistoryRow[] = [
  { date: "8 Des 2026", time: "07.00–08.30", cls: "XI RPL 1", subject: "Pemrograman Web", role: "Guru terjadwal", status: "Hadir", note: "-" },
  { date: "7 Des 2026", time: "07.00–08.30", cls: "XI RPL 1", subject: "Pemrograman Web", role: "Guru terjadwal", status: "Hadir", note: "-" },
  { date: "7 Des 2026", time: "10.15–11.45", cls: "X TKJ 1", subject: "Basis Data", role: "Menggantikan Agus Setiawan", status: "Guru Pengganti", note: "Pak Agus dinas luar" },
  { date: "5 Des 2026", time: "07.00–08.30", cls: "XII RPL 1", subject: "Pemrograman Web", role: "Guru terjadwal", status: "Tidak Hadir", note: "Sakit, sudah izin ke Kepala Sekolah" },
  { date: "5 Des 2026", time: "08.30–10.00", cls: "XI RPL 1", subject: "Pemrograman Web", role: "Guru terjadwal", status: "Hadir", note: "-", selfConfirm: true },
];

export type ScanState =
  | "camera" | "verifying" | "camera-denied" | "success-hadir" | "success-pengganti"
  | "expired" | "invalid" | "already-recorded" | "rate-limited" | "inactive"
  | "window-closed" | "already-absent";

export const SCAN_STATE_LABEL: Record<ScanState, string> = {
  camera: "Default (kamera)", verifying: "Memverifikasi", "camera-denied": "Kamera ditolak",
  "success-hadir": "Berhasil: Hadir", "success-pengganti": "Berhasil: Pengganti",
  expired: "Kedaluwarsa", invalid: "Tidak dikenali", "already-recorded": "Sudah tercatat",
  "rate-limited": "Terlalu banyak percobaan", inactive: "Akun nonaktif",
  "window-closed": "Jendela ditutup", "already-absent": "Tercatat Tidak Hadir",
};

export type ConfirmState =
  | "default" | "loading" | "active30" | "active24" | "active05" | "expired"
  | "recorded-hadir" | "recorded-pengganti" | "recorded-absent" | "not-active"
  | "activity" | "rate-limited" | "forbidden" | "error";

export const CONFIRM_STATES: ConfirmState[] = [
  "default", "loading", "active30", "active24", "active05", "expired", "recorded-hadir",
  "recorded-pengganti", "recorded-absent", "not-active", "activity", "rate-limited", "forbidden", "error",
];

export const BACKUP_CODE = "K7MQ-4X2P";
export const CURRENT_SLOT = { subject: "Pemrograman Web", cls: "XI RPL 1", time: "07.00–08.30", period: "1–2", teacher: "Rina Marlina" };
