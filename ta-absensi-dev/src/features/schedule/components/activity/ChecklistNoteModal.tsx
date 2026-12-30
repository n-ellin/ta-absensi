import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal/Modal";
import { TextareaField } from "@/components/ui/TextareaField";
import type { useChecklistNote } from "../../hooks/useChecklistNote";

export function ChecklistNoteModal({ note }: { note: ReturnType<typeof useChecklistNote> }) {
  return (
    <Modal
      open
      onClose={note.close}
      variant="dialog"
      title={`Catatan — ${note.target?.student_name}`}
      description="Opsional, maksimal 255 karakter"
      footer={
        <>
          <Button type="button" variant="outline" onClick={note.close}>Batal</Button>
          <Button type="button" disabled={!!note.error} onClick={note.save}>Simpan catatan</Button>
        </>
      }
    >
      <TextareaField
        aria-label="Catatan"
        rows={5}
        autoFocus
        containerClassName="mb-0"
        value={note.value}
        error={note.error}
        helperText={`${note.value.trim().length}/255`}
        onChange={(e) => note.setValue(e.target.value)}
      />
    </Modal>
  );
}
