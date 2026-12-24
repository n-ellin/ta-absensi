import { ArrowLeftRight, Download, Lock } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/core/store/authStore";
import type { Entry } from "../journalData";
import { CorrectionNote } from "./JournalBadges";
import { JournalDialog } from "./JournalDialog";
import { JournalMetaCard } from "./JournalMetaCard";

export function JournalDetailModal({ entry, today, teacher, busy, onDownload, onClose }: {
  entry: Entry;
  today: string;
  teacher: boolean;
  busy: boolean;
  onDownload: () => void;
  onClose: () => void;
}) {
  const user = useAuthStore((s) => s.user?.id);
  const replaced = entry.substitute_teacher && entry.substitute_teacher.user_id !== user;

  return (
    <JournalDialog
      fullPage={teacher}
      stackedFooter
      onClose={onClose}
      title="Detail Jurnal Mengajar"
      footer={
        <>
          <Button variant="outline" type="button" onClick={onClose}>Tutup</Button>
          {entry.journal && (
            <Button type="button" disabled={busy} onClick={onDownload}><Download size={14} /> <span>Unduh PDF</span></Button>
          )}
        </>
      }
    >
      <div className="journal-modal-form">
        {teacher && !replaced && entry.date < today && (
          <div className="journal-banner journal-banner--muted">
            <Lock size={16} /> <span>Sudah tidak dapat diubah (lewat hari pengisian)</span>
          </div>
        )}
        {teacher && replaced && (
          <Alert variant="info" icon={<ArrowLeftRight size={16} />}>
            Jurnal jadwal ini menjadi tanggung jawab dan diisi oleh Guru Pengganti: {entry.substitute_teacher?.name}
          </Alert>
        )}

        <JournalMetaCard entry={entry} showTeachers={!teacher} />
        <CorrectionNote entry={entry} />

        <div>
          <span className="journal-readonly-label">Materi</span>
          <div className="journal-readonly-box">{entry.journal?.materi || entry.status_label}</div>
        </div>
        <div>
          <span className="journal-readonly-label">Deskripsi Kegiatan</span>
          <div className="journal-readonly-box journal-readonly-box--tall">
            {entry.journal?.deskripsi_kegiatan || "Belum ada deskripsi kegiatan pembelajaran."}
          </div>
        </div>
      </div>
    </JournalDialog>
  );
}
