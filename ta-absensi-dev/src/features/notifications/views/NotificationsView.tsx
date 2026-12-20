import { useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { MarkAll, NotificationList } from "../components/NotificationList";
import { useNotifications } from "../hooks/useNotifications";

const pageSize = 7;

export default function NotificationsView() {
  const { items } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const filtered = unreadOnly ? items.filter(item => !item.read) : items;
  const total = filtered.length;
  const pages = Math.ceil(total / pageSize);
  const current = Math.min(page, pages || 1);
  const start = (current - 1) * pageSize;

  return <section className="nt-page">
    <button className="nt-button" onClick={() => location.state?.fromBell ? navigate(-1) : navigate("/dashboard")}>
      <ArrowLeft size={18} /> Kembali
    </button>
    <div className="nt-toolbar"><h1>Notifikasi</h1><MarkAll /></div>
    <div className="nt-filters">
      {[false, true].map(value => (
        <button key={String(value)} className="nt-button" aria-pressed={unreadOnly === value}
          onClick={() => { setUnreadOnly(value); setPage(1); }}>
          {value ? "Belum Dibaca" : "Semua"}
        </button>
      ))}
    </div>
    <div className="nt-panel">
      <NotificationList key={String(unreadOnly) + current}
        items={filtered.slice(start, start + pageSize)} unreadOnly={unreadOnly} />
      <Pagination
        page={current}
        pages={pages}
        total={total}
        offset={start}
        shown={Math.min(pageSize, total - start)}
        unit="item"
        onPage={setPage}
      />
    </div>
  </section>;
}
