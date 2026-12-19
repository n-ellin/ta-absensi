export type NotificationKind =
  | "exportReady"
  | "exportFailed"
  | "journal"
  | "appointed"
  | "rejected"
  | "revoked"
  | "activity"
  | "approved"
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
  expired?: boolean;
}
