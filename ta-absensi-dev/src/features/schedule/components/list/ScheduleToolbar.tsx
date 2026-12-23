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
    <div className="d-flex flex-column gap-3 gap-md-4">
      <div className="page-header align-items-center">
        <h1 className="page-header__title">Daftar Jadwal Harian</h1>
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
      {(canBulkDelete || canAddActivity) && (
        <div
          className={`page-header__action-row ${canImport ? "justify-content-md-end" : ""}`}
        >
          {canBulkDelete && (
            <Button variant="custom"
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={onDeleteByDate}
            >
              Hapus Jadwal per Tanggal
            </Button>
          )}
          {canAddActivity && (
            <Button variant="custom"
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={onAddActivity}
            >
              + Tambah Kegiatan Khusus
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
