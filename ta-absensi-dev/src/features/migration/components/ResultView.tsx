import { AlertTriangle, ArrowLeft, CheckCircle2, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { MigrationRecord, Preview } from "../services/migrationService";
import { mergedClassLines } from "../utils";
import { StatCards } from "./StatCards";

export function ResultView({
  record,
  preview,
  onBack,
}: {
  record: MigrationRecord;
  preview: Preview | null;
  onBack: () => void;
}) {
  const promotion = record.type === "grade_promotion";
  const merged = mergedClassLines(record, preview);
  return (
    <>
      <Alert variant="success" icon={<CheckCircle2 size={20} />}>
        <strong className="mg-note__title">Migrasi Tahun Ajaran Berhasil</strong>
        <span className="mg-note__text">
          {promotion
            ? `Aktif sekarang: ${record.to_academic_year?.name}, Semester 1.`
            : `Aktif sekarang: ${record.from_academic_year.name}, Semester 2. Tidak ada siswa, kelas, atau role yang berubah.`}
        </span>
      </Alert>

      {promotion && (
        <>
          <StatCards
            items={[
              ["Siswa naik kelas", record.promoted_students_count],
              ["Siswa lulus", record.graduated_students_count],
              ["Kelas baru dibuat", record.created_classes_count],
              ["Kelas lama dinonaktifkan", record.notes?.deactivated_old_classes_count ?? 0],
            ]}
          />
          {merged.length > 0 && (
            <Alert variant="warning" icon={<AlertTriangle size={20} />}>
              <strong className="mg-note__title">Catatan Khusus</strong>
              {merged.map((line) => (
                <span className="mg-note__text" key={line}>
                  {line}
                </span>
              ))}
            </Alert>
          )}
          <div className="mg-next">
            <Info size={20} className="flex-shrink-0" />
            <div>
              <strong className="mg-note__title">Langkah berikutnya</strong>
              <span className="mg-note__text">
                Admin menetapkan Wali Kelas baru di menu Manajemen Wali Kelas dan membuat kelas tingkat X
                di menu Data Master › Kelas, serta menindaklanjuti kasus khusus pasca-migrasi bila ada.
              </span>
            </div>
          </div>
        </>
      )}

      <div className="mg-actions">
        <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={onBack}>
          <ArrowLeft size={14} /> Kembali
        </Button>
        <Link to="/migrasi-tahun-ajaran/riwayat" className="mg-btn mg-btn--primary">
          Lihat Riwayat Migrasi
        </Link>
      </div>
    </>
  );
}
