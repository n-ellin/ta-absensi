import { Button } from "@/components/ui/Button";
import {
  BookOpen, Calendar, CalendarX, CircleAlert, Download,
  FileCheck, FileX, TriangleAlert, UserCheck, UserMinus, Users,
} from "lucide-react";
import emptySchool from "../assets/empty-school.svg";
import { useNotifications } from "../hooks/useNotifications";
import type { NotificationItem } from "../types/notification";

const icons = {
  journal: BookOpen, alpha: TriangleAlert, activity: Calendar, cancelled: CalendarX,
  joined: Users, appointed: UserCheck, revoked: UserMinus, exportReady: Download,
  exportFailed: CircleAlert, approved: FileCheck, rejected: FileX,
  dispensationApproved: FileCheck, dispensationRejected: FileX,
};

export function MarkAll({ disabled }: { disabled?: boolean }) {
  const { unread, read } = useNotifications();
  return <Button variant="custom" className="nt-mark" disabled={disabled || !unread} onClick={() => read()}>
    Tandai Semua Dibaca
  </Button>;
}

export function NotificationList({ items, status, retry, unreadOnly, skeletons = 4 }: {
  items: NotificationItem[];
  status: "loading" | "ready" | "error";
  retry: () => void;
  unreadOnly?: boolean;
  skeletons?: number;
}) {
  const { open } = useNotifications();
  if (status === "loading") return <div className="nt-list" role="status" aria-label="Memuat notifikasi">
    {Array.from({ length: skeletons }, (_, index) => <div key={index} className="nt-skeleton">
      <i /><span><i /><i /><i /><i /></span>
    </div>)}
  </div>;
  if (status === "error") return <div className="nt-empty nt-empty--error" role="alert">
    Gagal memuat notifikasi
    <Button variant="custom" className="nt-button" onClick={retry}>Coba Lagi</Button>
  </div>;
  if (!items.length) return <div className="nt-empty" role="status">
    <img src={emptySchool} alt="" />
    {unreadOnly ? "Semua notifikasi sudah dibaca" : "Belum ada notifikasi untuk Anda"}
  </div>;

  return <div className="nt-list">
    {items.map(item => {
      const Icon = icons[item.kind];
      return <Button variant="custom" key={item.id} className="nt-row" data-unread={!item.read} onClick={() => open(item)}>
        <span className="nt-icon" data-kind={item.kind}><Icon size={21} strokeWidth={1.6} /></span>
        <span>
          {!item.read && <span className="visually-hidden">Belum dibaca. </span>}
          <strong>{item.title}</strong>
          {item.message}
          <small>{item.time}</small>
        </span>
      </Button>;
    })}
  </div>;
}
