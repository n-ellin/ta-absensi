import { Button } from "@/components/ui/Button";
import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { usePresence } from "@/hooks/usePresence";
import { useNotifications } from "../hooks/useNotifications";
import { MarkAll, NotificationList } from "./NotificationList";
import "../notifications.css";

export default function NotificationBell() {
  const { items, unread, status } = useNotifications();
  const [open, setOpen] = useState(false);
  const { mounted } = usePresence(open, 150);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return <div className="nt-anchor" ref={root}>
    <Button variant="custom" className="app-header__bell" ref={trigger} aria-expanded={open}
      aria-label={unread ? "Notifikasi, " + unread + " belum dibaca" : "Notifikasi"}
      onClick={() => setOpen(value => !value)}>
      <Bell size={22} />
      {unread > 0 && <span key={unread} className="app-header__bell-badge">{unread > 99 ? "99+" : unread}</span>}
    </Button>
    {mounted && <section className="nt-popup nt-panel" aria-label="Notifikasi" inert={!open}>
      <div className="nt-toolbar"><strong>Notifikasi</strong><MarkAll /></div>
      <div className="nt-preview"><NotificationList items={items.slice(0, 4)} /></div>
      {status === "ready" && <Link to="/notifikasi" state={{ fromBell: true }}>Lihat Semua</Link>}
    </section>}
  </div>;
}
