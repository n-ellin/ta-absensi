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
// font-size/radius/padding kelas Tailwind pada elemen <button>.
const OUTLINE_BTN =
  "btn h-10 gap-2 d-inline-flex align-items-center bg-white";
const OUTLINE_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
  color: "#282333",
  borderColor: "#282333",
  "--bs-btn-hover-bg": "#F9F5F5",
} as CSSProperties;

const IMPORT_BTN_STYLE: CSSProperties = {
  fontSize: "12px",
  fontWeight: 600,
  padding: "0 18px",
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
    <>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-6">
        <h1
          className="h4 fw-semibold mb-0"
          style={{ lineHeight: "32px", letterSpacing: "-0.6px" }}
        >
          Daftar Jadwal Harian
        </h1>
        {canImport && (
          <button
            type="button"
            className="btn btn-dark h-10 gap-2 d-inline-flex align-items-center"
            style={IMPORT_BTN_STYLE}
            onClick={onImport}
          >
            <Plus size={11} aria-hidden="true" />
            Import Pola Jadwal
          </button>
        )}
      </div>

      {(canBulkDelete || canAddActivity) && (
        <div className="d-flex flex-wrap justify-content-end gap-2 mb-6">
          {canBulkDelete && (
            <button
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={onDeleteByDate}
            >
              Hapus Jadwal per Tanggal
            </button>
          )}
          {canAddActivity && (
            <button
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={onAddActivity}
            >
              + Tambah Kegiatan Khusus
            </button>
          )}
        </div>
      )}
    </>
  );
}
