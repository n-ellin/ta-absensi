import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useRef, useState, type DragEvent } from "react";
import {
  ArrowLeft, BadgeCheck, CircleAlert, FileText, FileUp, FolderOpen, Info, RefreshCw, ShieldCheck, TriangleAlert,
} from "lucide-react";
import type { ScheduleImport } from "../hooks/useScheduleImport";
import { REQUIRED_HEADERS } from "../services/scheduleImportService";
import { ActionButton, CardTitle, StatusAlert } from "./common";
import { ValidationSummary } from "./ValidationSummary";

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export function UploadStep({ flow }: { flow: ScheduleImport }) {
  const { file, error, result, busy } = flow;
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const pick = () => input.current?.click();

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped && !busy) flow.selectFile(dropped);
  };

  const fileInput = (
    <Input containerClassName="d-none"
      ref={input}
      type="file"
      accept=".xlsx"
      hidden
      onChange={(e) => {
        const chosen = e.target.files?.[0];
        e.target.value = ""; // file yang sama bisa dipilih lagi
        if (chosen) flow.selectFile(chosen);
      }}
    />
  );

  const cancel = (
    <ActionButton variant="outline" onClick={() => flow.selectFile(null)}>Batal</ActionButton>
  );
  const revalidate = (label: string) => (
    <ActionButton
      className="imp-footer__primary"
      isLoading={busy === "validate"}
      disabled={!file || busy !== null}
      onClick={flow.validate}
    >
      <BadgeCheck size={16} /> {label}
    </ActionButton>
  );
  const back = (
    <ActionButton variant="outline" disabled={busy === "import"} onClick={() => flow.setStep(0)}>
      <ArrowLeft size={16} /> Kembali
    </ActionButton>
  );

  if (flow.isEmpty) {
    return (
      <section className="imp-card imp-state border border-danger">
        {fileInput}
        <CircleAlert size={22} className="text-danger mb-3" aria-hidden="true" />
        <h2 className="imp-state__title">Tidak ada data untuk diimport</h2>
        <p className="imp-muted imp-state__text">
          File Excel yang diunggah kosong (hanya berisi header) atau memiliki 0 baris valid. Periksa kembali isi
          template pola mingguan Anda.
        </p>
        <div className="imp-buttons">
          <ActionButton variant="outline" onClick={() => flow.selectFile(null)}>Upload Ulang</ActionButton>
          <ActionButton disabled title="Tidak ada baris valid untuk diimport" aria-describedby="imp-why">
            Import Baris Valid (0)
          </ActionButton>
        </div>
        <p id="imp-why" className="imp-muted mt-2 mb-0">Tidak ada baris valid untuk diimport</p>
      </section>
    );
  }

  if (result) {
    return (
      <>
        {fileInput}
        {file && (
          <div className="imp-card imp-filebar">
            <span className="imp-icon"><FileText size={16} /></span>
            <strong className="text-break">{file.name}</strong>
            <span className="imp-muted">{formatSize(file.size)}</span>
            <span className="imp-badge imp-tone-success">Sudah divalidasi</span>
            <div className="imp-filebar__end">
              <ActionButton variant="outline" disabled={busy !== null} onClick={pick}>
                <FileUp size={15} /> Unggah ulang
              </ActionButton>
            </div>
          </div>
        )}
        <StatusAlert tone="success">
          Validasi selesai: {result.valid.length} valid, {result.skipped.length} dilewati, {result.errors.length} error.
        </StatusAlert>
        <ValidationSummary result={result} />
        <div className="imp-footer">
          {back}
          <div className="imp-buttons">
            {cancel}
            <ActionButton
              variant="outline"
              isLoading={busy === "validate"}
              disabled={busy !== null}
              onClick={flow.validate}
            >
              Validasi Ulang
            </ActionButton>
            <ActionButton
              isLoading={busy === "import"}
              disabled={busy !== null || result.valid.length === 0}
              onClick={flow.startImport}
            >
              Import Baris Valid ({result.valid.length})
            </ActionButton>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {error && (
        <StatusAlert
          tone="danger"
          action={
            error.kind === "header" && (
              <Button variant="custom" type="button" className="btn btn-link btn-sm text-danger fw-semibold" onClick={flow.download}>
                {busy === "download" ? "Memproses..." : "Unduh Ulang Template"}
              </Button>
            )
          }
        >
          {error.alert}
        </StatusAlert>
      )}

      <section className="imp-card">
        {fileInput}
        <CardTitle
          icon={<FolderOpen size={18} />}
          aside={
            <span className={`imp-badge${error ? " imp-tone-danger" : ""}`}>
              {error ? "VALIDASI GAGAL" : "FORMAT .XLSX"}
            </span>
          }
        >
          File jadwal
        </CardTitle>

        <div
          className={`imp-drop${file ? " has-file" : ""}${dragging ? " is-dragging" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          {!file ? (
            <>
              <span className="imp-drop__icon"><FileUp size={20} /></span>
              <p className="mb-2">Tarik file ke sini atau</p>
              <Button variant="custom" type="button" className="btn btn-outline-secondary bg-white px-4" onClick={pick}>Pilih File</Button>
              <p className="imp-muted mt-2 mb-0">Hanya menerima file .xlsx, maksimal 5 MB</p>
            </>
          ) : (
            <>
              {error && <TriangleAlert size={28} className="text-danger mb-2" aria-hidden="true" />}
              <div className="imp-file">
                <span className="imp-icon"><FileText size={18} /></span>
                <div className="imp-file__info">
                  <strong className="d-block text-break">{file.name}</strong>
                  <span className="imp-muted me-2">{formatSize(file.size)}</span>
                  <span className={`imp-badge imp-tone-${error ? "danger" : "success"}`}>
                    {error?.kind === "server" ? "Belum divalidasi" : error ? "Ditolak" : "Siap divalidasi"}
                  </span>
                </div>
                <Button variant="custom" type="button" className="btn imp-soft-btn" onClick={pick}>
                  <RefreshCw size={14} /> {error ? "Ganti" : "Ganti file"}
                </Button>
                <Button variant="custom" type="button" className="btn btn-link btn-sm text-danger" onClick={() => flow.selectFile(null)}>
                  Hapus
                </Button>
              </div>
              {error && <p className="imp-detail imp-tone-danger">{error.detail}</p>}
              <p className="imp-muted mt-2 mb-0">
                Tarik dan lepas file pengganti di sini (format .xlsx, batas maksimal 5 MB).
              </p>
            </>
          )}
        </div>

        {error ? (
          <p className="imp-muted d-flex gap-2 mt-3 mb-0">
            <Info size={14} className="flex-shrink-0" />
            {error.kind === "header"
              ? `Pastikan kolom sesuai template: ${REQUIRED_HEADERS.join(", ")}`
              : error.kind === "server"
                ? "File Anda masih tersimpan di halaman ini. Coba validasi ulang."
                : "Pastikan file berformat .xlsx, tidak kosong, dan maksimal 5 MB"}
          </p>
        ) : (
          <div className="imp-note">
            <ShieldCheck size={18} className="flex-shrink-0" />
            <div>
              <h3 className="imp-subtitle">Pemeriksaan struktur data</h3>
              <p className="imp-muted mb-0">
                Klik tombol Validasi untuk memeriksa format tanggal/jam, kelas, kode mata pelajaran, dan email guru
                sebelum baris diimpor ke sistem.
              </p>
            </div>
          </div>
        )}
      </section>

      <div className="imp-footer">
        {back}
        <div className="imp-buttons">
          {error && cancel}
          {revalidate(error ? "Validasi Ulang" : "Validasi")}
        </div>
      </div>
    </>
  );
}
