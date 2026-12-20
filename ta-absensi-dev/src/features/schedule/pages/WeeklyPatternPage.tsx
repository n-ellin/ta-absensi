import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { hasPermission } from "@/core/config/permissions";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { PatternFilterBar } from "../components/pattern/PatternFilterBar";
import { NonaktifSlotDialog } from "../components/pattern/NonaktifSlotDialog";
import { PatternSlotDialog } from "../components/pattern/PatternSlotDialog";
import { usePatternSlots } from "../hooks/usePatternSlots";
import type { PatternSlot } from "../interface/schedule";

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

export default function WeeklyPatternPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const roles = user?.roles;

  const canImport = hasPermission(roles, "schedule.pattern.importExcel");
  const canAdd = hasPermission(roles, "schedule.pattern.addSlot");
  const canEdit = hasPermission(roles, "schedule.pattern.edit");
  const canToggle = hasPermission(roles, "schedule.pattern.toggle");

  const pattern = usePatternSlots();
  const { filters, updateFilters, items, loading, options } = pattern;

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<PatternSlot | null>(null);
  const [confirming, setConfirming] = useState<PatternSlot | null>(null);

  const columns = useMemo<DataTableColumn<PatternSlot>[]>(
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
          <Badge variant={row.status === "aktif" ? "success" : "default"}>
            {row.status === "aktif" ? "Aktif" : "Nonaktif"}
          </Badge>
        ),
      },
      ...(canEdit || canToggle
        ? [
            {
              key: "aksi",
              header: "Aksi",
              width: "215px",
              align: "start" as const,
              render: (row: PatternSlot) => (
                <div className="d-flex align-items-center gap-2">
                  {canEdit && (
                    <button
                      type="button"
                      className={OUTLINE_BTN}
                      style={OUTLINE_BTN_STYLE}
                      aria-label={`Ubah slot ${row.subject} ${row.day}`}
                      onClick={() => setEditing(row)}
                    >
                      Ubah
                    </button>
                  )}
                  {canToggle && (
                    <button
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
                    </button>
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
    <div className="container-fluid px-0 d-flex flex-column gap-6">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h1
          className="h4 fw-semibold mb-0 d-none d-md-block"
          style={{ lineHeight: "32px", letterSpacing: "-0.6px" }}
        >
          Pola Jadwal Mingguan — 2026/2027 — Semester 1
        </h1>
        <div className="d-flex flex-wrap gap-2">
          {canImport && (
            <button
              type="button"
              className={OUTLINE_BTN}
              style={OUTLINE_BTN_STYLE}
              onClick={() => navigate("/jadwal/daftar/import")}
            >
              + Import Pola Excel
            </button>
          )}
          {canAdd && (
            <button
              type="button"
              className={DARK_BTN}
              style={DARK_BTN_STYLE}
              onClick={() => setAdding(true)}
            >
              + Tambah Slot Pola
            </button>
          )}
        </div>
      </div>

      <PatternFilterBar
        filters={filters}
        options={options}
        onChange={updateFilters}
      />

      <div className="rounded-[10px] border border-[#C9D5DF] bg-[#E9EEF2] px-3 py-2.5">
        <p className="mb-0 text-xs font-medium text-[#5C718A]">
          Berlaku mulai hari ini ke depan; jadwal masa lalu tetap utuh.
        </p>
      </div>

      <DataTable<PatternSlot>
        columns={columns}
        data={items}
        rowKey={(row) => row.id}
        headerBg="bg-white"
        emptyMessage={
          loading ? "Memuat data…" : "Tidak ada slot pola pada filter ini."
        }
      />

      {rangeLabel && (
        <p className="mb-0 text-xs text-[#514857]">{rangeLabel}</p>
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
