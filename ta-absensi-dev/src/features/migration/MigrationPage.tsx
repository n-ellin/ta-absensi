import { AlertTriangle, ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal/Modal";
import { StateBox } from "@/components/ui/StateBox";
import { ProcessingOverlay } from "./components/ProcessingOverlay";
import { PromotionForm } from "./components/PromotionForm";
import { ResultView } from "./components/ResultView";
import { SemesterDialog } from "./components/SemesterDialog";
import { StatusView } from "./components/StatusView";
import { useMigration } from "./hooks/useMigration";
import "./migration.css";

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mg-page">
      <div>
        <h1 className="page-header__title">Migrasi Tahun Ajaran</h1>
        <p className="page-header__subtitle">Pindahkan semester atau naikkan kelas seluruh sekolah.</p>
      </div>
      {children}
    </div>
  );
}

export function MigrationPage() {
  const migration = useMigration();
  const { status, stage, preview, failure } = migration;

  if (stage === "confirm" && preview?.from_academic_year.semester === 2)
    return (
      <PromotionForm
        preview={preview}
        initial={migration.form}
        onCancel={migration.cancel}
        onSubmit={migration.run}
      />
    );

  if (stage === "success" && migration.record)
    return (
      <Shell>
        <ResultView record={migration.record} preview={preview} onBack={() => migration.back()} />
      </Shell>
    );

  if (stage === "busy" || stage === "failed")
    return (
      <Shell>
        <Alert variant="danger" icon={<AlertTriangle size={20} />}>
          <strong className="mg-note__title">
            {stage === "busy"
              ? "Proses migrasi lain sedang berjalan, coba lagi beberapa saat lagi"
              : failure?.kind === "unknown"
                ? "Koneksi terputus sebelum server menjawab. Migrasi mungkin sudah berjalan."
                : "Migrasi gagal diproses, tidak ada data yang berubah. Silakan coba lagi atau hubungi tim teknis."}
          </strong>
          {failure?.reason && <span className="mg-note__text">{failure.reason}</span>}
          {failure?.kind === "unknown" && (
            <span className="mg-note__text">
              Tekan Coba Lagi untuk memeriksa status tahun ajaran. Migrasi tidak langsung dikirim ulang.
            </span>
          )}
        </Alert>
        <div className={stage === "busy" ? "" : "mg-actions"}>
          <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={() => migration.back()}>
            <ArrowLeft size={14} /> Kembali
          </Button>
          {stage === "failed" && (
            <Button variant="custom" type="button" className="mg-btn mg-btn--primary" onClick={migration.openPreview}>
              Coba Lagi
            </Button>
          )}
        </div>
      </Shell>
    );

  return (
    <Shell>
      {migration.notice && (
        <Alert variant="warning" icon={<AlertTriangle size={20} />}>
          {migration.notice}
        </Alert>
      )}
      {status === "loading" && <StateBox kind="loading" />}
      {status === "error" && (
        <StateBox kind="error" text="Gagal memuat ringkasan dampak migrasi" onRetry={migration.refresh} />
      )}
      {typeof status !== "string" && <StatusView status={status} onStart={migration.openPreview} />}

      <Modal
        open={stage === "previewing" || stage === "preview-error"}
        variant="dialog"
        size="md"
        title={stage === "previewing" ? "Memuat ringkasan dampak" : "Ringkasan dampak migrasi"}
        onClose={migration.cancel}
        footer={
          stage === "preview-error" && (
            <>
              <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={migration.cancel}>
                Batal
              </Button>
              <Button variant="custom" type="button" className="mg-btn mg-btn--primary" onClick={migration.openPreview}>
                Coba Lagi
              </Button>
            </>
          )
        }
      >
        {stage === "previewing" ? (
          <StateBox kind="loading" />
        ) : (
          <StateBox kind="error" text="Gagal memuat ringkasan dampak migrasi" />
        )}
      </Modal>

      {stage === "confirm" && preview && (
        <SemesterDialog preview={preview} onCancel={migration.cancel} onSubmit={migration.run} />
      )}
      {stage === "processing" && <ProcessingOverlay blocker={migration.blocker} />}
    </Shell>
  );
}
