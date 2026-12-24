import { AlertTriangle, Lock } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal/Modal";
import { TextareaField } from "@/components/ui/TextareaField";
import { SUBSTITUTE_TEACHERS } from "@/core/dummyData";
import type { AttRow } from "../types";
import { useCorrectionForm, type ModalVariant } from "../hooks/useCorrectionForm";
import type { CorrectionForm } from "../schemas/correctionSchema";
import { Fact, StatusBadge } from "./parts";

const NEW_STATUS = [
  { value: "Hadir", label: "Hadir" },
  { value: "Pengganti", label: "Guru Pengganti" },
  { value: "Tidak Hadir", label: "Tidak Hadir" },
];

export function CorrectionModal({ row, variant, demo, teachers, onClose, onReload, onSave }: {
  row: AttRow;
  variant: ModalVariant;
  demo: boolean;
  teachers: { value: string; label: string }[];
  onClose: () => void;
  onReload: () => void;
  onSave: (values: CorrectionForm) => Promise<void>;
}) {
  const { values, errors, set, submit, saving, failure, manual } = useCorrectionForm({ row, variant, demo, onSave });
  const close = () => { if (!saving) onClose(); };

  if (failure?.kind === "notfound") {
    return (
      <Modal
        open
        onClose={onClose}
        title="Data tidak ditemukan"
        description="Baris kehadiran ini mungkin sudah dihapus. Muat ulang halaman untuk melihat data terbaru."
      >
        <Button variant="outline" type="button" onClick={onClose}>Tutup</Button>
        <Button type="button" onClick={onReload}>Muat ulang</Button>
      </Modal>
    );
  }

  const stale = failure?.kind === "stale";

  return (
    <Modal
      open
      onClose={close}
      variant="dialog"
      size="md"
      title={manual ? "Catat Manual Kehadiran Guru" : "Koreksi Status Kehadiran Guru"}
      description={manual
        ? "Slot ini belum tercatat. Pencatatan manual ditandai di riwayat."
        : "Perubahan ini mengubah data historis dan tercatat di riwayat."}
      footer={
        <>
          <Button variant="outline" type="button" className="w-auto px-3" onClick={close} disabled={saving}>Batal</Button>
          <Button variant="custom" type="button" className="ta-btn ta-btn--amber-solid" onClick={() => void submit()} disabled={saving || stale}>
            <Lock size={14} /> {saving ? "Menyimpan…" : manual ? "Simpan Pencatatan" : "Simpan Koreksi"}
          </Button>
        </>
      }
    >
      {failure && (
        <Alert variant={stale ? "warning" : "danger"} className="mb-3" action={stale ? { label: "Muat ulang", onClick: onReload } : undefined}>
          {failure.message}
        </Alert>
      )}

      <div className="ta-summary-box ta-facts">
        <Fact label="Tanggal">{row.date}</Fact>
        <Fact label="Jam">{row.time}</Fact>
        <Fact label="Kelas">{row.cls}</Fact>
        <Fact label="Guru terjadwal">{row.scheduled}</Fact>
        <Fact label="Mata pelajaran">{row.subject}</Fact>
        <div className="ta-facts__wide d-flex align-items-center gap-2">
          <span className="ta-fact__label">Status saat ini</span>
          <StatusBadge status={row.status} />
        </div>
      </div>

      <Dropdown label="Status baru" className="mb-3" value={values.status} disabled={saving} onChange={(status) => set({ status })} placeholder="Pilih status baru" options={NEW_STATUS} error={errors("status")} />

      {values.status === "Pengganti" && (
        <Dropdown
          label="Guru terkonfirmasi"
          className="mb-3"
          value={values.sub}
          disabled={saving}
          onChange={(sub) => set({ sub })}
          placeholder="Pilih guru"
          options={demo ? SUBSTITUTE_TEACHERS.map((value) => ({ value, label: value })) : teachers}
          error={errors("sub")}
        />
      )}
      {values.status === "Hadir" && (
        <Input label="Guru terkonfirmasi" value={row.scheduled} locked readOnly helperText="Terkunci otomatis sesuai guru terjadwal" />
      )}

      <TextareaField
        label="Alasan koreksi (wajib)"
        rows={3}
        placeholder="Jelaskan alasan koreksi"
        value={values.reason}
        disabled={saving}
        error={errors("reason")}
        onChange={(event) => set({ reason: event.target.value })}
        containerClassName="mb-0"
      />

      {values.status === "Tidak Hadir" && (
        <Alert variant="warning" icon={<AlertTriangle size={16} />} className="mt-3">
          Mengubah ke Tidak Hadir tidak menghapus absensi siswa yang sudah tercatat.
        </Alert>
      )}
    </Modal>
  );
}
