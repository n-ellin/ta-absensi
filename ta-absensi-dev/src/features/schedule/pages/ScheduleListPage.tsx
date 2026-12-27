import { Button } from "@/components/ui/Button";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardCheck, Pencil, Trash2, Undo2 } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Pagination } from "@/components/ui/Pagination";
import { useToast } from "@/components/ui/Toast";
import { PRD_REVISI } from "@/core/prdRevisi";
import { hasAnyRole, ROLES } from "@/core/config/navigation";
import { todayIso } from "@/features/student-attendance/utils";
import { addDays } from "@/features/student-attendance/utils/date";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AddActivityModal } from "../components/list/AddActivityModal";
import { ConvertActivityModal } from "../components/list/ConvertActivityModal";
import { DeleteByDateModal } from "../components/list/DeleteByDateModal";
import { EditActivityModal } from "../components/list/EditActivityModal";
import { EditScheduleModal } from "../components/list/EditScheduleModal";
import { RevertActivityDialog } from "../components/list/RevertActivityDialog";
import { ScheduleFilterBar } from "../components/list/ScheduleFilterBar";
import { ScheduleToolbar } from "../components/list/ScheduleToolbar";
import { SelectionBar } from "../components/list/SelectionBar";
import { ScheduleBadge } from "../components/shared/ScheduleBadge";
import { ScheduleConfirmDialog } from "../components/shared/ScheduleConfirmDialog";
import {
  ScheduleDataTable,
  type ScheduleTableColumn,
} from "../components/shared/ScheduleDataTable";
import { useOpenDetail } from "../hooks/useOpenDetail";
import { useScheduleList } from "../hooks/useScheduleList";
import type { ScheduleItem, SchoolActivityItem } from "../interface/schedule";
import { fetchSchoolActivity } from "../services/activityService";
import { fetchSchedule } from "../services/scheduleService";
import { formatFullDate } from "../utils/date";

const ICON_BTN =
  "d-inline-flex h-8 w-10 align-items-center justify-content-center border-1 bg-white transition-colors";
const ICON_BTN_STYLE: CSSProperties = { borderRadius: "10px" };

