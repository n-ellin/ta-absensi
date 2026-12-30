import type { CSSProperties } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal/Modal";
import { useConvertActivity } from "../../hooks/useConvertActivity";
import type { ScheduleItem } from "../../interface/schedule";

export interface ConvertActivityModalProps {
  items: ScheduleItem[];
  onClose: () => void;
  onConfirm: (name: string) => Promise<void>;
}

const DIALOG_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 14px",
  borderRadius: "10px",
};

const FORM_ID = "form-ubah-jadi-kegiatan";

export function ConvertActivityModal({ items, onClose, onConfirm }: ConvertActivityModalProps) {
  const { saving, error, nameField, nameError, submit } = useConvertActivity(onConfirm, onClose);

  return (
    <Modal
      open
      onClose={onClose}
      title="Ubah jadi kegiatan"
      description={`${items.length} baris jadwal terpilih akan dikonversi menjadi kegiatan sekolah`}
      variant="dialog"
      size="md"
      footer={
        <>
          <Button variant="custom"
            type="button"
            className="btn btn-outline-secondary"
            style={DIALOG_BTN_STYLE}
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </Button>
          <Button variant="custom"
            type="submit"
            form={FORM_ID}
            className="btn btn-dark"
            style={DIALOG_BTN_STYLE}
            disabled={saving}
          >
            {saving && (
              <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
            )}
            Simpan {items.length} jadwal
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void submit(e)} noValidate>
        <p className="text-xs fw-medium text-[#48464C] mb-2">Jadwal terpilih ({items.length})</p>
        <ul className="list-unstyled rounded-[8px] border border-[#CAC5CC] bg-[#F9F5F5] mb-3 max-h-[200px] overflow-y-auto text-[13px]">
          {items.map((item, i) => (
            <li
              key={item.id}
              className={`d-flex flex-wrap gap-x-2 px-3 py-2.5 ${i > 0 ? "border-t border-[#CAC5CC]" : ""}`}
            >
              <span>{item.dateLabel}</span>
              <span className="text-[#CAC5CC]" aria-hidden="true">|</span>
              <span>{item.timeLabel}</span>
              <span className="text-[#CAC5CC]" aria-hidden="true">|</span>
              <span>{item.className}</span>
              <span className="text-[#CAC5CC]" aria-hidden="true">|</span>
              <span>{item.subject}</span>
            </li>
          ))}
        </ul>
        <Input
          label="Nama kegiatan"
          placeholder="Contoh: Upacara Bendera"
          error={nameError}
          {...nameField}
        />
        {error ? (
          <Alert>{error}</Alert>
        ) : (
          <Alert variant="info">
            Guru tetap tercatat dan tetap mengisi jurnal pada jadwal ini. Siswa akan menerima
            notifikasi.
          </Alert>
        )}
      </form>
    </Modal>
  );
}
