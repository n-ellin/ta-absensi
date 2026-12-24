import { Download, Info } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Modal } from "@/components/ui/Modal/Modal";
import type { useJournalExport } from "../hooks/useJournalExport";

export function JournalExportModal({ rekap }: { rekap: ReturnType<typeof useJournalExport> }) {
  const { busy, dates, datesValid } = rekap;
  return (
    <Modal
      open={rekap.open}
      onClose={rekap.close}
      variant="dialog"
      size="md"
      title="Export Rekap Jurnal"
      description="Unduh rekap jurnal Anda dalam format Excel (.xlsx)"
      footer={
        <>
          <Button variant="outline" type="button" disabled={busy} onClick={rekap.close}>Batal</Button>
          <Button type="button" isLoading={busy} disabled={!datesValid} onClick={rekap.submit}>
            {!busy && <Download size={14} />} <span>{busy ? "Menyiapkan file…" : "Export Excel"}</span>
          </Button>
        </>
      }
    >
      <div className="journal-modal-form">
        <div className="journal-export-dates">
          <div>
            <label className="ui-field__label" htmlFor="jurnal-mulai">Tanggal mulai</label>
            <DatePicker id="jurnal-mulai" value={dates.start} disabled={busy} onChange={(start) => rekap.setDates({ start })} />
          </div>
          <div>
            <label className="ui-field__label" htmlFor="jurnal-akhir">Tanggal akhir</label>
            <DatePicker id="jurnal-akhir" value={dates.end} disabled={busy} error={datesValid ? undefined : "Rentang tanggal tidak valid"} onChange={(end) => rekap.setDates({ end })} />
          </div>
        </div>
        {rekap.failed && <Alert variant="danger">Rekap belum berhasil disiapkan. Periksa koneksi, lalu coba lagi.</Alert>}
        <div className="journal-banner journal-banner--muted">
          <Info size={16} />
          <span>Data dalam jumlah besar diproses di latar belakang, Anda akan menerima notifikasi saat file siap.</span>
        </div>
      </div>
    </Modal>
  );
}
