import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { ArrowLeft } from "lucide-react";
import { MarkAll, NotificationList } from "../components/NotificationList";
import { useNotificationPage } from "../hooks/useNotificationPage";

export default function NotificationsView() {
  const list = useNotificationPage();

  return <section className="nt-page">
    <div className="nt-head">
      <Button variant="custom" className="nt-button nt-back" aria-label="Kembali" onClick={list.back}>
        <ArrowLeft size={18} /> <span>Kembali</span>
      </Button>
      <h1>Notifikasi</h1>
      <MarkAll />
    </div>
    <div className="nt-filters">
      {[false, true].map(value => (
        <Button variant="custom" key={String(value)} className="nt-button" aria-pressed={list.unreadOnly === value}
          onClick={() => list.filter(value)}>
          {value ? "Belum Dibaca" : "Semua"}
        </Button>
      ))}
    </div>
    <div className="nt-panel">
      <NotificationList key={String(list.unreadOnly) + (list.phone || list.page)} items={list.items}
        status={list.status} retry={list.retry} unreadOnly={list.unreadOnly} skeletons={5} />
      {!list.phone && list.status === "ready" && <Pagination
        page={list.page}
        pages={list.pages}
        total={list.total}
        offset={list.start}
        shown={list.shown}
        unit="item"
        onPage={list.setPage}
      />}
      {list.phone && list.status === "ready" && list.page < list.pages && <Button variant="custom"
        className="nt-button nt-more" isLoading={list.loadingMore} onClick={() => list.setPage(list.page + 1)}>
        Muat Lebih Banyak
      </Button>}
    </div>
  </section>;
}
