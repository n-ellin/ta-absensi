import { useMemo, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Pagination } from "@/components/ui/Pagination";
import { hasPermission } from "@/core/config/permissions";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AddActivityModal } from "../components/list/AddActivityModal";
import { DeleteByDateModal } from "../components/list/DeleteByDateModal";
import { EditScheduleModal } from "../components/list/EditScheduleModal";
import { ScheduleFilterBar } from "../components/list/ScheduleFilterBar";
import { ScheduleToolbar } from "../components/list/ScheduleToolbar";
import { SelectionBar } from "../components/list/SelectionBar";
import { useScheduleList } from "../hooks/useScheduleList";
import type { ScheduleItem } from "../interface/schedule";

// border-1 (width) + border-[color] menghindari `.border` Bootstrap yang
// memaksa #d1c7d1 !important; radius & warna via inline (reboot menimpa
// kelas Tailwind pada <button>).
const ICON_BTN =
  "flex h-8 w-10 items-center justify-center border-1 bg-white transition-colors";
const ICON_BTN_STYLE: CSSProperties = { borderRadius: "10px" };

export default function ScheduleListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const roles = user?.roles;

  const canImport = hasPermission(roles, "schedule.list.importPola");
  const canBulkDelete = hasPermission(roles, "schedule.list.bulkDelete");
  const canAddActivity = hasPermission(roles, "schedule.list.addKegiatan");
  const canRowEdit = hasPermission(roles, "schedule.list.rowEdit");
  const canRowDelete = hasPermission(roles, "schedule.list.rowDelete");
  const canBulkConvert = hasPermission(roles, "schedule.list.bulkConvert");
  const canRowActions = canRowEdit || canRowDelete;

  const list = useScheduleList();
  const { data, loading, options, filters, updateFilters, selectedItems } = list;

  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [deletingRow, setDeletingRow] = useState<ScheduleItem | null>(null);
  const [deleteByDateOpen, setDeleteByDateOpen] = useState(false);
  const [addActivityOpen, setAddActivityOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(data.total / list.pageSize));
  const from = data.total === 0 ? 0 : (list.page - 1) * list.pageSize + 1;
  const to = Math.min(list.page * list.pageSize, data.total);
  const rangeLabel =
    data.total === 0
      ? undefined
      : `Menampilkan ${from} sampai ${to} dari ${data.total} jadwal`;

  const columns = useMemo<DataTableColumn<ScheduleItem>[]>(
    () => [
      {
        key: "tanggal",
        header: "Tanggal",
        width: "163px",
        align: "start",
        render: (row) => row.dateLabel,
      },
      {
        key: "jam",
        header: "Jam",
        width: "159px",
        render: (row) => <span className="text-[#48464C]">{row.timeLabel}</span>,
      },
      {
        key: "kelas",
        header: "Kelas",
        width: "143px",
        render: (row) => <span className="text-[#1D1B1B]">{row.className}</span>,
      },
      {
        key: "mp",
        header: canRowActions ? "Mata Pelajaran / Kegiatan" : "Mapel / Kegiatan",
        width: "214px",
        render: (row) => <Badge>{row.subject}</Badge>,
      },
      {
        key: "guru",
        header: "Guru",
        width: "275px",
        render: (row) => <span className="text-[#1D1B1B]">{row.teacher}</span>,
      },
      ...(canRowActions
        ? [
            {
              key: "aksi",
              header: "Aksi",
              width: "116px",
              separator: true,
              render: (row: ScheduleItem) => (
                <div className="flex items-center justify-center gap-1.5">
                  {canRowEdit && (
                    <button
                      type="button"
                      className={`${ICON_BTN} border-[#282333] hover:bg-[#F9F5F5]`}
                      style={{ ...ICON_BTN_STYLE, color: "#282333" }}
                      aria-label={`Ubah jadwal ${row.subject} ${row.dateLabel}`}
                      onClick={() => setEditing(row)}
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                  )}
                  {canRowDelete && (
                    <button
                      type="button"
                      className={`${ICON_BTN} border-[#A05252] hidden group-hover:block hover:bg-[#F4E7E7] focus-visible:block`}
                      style={{ ...ICON_BTN_STYLE, color: "#A05252" }}
                      aria-label={`Hapus jadwal ${row.subject} ${row.dateLabel}`}
                      onClick={() => setDeletingRow(row)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              ),
            },
          ]
        : []),
    ],
    [canRowEdit, canRowDelete, canRowActions],
  );

  const selectedDateLabel = selectedItems[0]?.dateLabel;

  return (
    <div
      className="container-fluid"
      style={{ padding: "12px 8px 0" }}
    >
      <ScheduleToolbar
        canImport={canImport}
        canBulkDelete={canBulkDelete}
        canAddActivity={canAddActivity}
        onImport={() => navigate("/jadwal/daftar/import")}
        onDeleteByDate={() => setDeleteByDateOpen(true)}
        onAddActivity={() => setAddActivityOpen(true)}
      />

      <ScheduleFilterBar
        filters={filters}
        options={options}
        onChange={updateFilters}
      />

      {selectedItems.length > 0 && (
        <SelectionBar
          count={selectedItems.length}
          dateCount={list.selectedDateCount}
          firstDateLabel={selectedDateLabel}
          canConvert={canBulkConvert}
          onClear={list.clearSelection}
          onConvert={() => setConvertOpen(true)}
        />
      )}

      <DataTable<ScheduleItem>
        className="w-[calc(100%_+_24px)]"
        columns={columns}
        data={data.items}
        rowKey={(row) => row.id}
        showIndex
        selectable={canBulkDelete || canBulkConvert}
        selectedKeys={new Set(selectedItems.map((item) => item.id))}
        allSelected={list.allPageSelected}
        onToggleAll={list.toggleAllPage}
        onToggleRow={(id) => {
          const item = data.items.find((row) => row.id === id);
          if (item) list.toggleRow(item);
        }}
        rowClassName={() => "group"}
        emptyMessage={
          loading ? "Memuat data…" : "Tidak ada jadwal pada rentang ini."
        }
        footer={
          <Pagination
            page={list.page}
            totalPages={totalPages}
            onPageChange={list.changePage}
            rangeLabel={rangeLabel}
            className="w-100"
          />
        }
      />

      {editing && (
        <EditScheduleModal
          key={editing.id}
          item={editing}
          classes={options.classes}
          subjects={options.subjects}
          teachers={options.teachers}
          onClose={() => setEditing(null)}
          onSave={list.saveEdit}
        />
      )}

      <ConfirmDialog
        open={deletingRow !== null}
        onClose={() => setDeletingRow(null)}
        onConfirm={() => {
          const target = deletingRow;
          if (target) void list.removeRows([target.id]);
          setDeletingRow(null);
        }}
        title="Hapus jadwal ini?"
        description={
          deletingRow
            ? `${deletingRow.subject} — ${deletingRow.dateLabel}, ${deletingRow.timeLabel} (${deletingRow.className})`
            : undefined
        }
        confirmLabel="Hapus"
        variant="danger"
      />

      {deleteByDateOpen && (
        <DeleteByDateModal
          classes={options.classes}
          defaultDate={filters.endDate}
          onClose={() => setDeleteByDateOpen(false)}
          onConfirm={list.removeByDate}
        />
      )}

      {addActivityOpen && (
        <AddActivityModal
          classes={options.classes}
          onClose={() => setAddActivityOpen(false)}
          onConfirm={list.createActivity}
        />
      )}

      <ConfirmDialog
        open={convertOpen}
        onClose={() => setConvertOpen(false)}
        onConfirm={() => {
          setConvertOpen(false);
          void list.convertSelected();
        }}
        title="Ubah jadi kegiatan?"
        description={
          selectedItems.length > 0
            ? `${selectedItems.length} slot jadwal pada ${selectedDateLabel ?? ""} akan diubah menjadi kegiatan.`
            : undefined
        }
        confirmLabel="Ubah"
      />
    </div>
  );
}
