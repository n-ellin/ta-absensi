import { Link } from "react-router-dom";
import { Upload } from "lucide-react";

// Halaman sementara: daftar jadwal belum ada di source code.
export default function ScheduleListPage() {
  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-body p-4">
        <h1 className="h4 fw-bold">Daftar Jadwal</h1>
        <p className="text-secondary small">Modul daftar jadwal belum tersedia.</p>
        <Link to="/jadwal/daftar/import" className="btn btn-dark d-inline-flex align-items-center gap-2 py-2">
          <Upload size={16} /> Import Pola Jadwal
        </Link>
      </div>
    </div>
  );
}
