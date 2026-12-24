import { Download } from "lucide-react";
import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { FilterChips } from "@/components/ui/FilterSheet";
import { Modal } from "@/components/ui/Modal/Modal";
import { useActivityExport, type RangePreset } from "../../hooks/useActivityHistory";

const PRESETS: { value: RangePreset; label: string }[] = [
  { value: "bulan", label: "Bulan ini" },
  { value: "semester", label: "Semester ini" },
  { value: "khusus", label: "Rentang tanggal khusus" },
];

function ExportModal({ onClose }: { onClose: () => void }) {
  const form = useActivityExport(onClose);
  return (
    <Modal
      open
      onClose={onClose}
      variant="dialog"
      title="Unduh Rekap"
      footer={
        <Button type="button" isLoading={form.saving} disabled={!form.valid} onClick={() => void form.download()}>
          {!form.saving && <Download size={18} aria-hidden="true" />} Unduh (.xlsx)
        </Button>
      }
    >
      <div className="d-flex flex-column gap-3 text-start">
        <FilterChips label="Pilih rentang singkat" value={form.preset} options={PRESETS} onChange={(value) => form.setPreset(value as RangePreset)} />
        {form.preset === "khusus" && (
          <DatePicker mode="range" value={form.custom} onChange={form.setCustom} error={form.valid ? undefined : "Rentang tanggal tidak valid"} />
        )}
        {form.error && <Alert variant="warning">{form.error}</Alert>}
      </div>
    </Modal>
  );
}

export function ActivityExport() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" className="activity-auto" onClick={() => setOpen(true)}>
        <Download size={18} aria-hidden="true" /> Unduh Rekap
      </Button>
      {open && <ExportModal onClose={() => setOpen(false)} />}
    </>
  );
}
