import { ActivityAttendance } from "../components/ActivityAttendance";
import { ActivityRecap } from "../components/ActivityRecap";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal/Modal";
import { useToast } from "@/components/ui/Toast";
import { hasAnyRole, ROLES } from "@/core/config/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AddActivityModal } from "../components/list/AddActivityModal";
import { ScheduleConfirmDialog } from "../components/shared/ScheduleConfirmDialog";
import { SummaryRow } from "../components/shared/SummaryRow";
import {
  ScheduleDataTable,
  type ScheduleTableColumn,
} from "../components/shared/ScheduleDataTable";
import { useOpenDetail } from "../hooks/useOpenDetail";
import { getErrorMessage } from "../hooks/useScheduleList";
import { useSchoolActivities } from "../hooks/useSchoolActivities";
import type { SchoolActivityItem } from "../interface/schedule";
import { fetchSchoolActivity } from "../services/activityService";
import { formatDateLabel, formatShortDate } from "../utils/date";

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

const TAB_BAR_STYLE: CSSProperties = {
  display: "inline-flex",
  gap: "4px",
  padding: "4px",
  backgroundColor: "var(--color-bg-card)",
  border: "1px solid var(--color-border-light)",
  borderRadius: "var(--radius-lg)",
  width: "fit-content",
};

const tabStyle = (active: boolean): CSSProperties => ({
  fontSize: "13px",
  fontWeight: 500,
  padding: "7px 14px",
  borderRadius: "8px",
  color: active ? "var(--color-text-light)" : "var(--color-text-primary)",
  backgroundColor: active ? "var(--color-brand-primary)" : "transparent",
  border: "none",
});

type ActivityTab = "daftar" | "absensi" | "rekap";
const TABS: Record<ActivityTab, string> = {
  daftar: "Daftar Kegiatan",
  absensi: "Absensi Kegiatan",
  rekap: "Rekap Absensi",
};

function ActivityTabs({ tabs, value, onChange }: {
  tabs: ActivityTab[];
  value: ActivityTab;
  onChange: (tab: ActivityTab) => void;
}) {
  return (
    <div role="tablist" aria-label="Tampilan kegiatan sekolah" style={TAB_BAR_STYLE}>
      {tabs.map((tab) => (
        <Button variant="custom"
          key={tab}
          type="button"
          role="tab"
          aria-selected={value === tab}
          className="btn"
          style={tabStyle(value === tab)}
          onClick={() => onChange(tab)}
        >
          {TABS[tab]}
        </Button>
      ))}
    </div>
  );
}

function HomeroomActivityPage({ wali }: { wali: boolean }) {
  const [tab, setTab] = useState<ActivityTab>("absensi");
  return (
    <div className="container-fluid px-0 d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Kegiatan Sekolah</h1>
          <p className="page-header__subtitle">Isi ceklis kegiatan kelas Anda dan lihat rekapnya.</p>
        </div>
      </div>
      <ActivityTabs tabs={["absensi", "rekap"]} value={tab} onChange={setTab} />
      {tab === "rekap" ? <ActivityRecap /> : <ActivityAttendance staff={false} correct={false} wali={wali} />}
    </div>
  );
}

export default function SchoolActivityPage() {
  const { user } = useAuth();
  const canManage = hasAnyRole(user?.roles, [ROLES.ADMIN, ROLES.WAKA_KURIKULUM]);

  const staff = hasAnyRole(user?.roles, [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN]);
  const wali = hasAnyRole(user?.roles, [ROLES.WALI_KELAS]);
  if (!staff) return <HomeroomActivityPage wali={wali} />;
  return <StaffActivityPage canManage={canManage} wali={wali} />;
}

