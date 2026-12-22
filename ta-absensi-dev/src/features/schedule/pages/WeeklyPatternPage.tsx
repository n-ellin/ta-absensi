import { Button } from "@/components/ui/Button";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { hasAnyRole, ROLES } from "@/core/config/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { NonaktifSlotDialog } from "../components/pattern/NonaktifSlotDialog";
import { PatternFilterBar } from "../components/pattern/PatternFilterBar";
import { PatternSlotDialog } from "../components/pattern/PatternSlotDialog";
import { ScheduleConfirmDialog } from "../components/shared/ScheduleConfirmDialog";
import { ScheduleBadge } from "../components/shared/ScheduleBadge";
import {
  ScheduleDataTable,
  type ScheduleTableColumn,
} from "../components/shared/ScheduleDataTable";
import { useOpenDetail } from "../hooks/useOpenDetail";
import { usePatternSlots } from "../hooks/usePatternSlots";
import type { PatternSlot } from "../interface/schedule";
import { fetchPatternSlot } from "../services/patternService";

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

export default function WeeklyPatternPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const roles = user?.roles;

  const canManage = hasAnyRole(roles, [ROLES.ADMIN, ROLES.WAKA_KURIKULUM]);
  const canImport = hasAnyRole(roles, [ROLES.ADMIN]);
  const canAdd = canManage;
  const canEdit = canManage;
  const canToggle = canManage;

  const pattern = usePatternSlots();
  const { filters, updateFilters, items, loading, error, successMessage, clearSuccess, options } = pattern;
  const toast = useToast((s) => s.show);

  useEffect(() => {
    if (!successMessage) return;
    toast(successMessage, "success");
    clearSuccess();
  }, [successMessage, toast, clearSuccess]);

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<PatternSlot | null>(null);
  const openEdit = useOpenDetail(fetchPatternSlot, setEditing);
  const [deleting, setDeleting] = useState<PatternSlot | null>(null);
  const [confirming, setConfirming] = useState<PatternSlot | null>(null);

  const columns = useMemo<ScheduleTableColumn<PatternSlot>[]>(
    () => [
      { key: "hari", header: "Hari", width: "110px", align: "start", render: (row) => row.day },
      { key: "jam", header: "Jam", width: "130px", align: "start", render: (row) => row.timeLabel },
      { key: "kelas", header: "Kelas", width: "120px", align: "start", render: (row) => row.className },
      {
        key: "mp",
        header: "Mata pelajaran",
        width: "200px",
        align: "start",
        render: (row) => row.subject,
      },
      {
        key: "guru",
        header: "Guru pengampu",
        width: "220px",
        align: "start",
        render: (row) => row.teacher,
      },
      {
        key: "status",
        header: "Status",
        width: "95px",
        align: "start",
        render: (row) => (
          <ScheduleBadge variant={row.status === "aktif" ? "success" : "default"}>
            {row.status === "aktif" ? "Aktif" : "Nonaktif"}
          </ScheduleBadge>
        ),
      },
      ...(canEdit || canToggle
        ? [
            {
              key: "aksi",
              header: "Aksi",
              width: "290px",
              align: "start" as const,
              render: (row: PatternSlot) => (
                <div className="d-flex align-items-center gap-2">
                  {canEdit && (
                    <Button variant="custom"
                      type="button"
                      className={OUTLINE_BTN}
                      style={OUTLINE_BTN_STYLE}
                      aria-label={`Ubah slot ${row.subject} ${row.day}`}
                      onClick={() => void openEdit(row)}
                    >
                      Ubah
                    </Button>
                  )}
                  {canToggle && (
                    <Button variant="custom"
                      type="button"
                      className={OUTLINE_BTN}
                      style={OUTLINE_BTN_STYLE}
                      aria-label={`${row.status === "aktif" ? "Nonaktifkan" : "Aktifkan"} slot ${row.subject} ${row.day}`}
                      onClick={() =>
                        row.status === "aktif"
                          ? setConfirming(row)
                          : void pattern.toggleSlot(row.id)
                      }
                    >
                      {row.status === "aktif" ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                  )}
                  {canManage && (
                    <Button variant="custom"
                      type="button"
                      className={OUTLINE_BTN}
                      style={{ ...OUTLINE_BTN_STYLE, color: "var(--color-danger)" }}
                      aria-label={`Hapus slot ${row.subject} ${row.day}`}
                      onClick={() => setDeleting(row)}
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
    [canEdit, canToggle, pattern],
  );

  const total = items.length;
  const rangeLabel =
    total > 0 ? `Menampilkan 1 sampai ${total} dari ${total} item` : undefined;

  return (
    <div className="container-fluid px-0 d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Pola Jadwal Mingguan</h1>
          <p className="page-header__subtitle">
            2026/2027, Semester 1 — berlaku mulai hari ini ke depan; jadwal masa lalu tetap utuh.
          </p>
        </div>
        <div className="page-header__action-row">
          {canImport && (
            <Button variant="custom"
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={() => navigate("/jadwal/daftar/import")}
            >
              + Import Pola Excel
            </Button>
          )}
          {canAdd && (
            <Button variant="custom"
              type="button"
              className={DARK_BTN}
              style={DARK_BTN_STYLE}
              onClick={() => setAdding(true)}
            >
              + Tambah Slot Pola
            </Button>
          )}
        </div>
      </div>

      <PatternFilterBar
        filters={filters}
        options={options}
        onChange={updateFilters}
      />

      <div className="rounded-[10px] border border-[var(--color-info-border-soft)] bg-[var(--color-info-bg-soft)] px-3 py-2.5">
        <p className="mb-0 text-xs fw-medium text-[var(--color-info-strong)]">
          Perubahan slot berlaku mulai hari ini ke depan; jadwal yang sudah berlalu tidak berubah.
        </p>
      </div>

      <ScheduleDataTable<PatternSlot>
        columns={columns}
        data={items}
        rowKey={(row) => row.id}
        headerBg="bg-white"
        loading={loading}
        error={error}
        onRetry={() => void pattern.reload()}
        emptyMessage="Tidak ada slot pola pada filter ini."
      />

      {!loading && !error && rangeLabel && (
        <p className="mb-0 text-xs text-[var(--color-text-subtle)]">{rangeLabel}</p>
      )}

      {(adding || editing) && (
        <PatternSlotDialog
          key={editing?.id ?? "new"}
          slot={editing}
          classes={options.classes}
          subjects={options.subjects}
          teachers={options.teachers}
          onClose={() => {
            setAdding(false);
            setEditing(null);
          }}
          onSave={pattern.saveSlot}
        />
      )}

      <ScheduleConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) void pattern.removeSlot(deleting.id);
          setDeleting(null);
        }}
        title="Hapus slot pola ini?"
        description={
          deleting
            ? `${deleting.subject} kelas ${deleting.className}, ${deleting.day} ${deleting.timeLabel}. Jadwal mendatang dari slot ini yang belum terpakai ikut terhapus dan tidak bisa dikembalikan. Pilih Nonaktifkan bila hanya ingin menghentikannya.`
            : undefined
        }
        confirmLabel="Hapus Slot"
        variant="danger"
      />

      {confirming && (
        <NonaktifSlotDialog
          key={confirming.id}
          slot={confirming}
          onClose={() => setConfirming(null)}
          onConfirm={pattern.toggleSlot}
        />
      )}
    </div>
  );
}
