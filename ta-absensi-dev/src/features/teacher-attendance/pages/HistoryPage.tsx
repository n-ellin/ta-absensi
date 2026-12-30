import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { Pagination } from "@/components/ui/Pagination";
import { StateBox } from "@/components/ui/StateBox";
import { DownloadRecapModal } from "../components/DownloadRecapModal";
import { HistoryFilterSheet } from "../components/HistoryFilterSheet";
import { HistoryCards, HistoryTable } from "../components/HistoryRows";
import { InfoStrip, PageHeader, TeacherTabs } from "../components/parts";
import { HISTORY_STATUSES } from "../data/options";
import { useHistoryPage } from "../hooks/useHistoryPage";
import { useRecapDownload } from "../hooks/useRecapDownload";

export function HistoryPage() {
  const page = useHistoryPage();
  const recap = useRecapDownload();

  return (
    <div className="ta-page ta-page--list">
      <PageHeader
        title="Riwayat Kehadiran"
        subtitle="Catatan kehadiran mengajar Anda, hanya untuk dilihat"
        actions={<div className="d-none d-md-block"><Button type="button" className="w-auto px-3" onClick={recap.show}><Download size={16} /> Unduh Rekap</Button></div>}
      />
      <div className="grid grid-cols-2 gap-2.5 md:hidden">
        <HistoryFilterSheet sheet={page.sheet} />
        <Button type="button" variant="outline" onClick={recap.show}><Download size={18} /> Unduh Rekap</Button>
      </div>
      <TeacherTabs />

      <div className="ta-filter-card ta-filter-row d-none d-md-flex">
        <DatePicker className="ta-period" mode="range" value={page.period} onChange={page.setPeriod} />
        <Dropdown variant="filter" filterLabel="Status" value={page.status} onChange={page.setStatus} options={HISTORY_STATUSES} />
      </div>

      <div className="d-md-none"><InfoStrip>Hanya untuk dilihat. Perubahan data dilakukan oleh Admin atau Waka Kurikulum.</InfoStrip></div>

      {page.state === "default" ? (
        <>
          <HistoryCards rows={page.rows} />
          <div className="ta-card ta-card--history">
            <HistoryTable rows={page.rows} />
            <Pagination {...page.paging} shown={page.rows.length} unit="data" />
          </div>
        </>
      ) : (
        <div className="ta-card p-4">
          {page.state === "loading" && <StateBox kind="loading" />}
          {page.state === "error" && <StateBox kind="error" text="Gagal memuat data. Periksa koneksi, lalu coba lagi." onRetry={page.reload} />}
          {page.state === "empty" && <StateBox kind="empty" text="Belum ada data kehadiran guru pada rentang tanggal ini. Ubah rentang tanggal atau filter untuk melihat data lain." />}
        </div>
      )}

      <DownloadRecapModal recap={recap} />
    </div>
  );
}
