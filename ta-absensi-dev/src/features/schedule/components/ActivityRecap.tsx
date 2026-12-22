import { useCallback, useState } from "react";
import { Download } from "lucide-react";
import api from "@/core/api/api";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { Pagination } from "@/components/ui/Pagination";
import { SearchField } from "@/components/ui/SearchField";
import { StateBox } from "@/components/ui/StateBox";
import { Table } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { useDebouncedValue } from "@/features/master-data/components/common";
import { ReportFilter } from "@/features/reporting/ReportFilter";
import { exportFile, useData, useDemo } from "@/features/reporting/shared";
import type { AttendanceStatus } from "@/features/student-attendance/interface";
import { STATUS_BADGE_CLASS, STATUS_LABEL } from "@/features/student-attendance/utils";
import { formatShortDate, timeRangeLabel } from "../utils/date";

const PAGE_SIZE = 20;

interface RecapRow {
  id: number;
  school_activity?: { name: string; date: string; start_time: string; end_time: string };
  class?: { name: string };
  student?: { name: string; nisn: string };
  status: AttendanceStatus;
  source_label: string;
  note: string | null;
  correction_reason: string | null;
}
interface Recap {
  items: RecapRow[] | null;
  date_from: string;
  date_to: string;
  meta: { total: number; total_pages: number };
}

const EMPTY = { start: "", end: "", classId: "", status: "", source: "" };
const dotTime = (time: string) => time.slice(0, 5).replace(":", ".");

/** Rekap absensi semua kegiatan. Tanpa rentang tanggal, server memakai bulan berjalan. */
export function ActivityRecap() {
  const demo = useDemo();
  const toast = useToast((s) => s.show);
  const [filter, setFilter] = useState(EMPTY);
  const [name, setName] = useState("");
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const activityName = useDebouncedValue(name.trim());

  const change = (patch: Partial<typeof EMPTY>) => {
    setFilter((f) => ({ ...f, ...patch }));
    setPage(1);
  };
  const params = useCallback(
    () => ({
      start_date: filter.start || undefined,
      end_date: filter.end || undefined,
      class_id: filter.classId || undefined,
      activity_name: activityName || undefined,
      status: filter.status || undefined,
      source: filter.source || undefined,
    }),
    [filter, activityName],
  );
  const load = useCallback(
    async (signal: AbortSignal): Promise<Recap> => {
      if (demo) return { items: [], date_from: "", date_to: "", meta: { total: 0, total_pages: 1 } };
      const response = await api.get("/activity-attendances", {
        signal,
        params: { ...params(), page, limit: PAGE_SIZE },
      });
      return response.data.data;
    },
    [demo, params, page],
  );
  const { data, error, retry } = useData(load);
  const rows = data?.items ?? [];

  const download = async () => {
    setExporting(true);
    try {
      toast(await exportFile("/activity-attendances/export", params(), "get", "rekap-absensi-kegiatan.xlsx"), "success");
    } catch {
      toast("Rekap gagal diunduh. Coba lagi.", "danger");
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="d-flex flex-column gap-3" aria-label="Rekap absensi kegiatan">
      <div className="rounded-[12px] border border-[var(--color-border-light)] bg-[var(--color-bg-card)] p-3 d-flex flex-wrap align-items-center gap-2">
        <SearchField
          value={name}
          onChange={(value) => { setName(value); setPage(1); }}
          placeholder="Cari nama kegiatan"
          clearable
        />
        <div style={{ flex: "0 1 260px" }}>
          <DatePicker
            mode="range"
            clearable
            value={{ start: filter.start, end: filter.end }}
            onChange={(range) => change({ start: range.start, end: range.end })}
          />
        </div>
        <ReportFilter list="classes" label="Kelas" value={filter.classId} change={(classId) => change({ classId })} />
        <Dropdown
          variant="filter"
          filterLabel="Status"
          value={filter.status}
          onChange={(status) => change({ status })}
          options={[{ value: "", label: "Semua" }, ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))]}
        />
        <Dropdown
          variant="filter"
          filterLabel="Sumber"
          value={filter.source}
          onChange={(source) => change({ source })}
          options={[
            { value: "", label: "Semua" },
            { value: "manual_wali_kelas", label: "Ceklis wali kelas" },
            { value: "auto_from_leave_request", label: "Dari izin/sakit" },
            { value: "manual_correction", label: "Hasil koreksi" },
          ]}
        />
        <Button
          variant="custom"
          type="button"
          className="btn btn-dark d-inline-flex align-items-center gap-2 ms-auto"
          style={{ fontSize: 13, fontWeight: 500, borderRadius: 10 }}
          disabled={exporting || !data?.meta.total}
          onClick={() => void download()}
        >
          <Download size={15} aria-hidden="true" /> {exporting ? "Mengunduh…" : "Unduh Excel"}
        </Button>
      </div>

      {data?.date_from && (
        <p className="mb-0 small text-[var(--color-text-subtle)]">
          Periode {formatShortDate(data.date_from)} sampai {formatShortDate(data.date_to)}
          {!filter.start && !filter.end && " (bulan ini)"}
        </p>
      )}

      {error ? (
        <StateBox kind="error" text={error} onRetry={retry} />
      ) : !data ? (
        <StateBox kind="loading" />
      ) : (
        <div className="rounded-[12px] border border-[var(--color-border-light)] bg-[var(--color-bg-card)] overflow-hidden">
          <Table
            data={rows}
            rowKey={(row) => row.id}
            emptyText="Belum ada absensi kegiatan pada filter ini. Ubah rentang tanggal atau isi ceklis kegiatan lebih dulu."
            columns={[
              { key: "siswa", header: "Siswa", render: (row) => (
                <>
                  <div className="fw-medium">{row.student?.name ?? "-"}</div>
                  <div className="small text-[var(--color-text-subtle)]">{row.student?.nisn ?? "-"}</div>
                </>
              ) },
              { key: "kelas", header: "Kelas", render: (row) => row.class?.name ?? "-" },
              { key: "kegiatan", header: "Kegiatan", render: (row) => row.school_activity ? (
                <>
                  <div className="fw-medium text-nowrap">{row.school_activity.name}</div>
                  <div className="small text-nowrap text-[var(--color-text-subtle)]">
                    {formatShortDate(row.school_activity.date)}, {timeRangeLabel(dotTime(row.school_activity.start_time), dotTime(row.school_activity.end_time))}
                  </div>
                </>
              ) : "-" },
              { key: "status", header: "Status", render: (row) => (
                <span className={"badge " + (STATUS_BADGE_CLASS[row.status] ?? "")}>{STATUS_LABEL[row.status] ?? row.status}</span>
              ) },
              { key: "sumber", header: "Sumber", render: (row) => row.source_label },
              { key: "catatan", header: "Catatan", render: (row) => row.correction_reason || row.note || "-" },
            ]}
          />
          <Pagination
            page={page}
            pages={data.meta.total_pages}
            onPage={setPage}
            total={data.meta.total}
            offset={(page - 1) * PAGE_SIZE}
            shown={rows.length}
            unit="catatan"
          />
        </div>
      )}
    </section>
  );
}
