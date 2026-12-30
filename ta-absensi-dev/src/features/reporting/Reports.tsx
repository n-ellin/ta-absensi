import { Download, History, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { StateBox } from "@/components/ui/StateBox";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ExportHistory } from "./components/ExportHistory";
import { ReportFilters } from "./components/ReportFilters";
import { DetailCard, ReportMetrics } from "./components/ReportSummary";
import { ReportTable } from "./components/ReportTable";
import { useReport } from "./hooks/useReport";
import { useReportExport } from "./hooks/useReportExport";
import { detailCards, LINK_EXPIRED_TEXT } from "./utils/report";
import "./report.css";

const TEXT = {
  all: { title: "Rekap Terpadu", initial: "Pilih rentang tanggal untuk menampilkan data" },
  self: { title: "Rekap", initial: "Pilih periode terlebih dahulu untuk menampilkan rekap Anda" },
  class: { title: "Rekap Kelas", initial: "Pilih periode terlebih dahulu untuk menampilkan rekap kelas Anda" },
};

export default function Reports() {
  const report = useReport();
  const { busy, start, linkExpired, dismissExpired, history } = useReportExport(report);
  const { scope, seesAll, tab, tabs, valid, missing, periodError, myClass, summary, detail } = report;
  const phone = useMediaQuery("(max-width: 767.98px)") && scope !== "all";
  const homeroom = myClass.data?.value;
  const unassigned = scope === "class" && myClass.data && !homeroom;
  const waiting = scope === "class" && !myClass.data;
  const counts = scope === "all" ? summary.data?.[tab] : undefined;
  const none = !!counts && !(counts.total_records ?? counts.total_schedules ?? counts.total_required_schedules) && !counts.total_activities;

  const cards = detailCards(scope, summary.data);

  const actions = (
    <div className="report-actions">
      <Button type="button" variant="outline" onClick={history.show}><History size={18} aria-hidden="true" /> Riwayat Export</Button>
      <span className="report-export">
        <Button type="button" isLoading={busy} disabled={!!unassigned || waiting} aria-describedby={scope === "all" ? "isi-export" : undefined} onClick={() => void start()}>
          {!busy && <Download size={18} aria-hidden="true" />} {scope === "all" ? "Export Excel" : "Unduh Rekap Gabungan"}
        </Button>
        {scope === "all" && (
          <span id="isi-export" role="tooltip" className="report-tip">
            1 file Excel, {tabs.length} sheet: {tabs.map((t) => t.label).join(", ")}
          </span>
        )}
      </span>
    </div>
  );

  return (
    <section className="school-report report-page">
      <header>
        <div>
          <h1>{TEXT[scope].title}</h1>
          {homeroom && <p>{homeroom.name}{homeroom.year && ` — TA ${homeroom.year}`}</p>}
        </div>
        {!phone && actions}
      </header>

      {linkExpired && (
        <Alert variant="warning" icon={<TriangleAlert size={18} aria-hidden="true" />} action={{ label: "Tutup", onClick: dismissExpired }}>{LINK_EXPIRED_TEXT}</Alert>
      )}

      {unassigned ? (
        <div className="panel"><StateBox kind="empty" text="Anda belum ditugaskan sebagai Wali Kelas pada kelas aktif saat ini. Hubungi Admin untuk penetapan kelas." /></div>
      ) : myClass.error ? (
        <StateBox kind="error" text={myClass.error} onRetry={myClass.retry} />
      ) : (
        <>
          <ReportFilters report={report} />
          {scope === "all" && (
            <nav className="report-tabs" aria-label="Jenis rekap">
              {tabs.map(({ id, label }) => (
                <Button key={id} type="button" variant={tab === id ? "primary" : "outline"} aria-pressed={tab === id} onClick={() => report.setTab(id)}>{label}</Button>
              ))}
            </nav>
          )}
          {!valid ? missing && !periodError && (
            <div className="panel"><StateBox kind="empty" text={TEXT[scope].initial} /></div>
          ) : summary.error ? (
            <StateBox kind="error" text={summary.error} onRetry={summary.retry} />
          ) : scope === "all" ? (
            <>
              {counts && !none && <ReportMetrics tab={tab} counts={counts} />}
              <ReportTable report={report} empty={none} />
            </>
          ) : !summary.data ? (
            <div className="panel"><StateBox kind="loading" /></div>
          ) : (
            <>
              <div className="report-cards">
                {cards.map((card) => (
                  <DetailCard key={card.id} card={card} open={detail === card.id} onToggle={() => report.toggleDetail(card.id)}>
                    {phone && detail === card.id && <ReportTable report={report} />}
                  </DetailCard>
                ))}
              </div>
              {!phone && cards.some((card) => card.id === detail && !card.empty) && <ReportTable report={report} />}
            </>
          )}
        </>
      )}
      {phone && actions}
      <ExportHistory history={history} seesAll={seesAll} />
    </section>
  );
}
