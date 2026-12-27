export type NotificationKind =
  | "exportReady"
  | "exportFailed"
  | "journal"
  | "appointed"
  | "rejected"
  | "revoked"
  | "activity"
  | "approved"
  | "dispensationApproved"
  | "dispensationRejected"
  | "joined"
  | "cancelled"
  | "alpha";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  time: string;
  read: boolean;
  /** Halaman tujuan; kosong untuk jenis yang belum dikenal. */
  path?: string;
  /** Data yang langsung dibuka di halaman tujuan (state navigasi). */
  state?: object;
  /** File export yang diunduh saat notifikasi dibuka. */
  jobId?: number;
  expired?: boolean;
}
