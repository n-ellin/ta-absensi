import { AlertTriangle, RefreshCw, RotateCcw } from "lucide-react";
import { DetailButton } from "@/components/ui/ActionButtons";
import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import emptySchool from "../assets/empty-school.svg";
import type { ActivityLogItem } from "../interface/activityLog";
import { ActivityTypeBadge, ActorRoleBadge } from "./ActivityBadge";

export function ActivityLogTable({ items, status, selectedId, filtered, onOpen, onRetry, onReset }: {
  items: ActivityLogItem[];
  status: "loading" | "ready" | "error";
  selectedId?: string;
  filtered: boolean;
  onOpen: (item: ActivityLogItem) => void;
  onRetry: () => void;
  onReset: () => void;
}) {
  return (
    <>
      <div className="al-table-scroll">
        <Table className="al-table" aria-busy={status === "loading"}>
          <colgroup>
            <col style={{ width: 170 }} />
            <col style={{ width: 300 }} />
            <col style={{ width: 250 }} />
            <col />
            <col style={{ width: 90 }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Waktu</th>
              <th scope="col">Pelaku</th>
              <th scope="col">Tipe Aktivitas</th>
              <th scope="col">Ringkasan Aktivitas</th>
              <th scope="col">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {status === "loading" && Array.from({ length: 8 }, (_, index) => (
              <tr key={index} className="al-skeleton" aria-hidden="true">
                <td><i style={{ width: 96 }} /></td>
                <td><i style={{ width: 90 }} /> <i style={{ width: 56 }} /></td>
                <td><i style={{ width: 150 }} /></td>
                <td><i style={{ width: 300 }} /></td>
                <td />
              </tr>
            ))}
            {status === "ready" && items.map((item) => (
              <tr key={item.id} className={item.id === selectedId ? "is-selected" : undefined}>
                <td className="al-time">{item.timestampDisplay}</td>
                <td>
                  <div className="al-actor">
                    {item.actor.accountStatus !== "system" && <span className="al-actor-name" title={item.actor.name}>{item.actor.name}</span>}
                    <ActorRoleBadge status={item.actor.accountStatus} role={item.actor.roleSnapshot} />
                  </div>
                </td>
                <td><ActivityTypeBadge type={item.type} /></td>
                <td className="al-summary" title={item.summary}>{item.summary}</td>
                <td>
                  <DetailButton size="sm" label="Detail" ariaLabel={`Detail: ${item.summary}`} title={`Detail: ${item.summary}`} onClick={() => onOpen(item)} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      {status === "loading" && <span className="visually-hidden" role="status">Memuat log aktivitas</span>}
      {status === "error" && (
        <div className="al-state" role="alert">
          <AlertTriangle size={32} aria-hidden="true" />
          <strong>Gagal memuat log aktivitas. Coba lagi.</strong>
          <Button variant="custom" type="button" className="al-btn al-btn--large" onClick={onRetry}>
            <RefreshCw size={16} aria-hidden="true" /> Coba Lagi
          </Button>
        </div>
      )}
      {status === "ready" && items.length === 0 && (
        <div className="al-state" role="status">
          <img src={emptySchool} alt="" />
          <strong>{filtered ? "Tidak ada aktivitas yang sesuai filter" : "Belum ada aktivitas"}</strong>
          {filtered && (
            <>
              <span>Ubah atau atur ulang filter untuk melihat aktivitas lain.</span>
              <Button variant="custom" type="button" className="al-btn" onClick={onReset}>
                <RotateCcw size={15} aria-hidden="true" /> Reset Filter
              </Button>
            </>
          )}
        </div>
      )}
    </>
  );
}
