import { History, Lock, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { AttRow } from "../data/dummy";
import { useDrawer } from "../hooks/useDrawer";
import { Fact, InfoStrip, StatusBadge } from "./parts";

export function DetailDrawer({ row, onClose, onCorrect }: { row: AttRow; onClose: () => void; onCorrect: () => void }) {
  const { cls, dismiss } = useDrawer(onClose);

  return (
    <>
      <div className={`ta-backdrop presence-backdrop ${cls}`} onClick={() => dismiss()} />
      <aside className={`ta-drawer presence-drawer ${cls}`} role="dialog" aria-modal="true" aria-label="Detail Kehadiran Guru">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h2 className="ta-title mb-1">Detail Kehadiran Guru</h2>
            <p className="small text-secondary mb-0">{row.date} · {row.time} · {row.cls}</p>
          </div>
          <Button variant="custom" type="button" className="btn btn-sm p-1 border-0 text-secondary" aria-label="Tutup" autoFocus onClick={() => dismiss()}>
            <X size={18} />
          </Button>
        </div>

        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="small text-secondary">Status</span>
          <StatusBadge status={row.status} selfConfirm={row.selfConfirm} />
        </div>

        <div className="ta-summary-box d-flex flex-column gap-3">
          <Fact label="Guru terjadwal">{row.scheduled}</Fact>
          <Fact label="Guru terkonfirmasi">{row.confirmed}</Fact>
          <Fact label="Metode konfirmasi">{row.method ?? "—"}</Fact>
          <Fact label="Konfirmasi mandiri">{row.selfConfirm ? "Ya, guru mengonfirmasi dirinya sendiri" : "Tidak"}</Fact>
          <Fact label="Waktu konfirmasi">{row.confirmedAt ?? "—"}</Fact>
          <Fact label="Pembangkit QR">{row.qrBy ?? "—"}</Fact>
          <Fact label="Keterangan">{row.note}</Fact>
          <Fact label="Alasan koreksi">{row.correctionReason || "—"}</Fact>
        </div>

        <h3 className="ta-title ta-title--sm mb-2">Riwayat koreksi</h3>
        <InfoStrip icon={<History size={16} />}>
          {row.corrected ? "Status pada data ini pernah dikoreksi secara manual." : "Belum ada koreksi status pada data ini."}
        </InfoStrip>

        <div className="d-flex justify-content-end mt-4">
          <Button variant="custom" type="button" className="ta-btn ta-btn--amber" onClick={() => dismiss(onCorrect)}>
            {row.status === "Belum Tercatat" ? <><Plus size={14} /> Catat Manual</> : <><Lock size={14} /> Koreksi Status</>}
          </Button>
        </div>
      </aside>
    </>
  );
}
