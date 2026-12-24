import { Pencil, RotateCw } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal/Modal";
import { TextareaField } from "@/components/ui/TextareaField";
import { ATTENDANCE_STATUS_OPTIONS } from "@/features/student-attendance/utils";
import { useActivityCorrection } from "../../hooks/useActivityCorrection";
import type { CorrectionTarget } from "../../interface/activityAttendance";
import { formatShortDate } from "../../utils/date";
import { StatusBadge } from "./ActivityBadges";

const FORM_ID = "form-koreksi-kegiatan";

export function ActivityCorrectionModal({ target, onClose, onSaved }: {
  target: CorrectionTarget;
  onClose: () => void;
  /** Dipanggil setelah tersimpan, atau saat pengguna memilih memuat ulang data yang basi. */
  onSaved: () => void;
}) {
  const { saving, error, stale, missing, register, control, errors, submit } = useActivityCorrection(target, onSaved);
  const isNew = !target.attendanceId;

  if (missing)
    return (
      <Modal
        open
        onClose={onClose}
        title="Data absensi kegiatan tidak ditemukan"
        description="Baris absensi ini mungkin sudah dihapus. Muat ulang untuk melihat data terbaru."
      >
        <Button type="button" variant="outline" className="flex-fill" onClick={onClose}>Tutup</Button>
        <Button type="button" className="flex-fill" onClick={onSaved}><RotateCw size={16} aria-hidden="true" /> Muat Ulang</Button>
      </Modal>
    );

  return (
    <Modal
      open
      onClose={onClose}
      variant="dialog"
      size="md"
      title={`${isNew ? "Input" : "Koreksi"} Absensi Kegiatan — ${target.studentName}`}
      description={isNew ? "Peserta ini belum diabsen Wali Kelas." : "Perubahan tercatat sebagai Dikoreksi Admin/Waka."}
      footer={
        <>
          <Button type="button" variant="outline" className="activity-auto" disabled={saving} onClick={onClose}>Batal</Button>
          <Button type="submit" form={FORM_ID} className="activity-auto" isLoading={saving} disabled={stale}>
            {!saving && <Pencil size={16} aria-hidden="true" />} {isNew ? "Simpan Absensi" : "Simpan Koreksi"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="text-start" noValidate onSubmit={(e) => void submit(e)}>
        {stale ? (
          <Alert variant="warning" className="mb-3" action={{ label: "Muat Ulang", onClick: onSaved }}>
            Data telah diubah atau baru saja diisi oleh pihak lain. Muat ulang untuk melihat status terbaru.
          </Alert>
        ) : (
          error && <Alert className="mb-3">{error}</Alert>
        )}
        <dl className="activity-summary">
          <div><dt>Kegiatan</dt><dd>{target.activityName} · {target.time}</dd></div>
          <div><dt>Tanggal</dt><dd>{formatShortDate(target.date)}</dd></div>
          <div><dt>Kelas</dt><dd>{target.className}</dd></div>
          <div><dt>Sumber saat ini</dt><dd>{target.sourceLabel ?? "Belum ada"}</dd></div>
          <div className="activity-summary__status"><dt>Status saat ini</dt><dd><StatusBadge status={target.status} /></dd></div>
        </dl>
        <div className="mb-3">
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Dropdown
                label="Status baru"
                placeholder="Pilih status baru"
                options={ATTENDANCE_STATUS_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                triggerRef={field.ref}
                error={errors.status?.message}
              />
            )}
          />
        </div>
        <Input
          label="Catatan (opsional)"
          placeholder="Contoh: tugas Paskibraka kecamatan"
          helperText="Maksimal 255 karakter"
          error={errors.note?.message}
          {...register("note")}
        />
        <TextareaField
          label="Alasan koreksi"
          required
          rows={2}
          containerClassName="mb-0"
          placeholder="Contoh: Wali Kelas dinas luar, kehadiran dikonfirmasi panitia kegiatan"
          error={errors.reason?.message}
          {...register("reason")}
        />
      </form>
    </Modal>
  );
}
