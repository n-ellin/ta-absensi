import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { hasPermission } from "@/core/config/permissions";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { DeleteHolidayDialog } from "../components/holiday/DeleteHolidayDialog";
import { HolidayDialog } from "../components/holiday/HolidayDialog";
import { HolidayFilterBar } from "../components/holiday/HolidayFilterBar";
import { HolidayStatusToggle } from "../components/holiday/HolidayStatusToggle";
import { useHolidays } from "../hooks/useHolidays";
import type { Holiday } from "../interface/schedule";
import { formatShortDate } from "../utils/date";

// Inline style diperlukan karena bootstrap (unlayered) menimpa
// font-size/radius/padding/warna kelas Tailwind pada elemen <button>.
const OUTLINE_BTN = "btn h-10 gap-2 d-inline-flex align-items-center bg-white";
const OUTLINE_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
  color: "#282333",
  borderColor: "#282333",
  "--bs-btn-hover-bg": "#F9F5F5",
} as CSSProperties;

const DARK_BTN = "btn btn-dark h-10 gap-2 d-inline-flex align-items-center";
const DARK_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
} as CSSProperties;

const ACTION_BTN = OUTLINE_BTN;

export default function HolidayPage() {
  const { user } = useAuth();
  const roles = user?.roles;

  const canSync = hasPermission(roles, "schedule.holiday.sync");
  const canAdd = hasPermission(roles, "schedule.holiday.add");
  const canEdit = hasPermission(roles, "schedule.holiday.edit");
  const canDelete = hasPermission(roles, "schedule.holiday.delete");

  const holidays = useHolidays();
  const { filters, updateFilters, items, loading, options, lastSync } = holidays;

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [confirming, setConfirming] = useState<Holiday | null>(null);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await holidays.sync();
    } finally {
      setSyncing(false);
    }
  };

  const columns = useMemo<DataTableColumn<Holiday>[]>(
    () => [
      {
        key: "tanggal",
        header: "Tanggal",
        width: "145px",
        align: "start",
        render: (row) => formatShortDate(row.date),
      },
      { key: "hari", header: "Hari", width: "115px", align: "start", render: (row) => row.dayName },
      {
        key: "nama",
        header: "Nama hari libur",
        width: "316px",
        align: "start",
        render: (row) => row.name,
      },
      {
        key: "sumber",
        header: "Sumber",
        width: "145px",
        align: "start",
        render: (row) =>
          row.source === "nasional" ? (
            <Badge variant="info" className="border-[#C9D5DF]">
              Nasional
            </Badge>
          ) : (
            <Badge variant="default">Sekolah</Badge>
          ),
      },
      {
        key: "status",
        header: "Status libur",
        width: "135px",
        align: "start",
        render: (row) =>
          canEdit ? (
            <HolidayStatusToggle
              active={row.active}
              disabled={loading}
              name={row.name}
              onToggle={() => void holidays.toggleStatus(row.id)}
            />
          ) : (
            <Badge variant={row.active ? "success" : "default"}>
              {row.active ? "Aktif" : "Nonaktif"}
            </Badge>
          ),
      },
      ...(canEdit || canDelete
        ? [
            {
              key: "aksi",
              header: "Aksi",
              width: "256px",
              align: "start" as const,
              render: (row: Holiday) => (
                <div className="d-flex align-items-center gap-2">
                  {canEdit && (
                    <button
                      type="button"
                      className={ACTION_BTN}
                      style={OUTLINE_BTN_STYLE}
                      aria-label={`Edit hari libur ${row.name}`}
                      onClick={() => setEditing(row)}
                    >
                      Edit
                    </button>
                  )}
                  {canDelete && row.source === "sekolah" && (
                    <button
                      type="button"
                      className={ACTION_BTN}
                      style={OUTLINE_BTN_STYLE}
                      aria-label={`Hapus hari libur ${row.name}`}
                      onClick={() => setConfirming(row)}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              ),
            },
          ]
        : []),
    ],
    [canEdit, canDelete, loading, holidays],
  );

  const total = items.length;
  const rangeLabel =
    total > 0 ? `Menampilkan 1 sampai ${total} dari ${total} item` : undefined;

  return (
    <div className="container-fluid px-0 d-flex flex-column gap-6">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h1
          className="h4 fw-semibold mb-0 d-none d-md-block"
          style={{ lineHeight: "32px", letterSpacing: "-0.6px" }}
        >
          Kelola Hari Libur
        </h1>
        <div className="d-flex flex-wrap gap-2">
          {canSync && (
            <button
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={() => void handleSync()}
              disabled={syncing}
            >
              {syncing && (
                <span
                  className="spinner-border spinner-border-sm"
                  aria-hidden="true"
                />
              )}
              Sinkron Kalender Nasional
            </button>
          )}
          {canAdd && (
            <button
              type="button"
              className={DARK_BTN}
              style={DARK_BTN_STYLE}
              onClick={() => setAdding(true)}
            >
              + Tambah Hari Libur
            </button>
          )}
        </div>
      </div>

      <HolidayFilterBar
        filters={filters}
        options={options}
        onChange={updateFilters}
      />

      <div className="rounded-[10px] border border-[#C9D5DF] bg-[#E9EEF2] px-3 py-2.5">
        <p className="mb-0 text-xs font-medium text-[#5C718A]">
          {`Sinkron terakhir: ${lastSync}. Tetap KBM: nonaktifkan status. Ada kegiatan wajib: biarkan aktif, tambah kegiatan khusus. Libur mendadak: tambah hari libur.`}
        </p>
      </div>

      <DataTable<Holiday>
        columns={columns}
        data={items}
        rowKey={(row) => row.id}
        headerBg="bg-white"
        emptyMessage={
          loading ? "Memuat data…" : "Tidak ada hari libur pada filter ini."
        }
      />

      {rangeLabel && (
        <p className="mb-0 text-xs text-[#514857]">{rangeLabel}</p>
      )}

      {(adding || editing) && (
        <HolidayDialog
          key={editing?.id ?? "new"}
          holiday={editing}
          onClose={() => {
            setAdding(false);
            setEditing(null);
          }}
          onSave={holidays.saveHoliday}
        />
      )}

      {confirming && (
        <DeleteHolidayDialog
          key={confirming.id}
          holiday={confirming}
          onClose={() => setConfirming(null)}
          onConfirm={holidays.removeHoliday}
        />
      )}
    </div>
  );
}
