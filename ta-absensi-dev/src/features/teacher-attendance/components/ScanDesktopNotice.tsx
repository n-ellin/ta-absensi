import { Info } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader, ResultCard, TeacherTabs } from "./parts";

export function ScanDesktopNotice() {
  return (
    <div className="ta-page">
      <PageHeader title="Scan Kehadiran" subtitle="Konfirmasi kehadiran mengajar lewat QR atau kode cadangan" />
      <TeacherTabs />
      <div className="ta-narrow">
        <ResultCard
          tone="muted"
          icon={<Info size={22} />}
          title="Scan hanya tersedia di HP"
          text="Buka E-Absensi lewat browser di HP Anda untuk memindai QR atau memasukkan kode cadangan dari Siswa Inti atau Wali Kelas."
        />
        <Link to="/kehadiran-guru/riwayat" className="btn btn-outline-secondary align-self-center px-4 py-2 fw-medium">
          Lihat Riwayat Kehadiran
        </Link>
      </div>
    </div>
  );
}
