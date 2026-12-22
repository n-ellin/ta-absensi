import { Button } from "@/components/ui/Button";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BellOff, BookOpen, Calendar, CalendarX, CircleAlert, Download,
  FileCheck, FileX, TriangleAlert, User, UserCheck, Users, X,
} from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";
import type { NotificationItem } from "../types/notification";

const icons = {
  journal: BookOpen, alpha: TriangleAlert, activity: Calendar, cancelled: CalendarX,
  joined: Users, appointed: UserCheck, revoked: User, exportReady: Download,
  exportFailed: CircleAlert, approved: FileCheck, rejected: FileX,
};

export function MarkAll() {
  const { unread, read } = useNotifications();
  return <Button variant="custom" className="nt-mark" disabled={!unread} onClick={() => read()}>
    Tandai Semua Dibaca
  </Button>;
}

export function NotificationList({ items, unreadOnly, ...own }: {
  items: NotificationItem[];
  unreadOnly?: boolean;
  status?: "loading" | "ready" | "error";
  retry?: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const feed = useNotifications();
  const { read, banner, dismiss } = feed;
  const status = own.status ?? feed.status;
  const retry = own.retry ?? feed.retry;
  if (status === "loading") return <div role="status" aria-label="Memuat notifikasi">
    {[1, 2, 3].map(i => <div key={i} className="nt-skeleton" />)}
  </div>;
  if (status === "error") return <div className="nt-empty" role="alert">
    <CircleAlert /> Gagal memuat notifikasi
    <Button variant="custom" className="nt-button" onClick={retry}>Coba Lagi</Button>
  </div>;

  return <>
    {banner && <div className="nt-banner" role="alert">
      <CircleAlert size={18} />{banner}
      <Button variant="custom" aria-label="Tutup pesan" onClick={dismiss}><X size={16} /></Button>
    </div>}
    {!items.length && <div className="nt-empty" role="status">
      <BellOff />{unreadOnly ? "Semua notifikasi sudah dibaca" : "Tidak ada notifikasi"}
    </div>}
    {items.map(item => {
      const Icon = icons[item.kind];
      return <Button variant="custom" key={item.id} className="nt-row" data-unread={!item.read}
        onClick={() => {
          read(item);
          if (item.expired && location.pathname !== "/notifikasi") {
            navigate("/notifikasi", { state: { fromBell: true } });
          }
        }}>
        <span className="nt-icon" data-kind={item.kind}><Icon size={21} strokeWidth={1.6} /></span>
        <span>
          {!item.read && <span className="visually-hidden">Belum dibaca. </span>}
          <strong>{item.title}</strong>
          {item.message}
          <small>{item.time}</small>
        </span>
      </Button>;
    })}
  </>;
}
