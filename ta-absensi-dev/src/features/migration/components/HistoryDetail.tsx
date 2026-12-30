import { AlertTriangle } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { StateBox } from "@/components/ui/StateBox";
import { Dialog } from "@/features/accounts/components/Dialog";
import type { MigrationRecord } from "../services/migrationService";
import { longDate, noteLines, TYPE_LABEL } from "../utils";

const statLines = (record: MigrationRecord) => {
  const { notes = {} } = record;
  return [
    ["Siswa naik kelas", record.promoted_students_count],
    ["Siswa lulus", record.graduated_students_count],
    ["Kelas baru dibuat", record.created_classes_count],
    ["Kelas lama dinonaktifkan", notes.deactivated_old_classes_count ?? 0],
    ["Role Wali Kelas dicabut", notes.revoked_wali_kelas_roles_count ?? 0],
    ["Siswa Inti direset", notes.reset_siswa_inti_count ?? 0],
  ] as const;
};

export function HistoryDetail({
  detail,
  onClose,
}: {
  detail: MigrationRecord | "loading" | "error";
  onClose: () => void;
}) {
  return (
    <Dialog drawer title="Detail riwayat migrasi" icon={null} onClose={onClose}>
      {(close) => (
        <div className="ac-body mg-detail">
          {detail === "loading" && <StateBox kind="loading" />}
          {detail === "error" && <StateBox kind="error" text="Detail riwayat migrasi tidak dapat dimuat" />}
          {typeof detail !== "string" && (
            <>
              <p className="mg-note__text mb-0">
                {TYPE_LABEL[detail.type]}, {longDate(detail.executed_at)} oleh {detail.executed_by.name}
              </p>
              <ul className="mg-detail__stats">
                {statLines(detail).map(([label, value]) => (
                  <li key={label}>
                    {label}: {value}
                  </li>
                ))}
              </ul>
              <Alert variant="warning" icon={<AlertTriangle size={20} />}>
                <strong className="mg-note__title">Catatan Khusus</strong>
                {noteLines(detail.notes).map((line) => (
                  <span className="mg-note__text" key={line}>
                    {line}
                  </span>
                ))}
              </Alert>
            </>
          )}
          <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={close}>
            Tutup
          </Button>
        </div>
      )}
    </Dialog>
  );
}
