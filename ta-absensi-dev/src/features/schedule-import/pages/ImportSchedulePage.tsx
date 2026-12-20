import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ImportStepper, StatusAlert } from "../components/common";
import { ResultStep } from "../components/ResultStep";
import { TemplateStep } from "../components/TemplateStep";
import { UploadStep } from "../components/UploadStep";
import { useScheduleImport } from "../hooks/useScheduleImport";
import { isSimulated } from "../services/scheduleImportService";
import "./ImportSchedulePage.css";

const LIST_PATH = "/jadwal/daftar";

export default function ImportSchedulePage() {
  const flow = useScheduleImport();
  const navigate = useNavigate();
  const { downloadStatus, setDownloadStatus } = flow;

  useEffect(() => {
    if (downloadStatus !== "success") return;
    const timer = setTimeout(() => setDownloadStatus(null), 4000);
    return () => clearTimeout(timer);
  }, [downloadStatus, setDownloadStatus]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setDownloadStatus(null);
  }, [flow.step, setDownloadStatus]);

  return (
    <div className="imp-page">
      {downloadStatus && (
        <StatusAlert
          toast
          tone={downloadStatus === "success" ? "success" : "danger"}
          onClose={() => setDownloadStatus(null)}
          action={
            downloadStatus === "failed" && (
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={flow.download}>Coba lagi</button>
            )
          }
        >
          {downloadStatus === "success" ? "Template siap, unduhan dimulai." : "Gagal mengunduh template. Coba lagi."}
        </StatusAlert>
      )}

      {/* Belum ada API tahun ajaran: hanya muncul lewat ?simulate=year */}
      {flow.step === 0 && isSimulated("year") && (
        <StatusAlert
          tone="warning"
          title="Tahun Ajaran Aktif Belum Lengkap"
          action={
            <button
              type="button"
              className="btn btn-sm btn-outline-warning"
              onClick={() => navigate("/data-master/tahun-ajaran")}
            >
              Atur Tahun Ajaran
            </button>
          }
        >
          Atur Tahun Ajaran aktif beserta tanggal berakhir semester terlebih dahulu di Data Master.
        </StatusAlert>
      )}

      {flow.expired && (
        <StatusAlert
          tone="danger"
          title="Sesi Validasi Kedaluwarsa"
          action={
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={flow.validate}>
              Validasi Ulang
            </button>
          }
        >
          Sesi validasi kedaluwarsa. Lakukan validasi terlebih dahulu sebelum melanjutkan proses import.
        </StatusAlert>
      )}

      <header>
        <h1 className="imp-title">Import Pola Jadwal Mingguan</h1>
        <p className="imp-muted mb-0">
          Unggah pola jadwal mingguan (Senin–Sabtu) 1× per semester; jadwal harian 1 semester ter-generate otomatis.
        </p>
      </header>

      <ImportStepper current={flow.step} />

      {flow.step === 0 && <TemplateStep flow={flow} onBack={() => navigate(LIST_PATH)} />}
      {flow.step === 1 && <UploadStep flow={flow} />}
      {flow.step === 2 && <ResultStep flow={flow} onViewSchedule={() => navigate(LIST_PATH)} />}
    </div>
  );
}