function StaffActivityPage({ canManage, wali }: { canManage: boolean; wali: boolean }) {
  const act = useSchoolActivities();
  const { filters, updateFilters, items, classes, loading, error, successMessage, clearSuccess } = act;
  const toast = useToast((s) => s.show);

  useEffect(() => {
    if (!successMessage) return;
    toast(successMessage, "success");
    clearSuccess();
  }, [successMessage, toast, clearSuccess]);

  const [tab, setTab] = useState<ActivityTab>("daftar");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<SchoolActivityItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [canceling, setCanceling] = useState<SchoolActivityItem | null>(null);

  const showEdit = useCallback((row: SchoolActivityItem) => {
    setEditing(row);
    setEditName(row.name);
    setEditStart(row.timeStart);
    setEditEnd(row.timeEnd);
  }, []);
  const openEdit = useOpenDetail(fetchSchoolActivity, showEdit);

  const handleSaveEdit = async () => {
    if (!editing || !editName.trim()) return;
    setSavingEdit(true);
    try {
      await act.editActivity(editing.id, {
        name: editName.trim(),
        timeStart: editStart,
        timeEnd: editEnd,
        updatedAt: editing.updatedAt,
      });
      setEditing(null);
    } catch (err) {
      toast(getErrorMessage(err, "Gagal menyimpan perubahan."), "danger");
    } finally {
      setSavingEdit(false);
    }
  };

  const columns = useMemo<ScheduleTableColumn<SchoolActivityItem>[]>(
    () => [
      {
        key: "tanggal",
        header: "Tanggal",
        width: "145px",
        align: "start",
        render: (row) => formatShortDate(row.date),
      },
      {
        key: "jam",
        header: "Jam",
        width: "130px",
        align: "start",
        render: (row) => row.timeLabel,
      },
      {
        key: "nama",
        header: "Nama kegiatan",
        width: "240px",
        align: "start",
        render: (row) => row.name,
      },
      {
        key: "kelas",
        header: "Kelas peserta",
        width: "210px",
        align: "start",
        render: (row) => row.classesLabel,
      },
      {
        key: "sumber",
        header: "Sumber",
        width: "150px",
        align: "start",
        render: (row) => row.sourceLabel,
      },
      {
        key: "absensi",
        header: "Absensi",
        width: "130px",
        align: "start",
        render: (row) => row.attendanceStatus,
      },
      ...(canManage
        ? [
            {
              key: "aksi",
              header: "Aksi",
              width: "190px",
              align: "start" as const,
              render: (row: SchoolActivityItem) => (
                <div className="d-flex align-items-center gap-2">
                  <Button variant="custom"
                    type="button"
                    className={OUTLINE_BTN}
                    style={OUTLINE_BTN_STYLE}
                    onClick={() => void openEdit(row)}
                  >
                    Edit
                  </Button>
                  <Button variant="custom"
                    type="button"
                    className={OUTLINE_BTN}
                    style={OUTLINE_BTN_STYLE}
                    onClick={() => setCanceling(row)}
                  >
                    Batalkan
                  </Button>
                </div>
              ),
            },
          ]
        : []),
    ],
    [canManage, openEdit],
  );

  const total = items.length;
  const rangeLabel =
    total > 0 ? `Menampilkan 1 sampai ${total} dari ${total} item` : undefined;

  return (
    <div className="container-fluid px-0 d-flex flex-column gap-3 gap-md-4">
      <ActivityTabs tabs={["daftar", "absensi", "rekap"]} value={tab} onChange={setTab} />

      <div className="page-header">
        <h1 className="page-header__title">Kegiatan Sekolah</h1>
        {tab === "daftar" && canManage && (
          <div className="page-header__action-row">
            <Button variant="custom"
              type="button"
              className={DARK_BTN}
              style={DARK_BTN_STYLE}
              onClick={() => setAdding(true)}
            >
              + Tambah Kegiatan Khusus
            </Button>
          </div>
        )}
      </div>

      {tab === "rekap" ? (
        <ActivityRecap />
      ) : tab === "absensi" ? (
        <ActivityAttendance staff correct={canManage} wali={wali} />
      ) : (
        <>
          <div className="rounded-[12px] border border-[var(--color-border-light)] bg-[var(--color-bg-card)] p-3 d-flex flex-wrap align-items-center gap-2">
            <DatePicker
              mode="range"
              className="w-auto"
              value={{
                start: filters.startDate ?? "",
                end: filters.endDate ?? "",
              }}
              onChange={(range) =>
                updateFilters({ startDate: range.start, endDate: range.end })
              }
            />
            <Dropdown
              variant="filter"
              filterLabel="Kelas"
              value={filters.className}
              options={[
                { value: "", label: "Semua" },
                ...classes.map((c) => ({ value: c, label: c })),
              ]}
              onChange={(value) => updateFilters({ className: value })}
            />
          </div>

          <ScheduleDataTable<SchoolActivityItem>
            columns={columns}
            data={items}
            rowKey={(row) => row.id}
            headerBg="bg-white"
            loading={loading}
            error={error}
            onRetry={() => void act.reload()}
            emptyMessage="Belum ada kegiatan sekolah pada filter ini."
          />

          {!loading && !error && rangeLabel && (
            <p className="mb-0 text-xs text-[var(--color-text-subtle)]">{rangeLabel}</p>
          )}
        </>
      )}

      {adding && (
        <AddActivityModal
          classes={classes}
          onClose={() => setAdding(false)}
          onConfirm={act.addActivity}
        />
      )}

      {editing && (
        <Modal
          open
          onClose={() => setEditing(null)}
          title={`Edit Kegiatan Sekolah — ${editing.name}`}
          description="Perbarui nama kegiatan atau jam pelaksanaan."
          variant="dialog"
          size="md"
          footer={
            <>
              <Button variant="custom"
                type="button"
                className={OUTLINE_BTN}
                style={OUTLINE_BTN_STYLE}
                onClick={() => setEditing(null)}
                disabled={savingEdit}
              >
                Batal
              </Button>
              <Button variant="custom"
                type="button"
                className={DARK_BTN}
                style={DARK_BTN_STYLE}
                onClick={() => void handleSaveEdit()}
                disabled={savingEdit || !editName.trim()}
              >
                {savingEdit ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </>
          }
        >
          <Input
            label="Nama Kegiatan"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
          <div className="row gx-3">
            <div className="col-6">
              <Input
                label="Jam Mulai"
                value={editStart}
                onChange={(e) => setEditStart(e.target.value)}
              />
            </div>
            <div className="col-6">
              <Input
                label="Jam Selesai"
                value={editEnd}
                onChange={(e) => setEditEnd(e.target.value)}
              />
            </div>
          </div>
          <Input label="Kelas Peserta" value={editing.classesLabel} locked containerClassName="" />
        </Modal>
      )}

      <ScheduleConfirmDialog
        open={canceling !== null}
        onClose={() => setCanceling(null)}
        onConfirm={() => {
          const target = canceling;
          if (target) void act.cancelActivity(target.id);
          setCanceling(null);
        }}
        title="Batalkan & Hapus Kegiatan Sekolah?"
        description="Konfirmasi pembatalan kegiatan sekolah berikut:"
        confirmLabel="Batalkan & Hapus"
        variant="danger"
      >
        {canceling && (
          <>
            <div className="rounded-[10px] border border-[#E8E3E8] bg-[#F9F5F5] p-3 d-flex flex-column gap-1.5 mb-3">
              <SummaryRow label="Nama Kegiatan" value={canceling.name} />
              <SummaryRow
                label="Tanggal & Jam"
                value={`${formatDateLabel(canceling.date)} · ${canceling.timeLabel}`}
              />
              <SummaryRow label="Kelas Peserta" value={canceling.classesLabel} />
              <SummaryRow label="Sumber" value={canceling.sourceLabel} />
            </div>
            <Alert>
              Notifikasi pembatalan kegiatan akan dikirim ke seluruh Siswa dan
              Wali Kelas peserta. Jika kegiatan hasil konversi, slot pelajaran
              akan kembali ke mapel & guru aslinya.
            </Alert>
          </>
        )}
      </ScheduleConfirmDialog>
    </div>
  );
}
