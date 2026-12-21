import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { CalendarDays, Check, ChevronDown, CircleAlert, FileUp, Info, RotateCw, Upload } from "lucide-react";
import type { ScheduleImport } from "../hooks/useScheduleImport";
import { ActionButton } from "./common";
import { ValidationSummary } from "./ValidationSummary";

export function ResultStep({ flow, onViewSchedule }: { flow: ScheduleImport; onViewSchedule: () => void }) {
  const [showIssues, setShowIssues] = useState(false);
  const { result } = flow;
  if (!result) return null;

  if (flow.importStatus === "failed") {
    return (
      <section className="imp-card imp-state border" role="alert">
        <span className="imp-circle imp-tone-danger"><CircleAlert size={32} /></span>
        <h2 className="imp-state__title">Import gagal diproses. Coba lagi.</h2>
        <p className="imp-muted imp-state__text">
          Terjadi kendala saat menyimpan data ke server. Berkas validasi Anda tersimpan sementara.
        </p>
        <div className="imp-buttons">
          <ActionButton isLoading={flow.busy === "import"} onClick={flow.startImport}>
            <RotateCw size={16} /> Coba Lagi
          </ActionButton>
          <ActionButton variant="outline" disabled={flow.busy !== null} onClick={() => flow.restart(1)}>
            <Upload size={16} /> Unggah Ulang
          </ActionButton>
        </div>
      </section>
    );
  }

  const imported = result.valid.length;
  const skipped = result.skipped.length;
  const failed = result.errors.length;

  return (
    <>
      <section className="imp-card imp-state border" role="status">
        <span className="imp-circle imp-tone-success"><Check size={32} /></span>
        <h2 className="imp-state__title">
          {imported} jadwal berhasil diimpor, {skipped} dilewati (duplikat), {failed} gagal
        </h2>
        <p className="imp-muted imp-state__text">
          Jadwal yang berhasil telah aktif dan dapat langsung digunakan pada sistem absensi dan jurnal harian SMK.
        </p>
        <p className="small fw-semibold">Mode simulasi: belum ada data yang disimpan ke server.</p>
        <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
          <span className="imp-badge imp-tone-success">{imported} berhasil</span>
          <span className="imp-badge imp-tone-warning">{skipped} dilewati</span>
          <span className="imp-badge imp-tone-danger">{failed} gagal</span>
        </div>
        <div className="imp-buttons">
          <ActionButton onClick={onViewSchedule}><CalendarDays size={16} /> Lihat Jadwal</ActionButton>
          <ActionButton variant="outline" onClick={() => flow.restart(0)}>
            <FileUp size={16} /> Impor File Lain
          </ActionButton>
        </div>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-top w-100 mt-4 pt-3">
          <strong className="small d-flex align-items-center gap-2"><Info size={15} /> Rincian Pengecualian Data</strong>
          <Button variant="custom"
            type="button"
            className="btn btn-link btn-sm text-decoration-none py-2"
            aria-expanded={showIssues}
            onClick={() => setShowIssues(!showIssues)}
          >
            {showIssues ? "Sembunyikan" : "Tampilkan"} data bermasalah ({skipped + failed})
            <ChevronDown size={14} className={showIssues ? "imp-flip" : ""} />
          </Button>
        </div>
      </section>
      {showIssues && <ValidationSummary result={result} issuesOnly />}
    </>
  );
}
