import { Button } from "@/components/ui/Button";
import type { CSSProperties } from "react";
import { Plus } from "lucide-react";

export interface ScheduleToolbarProps {
  canImport: boolean;
  canBulkDelete: boolean;
  canAddActivity: boolean;
  onImport: () => void;
  onDeleteByDate: () => void;
  onAddActivity: () => void;
}

// Inline style diperlukan karena bootstrap (unlayered) menimpa
// font-size/radius/padding kelas Tailwind pada elemen <Button variant="custom">.
const OUTLINE_BTN =
  "btn h-10 gap-2 d-inline-flex align-items-center bg-white";
const OUTLINE_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
  color: "var(--color-brand-primary)",
  borderColor: "var(--color-border)",
  "--bs-btn-hover-bg": "var(--color-bg-soft)",
} as CSSProperties;

const IMPORT_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "0 16px",
  borderRadius: "10px",
};

export function ScheduleToolbar({
  canImport,
  canBulkDelete,
  canAddActivity,
  onImport,
  onDeleteByDate,
  onAddActivity,
}: ScheduleToolbarProps) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-header__title">Daftar Jadwal Harian</h1>
        <p className="page-header__subtitle">
          Kelola slot pelajaran, kegiatan khusus, dan perubahan jadwal per tanggal.
        </p>
      </div>
      {(canImport || canBulkDelete || canAddActivity) && (
        <div className="page-header__action-row">
          {canBulkDelete && (
            <Button variant="custom"
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={onDeleteByDate}
            >
              Hapus per Tanggal
            </Button>
          )}
          {canAddActivity && (
            <Button variant="custom"
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={onAddActivity}
            >
              <Plus size={14} aria-hidden="true" />
              Kegiatan Khusus
            </Button>
          )}
          {canImport && (
            <Button variant="custom"
              type="button"
              className="btn btn-dark h-10 gap-2 d-inline-flex align-items-center"
              style={IMPORT_BTN_STYLE}
              onClick={onImport}
            >
              <Plus size={14} aria-hidden="true" />
              Import Pola Jadwal
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
