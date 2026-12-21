import { Button } from "@/components/ui/Button";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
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
  const toast = useToast((s) => s.show);
  const { downloadStatus, setDownloadStatus } = flow;

  useEffect(() => {
    if (!downloadStatus) return;
    if (downloadStatus === "success") {
      toast("Template siap, unduhan dimulai.", "success");
    } else {
      toast("Gagal mengunduh template. Coba lagi.", "danger", {
        label: "Coba lagi",
        onClick: flow.download,
      });
    }
    setDownloadStatus(null);
  }, [downloadStatus, setDownloadStatus, toast, flow.download]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setDownloadStatus(null);
  }, [flow.step, setDownloadStatus]);

  return (
    <div className="imp-page">

      {/* Belum ada API tahun ajaran: hanya muncul lewat ?simulate=year */}
      {flow.step === 0 && isSimulated("year") && (
        <StatusAlert
          tone="warning"
          title="Tahun Ajaran Aktif Belum Lengkap"
          action={
            <Button variant="custom"
              type="button"
              className="btn btn-sm btn-outline-warning"
              onClick={() => navigate("/data-master/tahun-ajaran")}
            >
              Atur Tahun Ajaran
            </Button>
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
            <Button variant="custom" type="button" className="btn btn-sm btn-outline-danger" onClick={flow.validate}>
              Validasi Ulang
            </Button>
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