export default function ScheduleListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const roles = user?.roles;

  const canManage = hasAnyRole(roles, [ROLES.ADMIN, ROLES.WAKA_KURIKULUM]);
  const canImport = hasAnyRole(roles, [ROLES.ADMIN]);
  const canBulkDelete = hasAnyRole(roles, [ROLES.ADMIN]);
  const canAddActivity = canManage;
  const canRowEdit = canManage;
  const canRowDelete = hasAnyRole(roles, [ROLES.ADMIN]);
  const canBulkConvert = canManage;
  const canRowActions = canRowEdit || canRowDelete;

  const list = useScheduleList(canManage);
  const { data, loading, error, successMessage, clearSuccess, options, filters, updateFilters, selectedItems } =
    list;
  const toast = useToast((s) => s.show);

  useEffect(() => {
    if (!successMessage) return;
    toast(successMessage, "success");
    clearSuccess();
  }, [successMessage, toast, clearSuccess]);

  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const openEdit = useOpenDetail(fetchSchedule, setEditing);
  const [editingActivity, setEditingActivity] = useState<SchoolActivityItem | null>(null);
  const openActivity = useOpenDetail(fetchSchoolActivity, setEditingActivity);
  const [deletingRow, setDeletingRow] = useState<ScheduleItem | null>(null);
  const [reverting, setReverting] = useState<ScheduleItem | null>(null);
  const [deleteByDateOpen, setDeleteByDateOpen] = useState(false);
  const [addActivityOpen, setAddActivityOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(data.total / list.pageSize));
  const offset = (list.page - 1) * list.pageSize;

  const columns = useMemo<ScheduleTableColumn<ScheduleItem>[]>(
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
        render: (row) => (
          <ScheduleBadge variant={row.type === "kegiatan" ? "info" : "default"}>
            {row.subject}
          </ScheduleBadge>
        ),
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
              width: "162px",
              separator: true,
              align: "center" as const,
              render: (row: ScheduleItem) => (
                <div className="d-flex align-items-center justify-content-center gap-1.5">
                  {canRowEdit && (
                    <Button variant="custom"
                      type="button"
                      className={`${ICON_BTN} border-[#282333] hover:bg-[#F9F5F5]`}
                      style={{ ...ICON_BTN_STYLE, color: "#282333" }}
                      aria-label={`Ubah jadwal ${row.subject} ${row.dateLabel}`}
                      onClick={() => void (row.type === "kegiatan" ? openActivity({ id: String(row.schoolActivityId) }) : openEdit(row))}
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </Button>
                  )}
                  {PRD_REVISI && canManage && row.type === "pelajaran" && row.date.slice(0, 10) < addDays(todayIso(), -7) && (
                    <Button variant="custom"
                      type="button"
                      className={`${ICON_BTN} border-[#282333] hover:bg-[#F9F5F5]`}
                      style={{ ...ICON_BTN_STYLE, color: "#282333" }}
                      title="Catat absensi yang terlewat"
                      aria-label={`Catat absensi ${row.subject} ${row.className} ${row.dateLabel}`}
                      onClick={() => navigate(`/absensi-siswa/catat/${row.id}`)}
                    >
                      <ClipboardCheck size={14} aria-hidden="true" />
                    </Button>
                  )}
                  {canManage && row.type === "kegiatan" && (
                    <Button variant="custom"
                      type="button"
                      className={`${ICON_BTN} border-[#282333] hover:bg-[#F9F5F5]`}
                      style={{ ...ICON_BTN_STYLE, color: "#282333" }}
                      title="Kembalikan ke jadwal pelajaran"
                      aria-label={`Kembalikan ${row.subject} ${row.dateLabel} ke jadwal pelajaran`}
                      onClick={() => setReverting(row)}
                    >
                      <Undo2 size={14} aria-hidden="true" />
                    </Button>
                  )}
                  {canRowDelete && row.type !== "kegiatan" && (
                    <Button variant="custom"
                      type="button"
                      className={`${ICON_BTN} border-[#A05252] hover:bg-[#F4E7E7]`}
                      style={{ ...ICON_BTN_STYLE, color: "#A05252" }}
                      aria-label={`Hapus jadwal ${row.subject} ${row.dateLabel}`}
                      onClick={() => setDeletingRow(row)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </Button>
                  )}
                </div>
              ),
            },
          ]
        : [
            {
              key: "tipe",
              header: "Tipe",
              width: "120px",
              render: (row: ScheduleItem) => (row.type === "kegiatan" ? "Kegiatan" : "Pelajaran"),
            },
          ]),
    ],
    [canManage, canRowEdit, canRowDelete, canRowActions, openEdit, openActivity, navigate],
  );

  const selectedDateLabel = selectedItems[0]?.dateLabel;

  return (
    <div className="container-fluid px-0 d-flex flex-column gap-3 gap-md-4">
      <ScheduleToolbar
        canImport={canImport}
        canBulkDelete={canBulkDelete}
        canAddActivity={canAddActivity}
        onImport={() => navigate("/jadwal/daftar/import")}
        onDeleteByDate={() => setDeleteByDateOpen(true)}
        onAddActivity={() => setAddActivityOpen(true)}
      />

      <div className="d-flex flex-column gap-2.5">
        <ScheduleFilterBar
          filters={filters}
          options={options}
          showOptions={canManage}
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

        <ScheduleDataTable<ScheduleItem>
          columns={columns}
          data={data.items}
          rowKey={(row) => row.id}
          showIndex={canRowActions}
          indexOffset={offset}
          selectable={canBulkDelete || canBulkConvert}
          selectedKeys={new Set(selectedItems.map((item) => item.id))}
          allSelected={list.allPageSelected}
          onToggleAll={list.toggleAllPage}
          onToggleRow={(id) => {
            const item = data.items.find((row) => row.id === id);
            if (item) list.toggleRow(item);
          }}
          loading={loading}
          error={error}
          onRetry={() => void list.reload()}
          emptyMessage="Belum ada jadwal pada rentang tanggal ini"
          footer={
            <Pagination
              page={list.page}
              pages={totalPages}
              onPage={list.changePage}
              total={data.total}
              offset={offset}
              shown={data.items.length}
              unit="jadwal"
              className="w-100"
            />
          }
        />
      </div>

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

      {editingActivity && (
        <EditActivityModal
          key={editingActivity.id}
          item={editingActivity}
          onClose={() => setEditingActivity(null)}
          onSave={list.editActivity}
        />
      )}

      {deletingRow && (
        <ScheduleConfirmDialog
          onClose={() => setDeletingRow(null)}
          onConfirm={() => list.removeRows([deletingRow.id])}
          title="Hapus jadwal?"
          confirmLabel="Hapus permanen"
          variant="danger"
        >
          <>
            <div className="rounded-[10px] border border-[#E8E3E8] bg-[#F9F5F5] p-3 d-flex flex-column gap-1 mb-3 text-[13px]">
              <div className="d-flex align-items-start justify-content-between gap-3">
                <strong>{deletingRow.subject}</strong>
                <ScheduleBadge>{deletingRow.className}</ScheduleBadge>
              </div>
              <span>{formatFullDate(deletingRow.date)}</span>
              <span>{deletingRow.timeLabel}</span>
              <span>Guru: {deletingRow.teacher}</span>
            </div>
            <Alert>Penghapusan ini permanen dan tidak bisa dibatalkan.</Alert>
          </>
        </ScheduleConfirmDialog>
      )}

      {reverting && (
        <RevertActivityDialog
          item={reverting}
          onClose={() => setReverting(null)}
          onConfirm={list.revertRow}
        />
      )}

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

      {convertOpen && (
        <ConvertActivityModal
          items={selectedItems}
          onClose={() => setConvertOpen(false)}
          onConfirm={list.convertSelected}
        />
      )}
    </div>
  );
}
