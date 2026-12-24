import { AlertTriangle, Download } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { Pagination } from "@/components/ui/Pagination";
import { StateBox } from "@/components/ui/StateBox";
import { AttendanceTable } from "../components/AttendanceTable";
import { CorrectionModal } from "../components/CorrectionModal";
import { DetailDrawer } from "../components/DetailDrawer";
import { PageHeader } from "../components/parts";
import { STATUS_OPTIONS } from "../data/options";
import { useAdminAttendance } from "../hooks/useAdminAttendance";

const STATUSES = STATUS_OPTIONS.map((value) => ({ value, label: value === "Pengganti" ? "Guru Pengganti" : value }));

export default function AdminAttendancePage() {
  const page = useAdminAttendance();
  const { paging, listState, drawerRow, modalRow } = page;

  return (
    <div className="ta-page ta-page--list">
      <PageHeader
        title="Kehadiran Guru"
        subtitle="Pantau dan koreksi kehadiran guru di seluruh kelas"
        actions={
          <Button type="button" className="w-auto px-3" onClick={() => void page.exportExcel()} isLoading={page.exporting} disabled={listState === "loading"}>
            {!page.exporting && <Download size={16} />} {page.exporting ? "Menyiapkan file…" : "Export Excel"}
          </Button>
        }
      />

      <div className="ta-filter-card">
        <div className="ta-filter-row">
          <DatePicker className="ta-period" mode="range" value={page.period} onChange={page.setPeriod} />
          <Dropdown variant="filter" filterLabel="Guru" value={page.teacher} onChange={page.setTeacher} options={page.teacherOptions} />
          <Dropdown variant="filter" filterLabel="Kelas" value={page.cls} onChange={page.setCls} options={page.classOptions} />
          <Dropdown variant="filter" filterLabel="Status" value={page.status} onChange={page.setStatus} options={STATUSES} />
        </div>
        <div className="ta-filter-subrow">
          <label className="d-inline-flex align-items-center gap-2 mb-0" style={{ cursor: "pointer" }}>
            <Checkbox className="mt-0" checked={page.selfOnly} onChange={(e) => page.setSelfOnly(e.target.checked)} />
            <AlertTriangle size={14} style={{ color: "var(--color-amber)" }} />
            <span className="fw-semibold">Hanya Konfirmasi Mandiri</span>
          </label>
          <span className="text-secondary">Audit baris yang dikonfirmasi sendiri oleh guru lewat kode cadangan</span>
        </div>
      </div>

      {page.note.stale && (
        <Alert variant="warning" icon={<AlertTriangle size={16} />} action={{ label: "Muat Ulang", onClick: page.reload }}>
          Data telah diubah pihak lain, muat ulang halaman
        </Alert>
      )}

      <div className={`ta-card ${listState === "default" ? "" : "p-4"}`}>
        {listState === "loading" ? (
          <StateBox kind="loading" />
        ) : listState === "error" ? (
          <StateBox kind="error" text="Gagal memuat data. Periksa koneksi, lalu coba lagi." onRetry={page.retry} />
        ) : listState === "empty" ? (
          <StateBox kind="empty" text="Belum ada data kehadiran guru pada rentang tanggal ini. Ubah rentang tanggal atau filter untuk melihat data lain." />
        ) : (
          <>
            <AttendanceTable rows={paging.slice} note={page.note} demo={page.demo} onDetail={(row) => void page.openDetail(row)} onCorrect={page.openModal} />
            <Pagination page={paging.page} pages={paging.pages} total={paging.total} offset={paging.offset} shown={paging.slice.length} unit="data" onPage={paging.setPage} />
          </>
        )}
      </div>

      {drawerRow && <DetailDrawer key={drawerRow.id} row={drawerRow} onClose={page.closeDrawer} onCorrect={() => page.openModal(drawerRow)} />}
      {modalRow && (
        <CorrectionModal key={modalRow.id} row={modalRow} variant={page.modalVariant} demo={page.demo} teachers={page.substitutes} onClose={page.closeModal} onReload={page.reload} onSave={page.saveCorrection} />
      )}
    </div>
  );
}
