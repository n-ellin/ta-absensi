import { CheckCircle2, Copy, FilePlus2, Pencil, RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TextareaField } from "@/components/ui/TextareaField";
import { useJournalForm } from "../hooks/useJournalForm";
import type { Entry } from "../journalData";
import { formatJournalDate } from "../utils/journal";
import { JournalDialog } from "./JournalDialog";
import { JournalMetaCard } from "./JournalMetaCard";

const FORM_ID = "journal-form";

export function JournalFormModal({ entry, admin, onClose, onReload }: {
  entry: Entry;
  admin: boolean;
  onClose: () => void;
  onReload: () => void;
}) {
  const form = useJournalForm({ entry, admin, onClose, onReload });
  const { failure, saving, locked, blocked } = form;
  const isEdit = !!entry.journal;
  const close = () => { if (!saving) onClose(); };
  const name = admin ? (isEdit ? "Koreksi Jurnal" : "Isi Manual Jurnal") : isEdit ? "Ubah Jurnal Mengajar" : "Isi Jurnal Mengajar";

  if (failure?.kind === "gone") {
    return (
      <JournalDialog fullPage={!admin} size="sm" onClose={onClose} title={name}
        footer={<Button variant="outline" type="button" onClick={form.reload}>{admin ? "Tutup" : "Kembali ke Riwayat Jurnal"}</Button>}
      >
        <div className="journal-gone" role="alert">
          <strong>{failure.title}</strong>
          {failure.message && <p>{failure.message}</p>}
        </div>
      </JournalDialog>
    );
  }

  const SubmitIcon = !admin ? CheckCircle2 : isEdit ? Pencil : FilePlus2;
  const submitLabel = saving ? "Menyimpan..." : !admin ? "Simpan" : isEdit ? "Simpan Koreksi" : "Simpan Isi Manual";
  const alertAction =
    failure?.kind === "stale" ? { label: "Muat Ulang", onClick: form.reload }
    : locked && !isEdit ? { label: "Salin Teks Draft", onClick: () => void form.copyDraft() }
    : undefined;

  return (
    <JournalDialog
      fullPage={!admin}
      onClose={close}
      title={admin ? `${name} — ${entry.teacher?.name ?? "Guru"}, ${formatJournalDate(entry.date)}` : name}
      footer={locked ? (
        <Button variant="outline" type="button" onClick={onClose}>Tutup</Button>
      ) : (
        <>
          {!admin && <span className="journal-modal-hint">Ctrl + Enter untuk menyimpan · Esc untuk batal</span>}
          <Button variant="outline" type="button" disabled={saving} onClick={onClose}>Batal</Button>
          <Button variant={admin ? "custom" : "primary"} type="submit" form={FORM_ID} disabled={blocked} className={admin ? "btn journal-btn-amber" : ""}>
            <SubmitIcon size={14} /> <span>{submitLabel}</span>
          </Button>
        </>
      )}
    >
      <form
        id={FORM_ID}
        className="journal-modal-form"
        noValidate
        onSubmit={(e) => { e.preventDefault(); void form.submit(); }}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            void form.submit();
          }
        }}
      >
        {failure && (
          <Alert variant={failure.kind === "other" ? "danger" : "warning"} icon={failure.kind === "stale" ? <RefreshCw size={16} /> : locked ? <Copy size={16} /> : undefined} action={alertAction}>
            {failure.message}
          </Alert>
        )}
        {admin && (
          <Alert variant="warning" icon={<Pencil size={16} />}>
            {isEdit
              ? "Perubahan ini akan tercatat sebagai koreksi Admin pada riwayat audit"
              : "Jurnal ini akan tercatat sebagai pengisian manual oleh Admin, bukan pengisian asli oleh guru"}
          </Alert>
        )}

        <JournalMetaCard entry={entry} showTeachers={admin} />

        {admin && entry.journal && (
          <div className="journal-current-box">
            <span className="journal-current-label">
              Materi &amp; deskripsi saat ini (diisi oleh {entry.journal.is_manual ? "Admin" : "guru"})
            </span>
            <strong>{entry.journal.materi}</strong>
            <p>{entry.journal.deskripsi_kegiatan}</p>
          </div>
        )}

        <Input label="Materi" name="materi" containerClassName="mb-0" placeholder="Contoh: Dasar routing pada Laravel"
          value={form.values.materi} error={form.error("materi")} locked={locked} disabled={saving}
          onChange={(e) => form.set({ materi: e.target.value })} />

        <TextareaField label="Deskripsi Kegiatan" name="deskripsi" rows={3} containerClassName="mb-0"
          placeholder={admin ? "Ceritakan kegiatan pembelajaran..." : "Ceritakan kegiatan pembelajaran hari ini..."}
          value={form.values.deskripsi} error={form.error("deskripsi")} readOnly={locked} disabled={saving}
          onChange={(e) => form.set({ deskripsi: e.target.value })} />

        {admin && (
          <TextareaField label={isEdit ? "Alasan Koreksi *" : "Alasan Koreksi (Wajib)"} name="alasan" rows={2} containerClassName="mb-0"
            placeholder="Jelaskan alasan koreksi atau pengisian manual untuk jejak audit..."
            value={form.values.alasan} error={form.error("alasan")} disabled={saving}
            onChange={(e) => form.set({ alasan: e.target.value })} />
        )}

        {!admin && form.isDraft && <span className="journal-draft-pill">Draft lokal — belum terkirim</span>}
      </form>
    </JournalDialog>
  );
}
