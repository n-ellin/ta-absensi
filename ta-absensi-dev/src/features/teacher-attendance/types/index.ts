export type AttStatus = "Hadir" | "Pengganti" | "Tidak Hadir" | "Belum Tercatat";

export interface AttRow {
  id: number;
  date: string;
  time: string;
  cls: string;
  scheduled: string;
  confirmed: string; // "—" bila kosong
  subject: string;
  status: AttStatus;
  note: string; // "—" bila kosong
  selfConfirm?: boolean;
  method?: string;
  confirmedAt?: string;
  qrBy?: string;
  scheduledId?: number;
  corrected?: boolean;
  correctionReason?: string;
}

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

export type ScanState =
  | "camera" | "verifying" | "camera-denied" | "success-hadir" | "success-pengganti"
  | "expired" | "invalid" | "already-recorded" | "rate-limited" | "inactive"
  | "window-closed" | "already-absent" | "failed";

export type ConfirmState =
  | "default" | "loading" | "active30" | "active24" | "active05" | "expired"
  | "recorded-hadir" | "recorded-pengganti" | "recorded-absent" | "not-active"
  | "activity" | "rate-limited" | "forbidden" | "error";
