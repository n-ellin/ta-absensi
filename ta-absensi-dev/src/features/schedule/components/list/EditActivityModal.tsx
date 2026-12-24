import { useState, type CSSProperties } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal/Modal";
import { TimeInput } from "@/components/ui/TimeInput";
import { useModalAction } from "../../hooks/useModalAction";
import type { SchoolActivityItem } from "../../interface/schedule";

export interface EditActivityModalProps {
  item: SchoolActivityItem;
  onClose: () => void;
  onSave: (
    id: string,
    draft: { name: string; timeStart: string; timeEnd: string; updatedAt?: string },
  ) => Promise<void>;
}

const BTN = "btn h-10 gap-2 d-inline-flex align-items-center";
const BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
};
const OUTLINE_BTN_STYLE = {
  ...BTN_STYLE,
  color: "var(--color-brand-primary)",
  borderColor: "var(--color-border)",
  "--bs-btn-hover-bg": "var(--color-bg-soft)",
} as CSSProperties;

export function EditActivityModal({ item, onClose, onSave }: EditActivityModalProps) {
  const [name, setName] = useState(item.name);
  const [timeStart, setTimeStart] = useState(item.timeStart);
  const [timeEnd, setTimeEnd] = useState(item.timeEnd);
  const { saving, error, run } = useModalAction(onClose, "Gagal menyimpan perubahan. Coba lagi.");

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit Kegiatan Sekolah — ${item.name}`}
      description="Perbarui nama kegiatan atau jam pelaksanaan."
      variant="dialog"
      size="md"
      footer={
        <>
          <Button variant="custom"
            type="button"
            className={`${BTN} bg-white`}
            style={OUTLINE_BTN_STYLE}
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </Button>
          <Button variant="custom"
            type="button"
            className={`${BTN} btn-dark`}
            style={BTN_STYLE}
            onClick={() => void run(() => onSave(item.id, { name: name.trim(), timeStart, timeEnd, updatedAt: item.updatedAt }))}
            disabled={saving || !name.trim()}
          >
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </>
      }
    >
      {error && <Alert className="mb-3">{error}</Alert>}
      <Input label="Nama Kegiatan" value={name} onChange={(e) => setName(e.target.value)} />
      <div className="row gx-3">
        <div className="col-6">
          <TimeInput label="Jam Mulai" value={timeStart} onChange={setTimeStart} />
        </div>
        <div className="col-6">
          <TimeInput label="Jam Selesai" value={timeEnd} onChange={setTimeEnd} />
        </div>
      </div>
      <Input label="Kelas Peserta" value={item.classesLabel} locked containerClassName="" />
    </Modal>
  );
}
