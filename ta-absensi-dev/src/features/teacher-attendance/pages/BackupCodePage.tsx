import { QrCode, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ScanFrame } from "../components/CameraScanner";
import { PageHeader } from "../components/parts";
import { ScanDesktopNotice } from "../components/ScanDesktopNotice";
import { useBackupCodePage } from "../hooks/useBackupCodePage";

export default function BackupCodePage() {
  const page = useBackupCodePage();
  if (!page.isMobile) return <ScanDesktopNotice />;
  const scanUrl = `/kehadiran-guru/scan${page.query}`;

  return (
    <div className="ta-page ta-page--phone">
      <PageHeader title="Scan Kehadiran" subtitle="Pindai QR dari HP Siswa Inti atau Wali Kelas" />
      <div className="ta-scan-box" aria-hidden="true">
        <QrCode size={48} className="opacity-25" />
        <ScanFrame />
      </div>

      <Link to={scanUrl} className="ta-backdrop" aria-label="Tutup input kode cadangan" tabIndex={-1} />
      <form className="ta-sheet" onSubmit={page.submit} noValidate aria-labelledby="kode-judul">
        <div className="ta-sheet__handle" />
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div>
            <h2 id="kode-judul" className="ta-title mb-1">Input kode cadangan</h2>
            <p className="text-secondary small mb-0">Kode ada di bawah QR dan berlaku 30 detik</p>
          </div>
          <Link to={scanUrl} className="btn btn-light btn-sm p-2 d-inline-flex" aria-label="Tutup"><X size={16} /></Link>
        </div>

        <Input
          label="Kode cadangan"
          autoComplete="off"
          autoCapitalize="characters"
          autoFocus
          placeholder={`Contoh: ${page.example}`}
          disabled={page.checking}
          className="ta-code"
          error={page.error}
          {...page.field}
        />

        <div className="d-flex gap-2">
          <Link to={scanUrl} className="btn btn-outline-secondary w-100 py-2 fw-medium">Batal</Link>
          <Button type="submit" isLoading={page.checking} disabled={page.waiting}>
            {page.checking ? "Memeriksa…" : "Konfirmasi"}
          </Button>
        </div>
      </form>
    </div>
  );
}
