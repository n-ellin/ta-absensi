import { Pagination } from "@/components/ui/Pagination";
import { ActivityLogDetailPanel } from "../components/ActivityLogDetailPanel";
import { ActivityLogFilterBar } from "../components/ActivityLogFilterBar";
import { ActivityLogTable } from "../components/ActivityLogTable";
import { useActivityLog } from "../hooks/useActivityLog";
import "../activityLog.css";

export default function ActivityLogPage() {
  const log = useActivityLog();

  return (
    <div className="al-page">
      <header className="al-title-block">
        <h1 className="al-title">Log Aktivitas</h1>
        <p className="al-subtitle">
          Riwayat seluruh aktivitas di sistem, terbaru lebih dulu
        </p>
      </header>

      <ActivityLogFilterBar
        filter={log.filter}
        actors={log.actors}
        types={log.types}
        active={log.filtered}
        onChange={log.changeFilter}
        onReset={log.resetFilter}
      />

      <div className="al-table-card">
        <ActivityLogTable
          items={log.items}
          status={log.status}
          selectedId={log.selected?.id}
          filtered={log.filtered}
          onOpen={log.open}
          onRetry={log.retry}
          onReset={log.resetFilter}
        />
        {log.status === "ready" && (
          <Pagination
            page={log.page}
            pages={log.pages}
            onPage={log.setPage}
            total={log.total}
            offset={log.offset}
            shown={log.items.length}
            unit="aktivitas"
          />
        )}
      </div>

      {log.selected && (
        <ActivityLogDetailPanel item={log.selected} onClose={log.close} onRetry={log.retryDetail} />
      )}
    </div>
  );
}
