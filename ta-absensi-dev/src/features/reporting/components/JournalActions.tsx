import { Download, FilePlus2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Entry } from "../journalData";
import { journalStatus } from "../utils/journal";

export type JournalActionProps = {
  view: { teacher: boolean; admin: boolean; today: string };
  busy: boolean;
  onOpen: (entry: Entry, editing: boolean) => void;
  onDownload: (entry: Entry) => void;
};

export function JournalActions({ entry, view, busy, onOpen, onDownload }: JournalActionProps & { entry: Entry }) {
  const canEdit = view.admin || (view.teacher && !entry.is_read_only && entry.date === view.today);
  if (!canEdit && journalStatus(entry) === "missed") return <>—</>;

  return (
    <div className="journal-actions">
      <Button variant="outline" onClick={() => onOpen(entry, false)}>Detail</Button>
      {canEdit && !entry.journal && (
        <Button variant={view.admin ? "outline" : "primary"} onClick={() => onOpen(entry, true)}>
          <FilePlus2 size={14} /> {view.admin ? "Isi Manual" : "Isi Jurnal"}
        </Button>
      )}
      {canEdit && entry.journal && (
        <Button variant="outline" aria-label={view.admin ? undefined : "Ubah jurnal"} onClick={() => onOpen(entry, true)}>
          <Pencil size={14} /> {view.admin && "Koreksi"}
        </Button>
      )}
      {entry.journal && (
        <Button variant="outline" aria-label="Unduh jurnal" disabled={busy} onClick={() => onDownload(entry)}>
          <Download size={14} />
        </Button>
      )}
    </div>
  );
}
