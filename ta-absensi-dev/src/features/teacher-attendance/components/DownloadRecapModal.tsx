import { Download } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Modal } from "@/components/ui/Modal/Modal";
import type { RecapPeriod, useRecapDownload } from "../hooks/useRecapDownload";

const PERIODS: { value: RecapPeriod; label: string }[] = [
  { value: "month", label: "Bulan ini" },
  { value: "semester", label: "Semester ini" },
  { value: "custom", label: "Pilih rentang" },
];

export function DownloadRecapModal({ recap }: { recap: ReturnType<typeof useRecapDownload> }) {
  return (
    <Modal
      open={recap.open}
      onClose={recap.close}
      variant="dialog"
      size="md"
      title="Unduh rekap kehadiran"
      description="Berisi kehadiran Anda saja, format Excel"
      footer={
        <Button type="button" onClick={() => void recap.download()} isLoading={recap.busy} disabled={!recap.ready}>
          {!recap.busy && <Download size={16} />} {recap.busy ? "Menyiapkan file…" : "Unduh Excel"}
        </Button>
      }
    >
      <div className="d-flex flex-column gap-3">
        <div className="ui-field">
          <span id="rekap-periode" className="ui-field__label">Periode</span>
          <div className="d-flex flex-wrap gap-2" role="group" aria-labelledby="rekap-periode">
            {PERIODS.map(({ value, label }) => (
              <Button key={value} variant={recap.period === value ? "primary" : "outline"} type="button" className="w-auto btn-sm rounded-pill px-3" aria-pressed={recap.period === value} disabled={recap.busy} onClick={() => recap.change(value)}>
                {label}
              </Button>
            ))}
          </div>
        </div>
        {recap.period === "custom" && (
          <div className="ui-field">
            <label className="ui-field__label" htmlFor="rekap-rentang">Rentang tanggal</label>
            <DatePicker id="rekap-rentang" mode="range" value={recap.range} onChange={recap.setRange} disabled={recap.busy} />
          </div>
        )}
        {recap.problem && (
          <Alert variant={recap.problem === "empty" ? "warning" : "danger"}>
            {recap.problem === "empty"
              ? "Tidak ada data kehadiran pada rentang ini. Ubah rentang tanggal lalu coba lagi."
              : "File belum berhasil disiapkan. Periksa koneksi, lalu coba lagi."}
          </Alert>
        )}
      </div>
    </Modal>
  );
}
