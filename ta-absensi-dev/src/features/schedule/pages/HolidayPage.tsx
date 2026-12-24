import { Button } from "@/components/ui/Button";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Alert } from "@/components/ui/Alert";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";
import { hasAnyRole, ROLES } from "@/core/config/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { DeleteHolidayDialog } from "../components/holiday/DeleteHolidayDialog";
import { HolidayDialog } from "../components/holiday/HolidayDialog";
import { ToggleHolidayDialog } from "../components/holiday/ToggleHolidayDialog";
import { HolidayFilterBar } from "../components/holiday/HolidayFilterBar";
import { ScheduleBadge } from "../components/shared/ScheduleBadge";
import {
  ScheduleDataTable,
  type ScheduleTableColumn,
} from "../components/shared/ScheduleDataTable";
import { useHolidays } from "../hooks/useHolidays";
import type { Holiday } from "../interface/schedule";
import { formatShortDate } from "../utils/date";

const OUTLINE_BTN = "btn h-10 gap-2 d-inline-flex align-items-center bg-white";
const OUTLINE_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
  color: "var(--color-brand-primary)",
  borderColor: "var(--color-border)",
  "--bs-btn-hover-bg": "var(--color-bg-soft)",
} as CSSProperties;

const DARK_BTN = "btn btn-dark h-10 gap-2 d-inline-flex align-items-center";
const DARK_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
} as CSSProperties;

export default function HolidayPage() {
  const { user } = useAuth();
  const roles = user?.roles;

  const canManage = hasAnyRole(roles, [ROLES.ADMIN, ROLES.WAKA_KURIKULUM]);
  const canSync = canManage;
  const canAdd = canManage;
  const canEdit = canManage;
  const canDelete = canManage;

  const holidays = useHolidays();
  const { filters, updateFilters, items, loading, error, successMessage, clearSuccess, options, lastSync } =
    holidays;
  const toast = useToast((s) => s.show);

  useEffect(() => {
    if (!successMessage) return;
    toast(successMessage, "success");
    clearSuccess();
  }, [successMessage, toast, clearSuccess]);

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [confirming, setConfirming] = useState<Holiday | null>(null);
  const [toggling, setToggling] = useState<Holiday | null>(null);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await holidays.sync();
    } finally {
      setSyncing(false);
    }
  };

  const columns = useMemo<ScheduleTableColumn<Holiday>[]>(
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
            <ScheduleBadge variant="info">Nasional</ScheduleBadge>
          ) : (
            <ScheduleBadge variant="default">Sekolah</ScheduleBadge>
          ),
      },
      {
        key: "status",
        header: "Status libur",
        width: "135px",
        align: "start",
        render: (row) =>
          canEdit ? (
            <Toggle
              checked={row.active}
              disabled={loading}
              ariaLabel={`Status libur ${row.name}`}
              onChange={() => setToggling(row)}
            />
          ) : (
            <ScheduleBadge variant={row.active ? "success" : "default"}>
              {row.active ? "Aktif" : "Nonaktif"}
            </ScheduleBadge>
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
                    <Button variant="custom"
                      type="button"
                      className={OUTLINE_BTN}
                      style={OUTLINE_BTN_STYLE}
                      aria-label={`Edit hari libur ${row.name}`}
                      onClick={() => setEditing(row)}
                    >
                      Edit
                    </Button>
                  )}
                  {canDelete && row.source === "sekolah" && (
                    <Button variant="custom"
                      type="button"
                      className={OUTLINE_BTN}
                      style={OUTLINE_BTN_STYLE}
                      aria-label={`Hapus hari libur ${row.name}`}
                      onClick={() => setConfirming(row)}
                    >
                      Hapus
                    </Button>
                  )}
                </div>
              ),
            },
          ]
        : []),
    ],
    [canEdit, canDelete, loading],
  );

  const total = items.length;
  const rangeLabel =
    total > 0 ? `Menampilkan 1 sampai ${total} dari ${total} item` : undefined;

  return (
    <div className="container-fluid px-0 d-flex flex-column gap-3 gap-md-4">
      <div className="page-header">
        <h1 className="page-header__title">Kelola Hari Libur</h1>
        <div className="page-header__action-row">
          {canSync && (
            <Button variant="custom"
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
            </Button>
          )}
          {canAdd && (
            <Button variant="custom"
              type="button"
              className={DARK_BTN}
              style={DARK_BTN_STYLE}
              onClick={() => setAdding(true)}
            >
              + Tambah Hari Libur
            </Button>
          )}
        </div>
      </div>

      <HolidayFilterBar
        filters={filters}
        options={options}
        onChange={updateFilters}
      />

      <Alert variant="info">
        {`Sinkron terakhir: ${lastSync}. Tetap KBM: nonaktifkan status. Ada kegiatan wajib: biarkan aktif, tambah kegiatan khusus. Libur mendadak: tambah hari libur.`}
      </Alert>

      <ScheduleDataTable<Holiday>
        columns={columns}
        data={items}
        rowKey={(row) => row.id}
        headerBg="bg-white"
        loading={loading}
        error={error}
        onRetry={() => void holidays.reload()}
        emptyMessage="Tidak ada hari libur pada filter ini."
      />

      {!loading && !error && rangeLabel && (
        <p className="mb-0 text-xs text-[var(--color-text-subtle)]">{rangeLabel}</p>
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

      {toggling && (
        <ToggleHolidayDialog
          key={toggling.id}
          holiday={toggling}
          onClose={() => setToggling(null)}
          onConfirm={holidays.toggleStatus}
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
