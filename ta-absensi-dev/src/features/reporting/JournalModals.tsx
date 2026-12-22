import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { TextareaField } from "@/components/ui/TextareaField";
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Download,
  FilePlus2,
  Info,
  Lock,
  MinusCircle,
  Pencil,
} from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { Entry } from "./journalData";

const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const DAYS_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function formatJournalDate(iso: string, withWeekday = false): string {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  const short = `${d} ${MONTHS_ID[m - 1] ?? m} ${y}`;
  return withWeekday ? `${DAYS_ID[dt.getDay()]}, ${short}` : short;
}

function JournalMetaCard({
  entry,
  showTeachers,
}: {
  entry: Entry;
  showTeachers?: boolean;
}) {
  return (
    <div className="journal-meta-card">
      <div className="journal-meta-grid">
        <div>
          <span>Tanggal</span>
          <strong>{formatJournalDate(entry.date, true)}</strong>
        </div>
        <div>
          <span>Jam</span>
          <strong>
            {entry.start_time}–{entry.end_time}
          </strong>
        </div>
        <div>
          <span>Kelas</span>
          <strong>{entry.class?.name || "—"}</strong>
        </div>
        <div>
          <span>Mata pelajaran</span>
          <strong>{entry.subject?.name || "—"}</strong>
        </div>
        {showTeachers && (
          <>
            <div>
              <span>Guru terjadwal</span>
              <strong>{entry.teacher?.name || "—"}</strong>
            </div>
            <div>
              <span>Guru pengganti</span>
              <strong>{entry.substitute_teacher?.name || "—"}</strong>
            </div>
          </>
        )}
      </div>
      {!showTeachers && entry.substitute_teacher && (
        <div className="journal-meta-sub">
          <ArrowLeftRight size={13} />
          <span>Diisi oleh Guru Pengganti: {entry.substitute_teacher.name}</span>
        </div>
      )}
    </div>
  );
}

interface JournalFormModalProps {
  entry?: Entry;
  admin: boolean;
  busy: boolean;
  serverError: string;
  draft: { materi?: string; deskripsi?: string };
  onDraftChange: (values: { materi: string; deskripsi: string }) => void;
  onSubmit: (values: {
    materi: string;
    deskripsi: string;
    alasan?: string;
  }) => void;
  onClose: () => void;
}

export function JournalFormModal({
  entry,
  admin,
  busy,
  serverError,
  draft,
  onDraftChange,
  onSubmit,
  onClose,
}: JournalFormModalProps) {
  const [materi, setMateri] = useState(
    () => draft.materi ?? entry?.journal?.materi ?? "",
  );
  const [deskripsi, setDeskripsi] = useState(
    () => draft.deskripsi ?? entry?.journal?.deskripsi_kegiatan ?? "",
  );
  const [alasan, setAlasan] = useState("");
  const [errors, setErrors] = useState<{
    materi?: string;
    deskripsi?: string;
    alasan?: string;
  }>({});

  if (!entry) return null;

  const isEdit = !!entry.journal;
  const hasDraft = !admin && !!(draft.materi || draft.deskripsi);
  const title = admin
    ? `${isEdit ? "Koreksi Jurnal" : "Isi Manual Jurnal"} — ${entry.teacher?.name ?? "Guru"}, ${formatJournalDate(entry.date)}`
    : isEdit
      ? "Ubah Jurnal Mengajar"
      : "Isi Jurnal Mengajar";

  function handleValidateAndSubmit() {
    const nextErrors: typeof errors = {};
    if (!materi.trim()) nextErrors.materi = "Materi pembelajaran wajib diisi.";
    if (!deskripsi.trim())
      nextErrors.deskripsi = "Deskripsi kegiatan pembelajaran wajib diisi.";
    if (admin && !alasan.trim())
      nextErrors.alasan =
        "Alasan koreksi atau pengisian manual wajib diisi untuk jejak audit.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({
      materi: materi.trim(),
      deskripsi: deskripsi.trim(),
      alasan: admin ? alasan.trim() : undefined,
    });
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!busy) handleValidateAndSubmit();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLFormElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !busy) {
      e.preventDefault();
      handleValidateAndSubmit();
    }
  }

  return (
    <Modal
      open={!!entry}
      onClose={onClose}
      variant="dialog"
      size="md"
      title={title}
    >
      <form
        className="journal-modal-form"
        onSubmit={handleFormSubmit}
        onKeyDown={handleKeyDown}
        noValidate
      >
        {admin && (
          <div className="journal-banner journal-banner--amber">
            <Pencil size={15} />
            <span>
              {isEdit
                ? "Perubahan ini akan tercatat sebagai koreksi Admin pada riwayat audit"
                : "Jurnal ini akan tercatat sebagai pengisian manual oleh Admin, bukan pengisian asli oleh guru"}
            </span>
          </div>
        )}

        <JournalMetaCard entry={entry} showTeachers={admin} />

        {admin && isEdit && entry.journal && (
          <div className="journal-current-box">
            <span className="journal-current-label">
              Materi &amp; deskripsi saat ini (diisi oleh guru)
            </span>
            <strong>{entry.journal.materi}</strong>
            <p>{entry.journal.deskripsi_kegiatan}</p>
          </div>
        )}

        {serverError && <Alert variant="danger">{serverError}</Alert>}

        <div>
          <Input
            label="Materi"
            name="materi"
            placeholder="Contoh: Dasar routing pada Laravel"
            value={materi}
            error={errors.materi}
            onChange={(e) => {
              const val = e.target.value;
              setMateri(val);
              if (errors.materi) setErrors((p) => ({ ...p, materi: undefined }));
              onDraftChange({ materi: val, deskripsi });
            }}
          />
        </div>

        <div>
          <TextareaField
            label="Deskripsi Kegiatan"
            name="deskripsi"
            rows={3}
            placeholder={
              admin
                ? "Ceritakan kegiatan pembelajaran..."
                : "Ceritakan kegiatan pembelajaran hari ini..."
            }
            value={deskripsi}
            error={errors.deskripsi}
            onChange={(e) => {
              const val = e.target.value;
              setDeskripsi(val);
              if (errors.deskripsi)
                setErrors((p) => ({ ...p, deskripsi: undefined }));
              onDraftChange({ materi, deskripsi: val });
            }}
          />
        </div>

        {admin && (
          <div>
            <TextareaField
              label={isEdit ? "Alasan Koreksi *" : "Alasan Koreksi (Wajib)"}
              name="alasan"
              rows={2}
              placeholder="Jelaskan alasan koreksi atau pengisian manual untuk jejak audit..."
              value={alasan}
              error={errors.alasan}
              onChange={(e) => {
                setAlasan(e.target.value);
                if (errors.alasan)
                  setErrors((p) => ({ ...p, alasan: undefined }));
              }}
            />
          </div>
        )}

        <div className="journal-modal-footer">
          <div className="journal-modal-hint">
            {hasDraft ? (
              <span className="journal-draft-pill">
                Draft lokal — akan disinkronkan
              </span>
            ) : !admin ? (
              <span>Ctrl + Enter untuk menyimpan · Esc untuk batal</span>
            ) : null}
          </div>
          <div className="journal-modal-actions">
            <Button
              variant="outline"
              type="button"
              disabled={busy}
              onClick={onClose}
            >
              Batal
            </Button>
            {admin ? (
              <Button variant="custom"
                type="submit"
                disabled={busy}
                className="btn journal-btn-amber"
              >
                {isEdit ? <Pencil size={14} /> : <FilePlus2 size={14} />}
                <span>
                  {busy
                    ? "Menyimpan..."
                    : isEdit
                      ? "Simpan Koreksi"
                      : "Simpan Isi Manual"}
                </span>
              </Button>
            ) : (
              <Button variant="primary" type="submit" disabled={busy}>
                <CheckCircle2 size={14} />
                <span>{busy ? "Menyimpan..." : "Simpan"}</span>
              </Button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}

interface JournalDetailModalProps {
  entry?: Entry;
  today: string;
  teacher: boolean;
  onDownload: () => void;
  onClose: () => void;
}

export function JournalDetailModal({
  entry,
  today,
  teacher,
  onDownload,
  onClose,
}: JournalDetailModalProps) {
  if (!entry) return null;

  const isLockedPastDay =
    teacher && entry.is_read_only && entry.date !== today && !entry.substitute_teacher;

  return (
    <Modal
      open={!!entry}
      onClose={onClose}
      variant="dialog"
      size="md"
      title="Detail Jurnal Mengajar"
    >
      <div className="journal-modal-form">
        {isLockedPastDay && (
          <div className="journal-banner journal-banner--muted">
            <Lock size={15} />
            <span>Sudah tidak dapat diubah (lewat hari pengisian)</span>
          </div>
        )}

        {teacher && entry.substitute_teacher && (
          <div className="journal-banner journal-banner--info">
            <ArrowLeftRight size={15} />
            <span>
              Jurnal jadwal ini menjadi tanggung jawab dan diisi oleh Guru
              Pengganti: {entry.substitute_teacher.name}
            </span>
          </div>
        )}

        <JournalMetaCard entry={entry} showTeachers={!teacher} />

        {entry.journal?.correction_reason && (
          <div className="journal-correction-callout">
            <span className="journal-badge journal-badge--corrected">
              <Pencil size={12} />{" "}
              {entry.journal.is_manual
                ? "Diisi Manual oleh Admin"
                : "Dikoreksi oleh Admin"}
            </span>
            <p>Alasan koreksi: {entry.journal.correction_reason}</p>
          </div>
        )}

        <div>
          <label className="journal-readonly-label">Materi</label>
          <div className="journal-readonly-box">
            {entry.journal?.materi || entry.status_label}
          </div>
        </div>

        <div>
          <label className="journal-readonly-label">Deskripsi Kegiatan</label>
          <div className="journal-readonly-box journal-readonly-box--tall">
            {entry.journal?.deskripsi_kegiatan ||
              "Belum ada deskripsi kegiatan pembelajaran."}
          </div>
        </div>

        <div className="journal-modal-footer">
          <div />
          <div className="journal-modal-actions">
            <Button variant="outline" type="button" onClick={onClose}>
              Tutup
            </Button>
            {entry.journal && (
              <Button variant="primary" type="button" onClick={onDownload}>
                <Download size={14} />
                <span>Unduh PDF</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

interface JournalExportModalProps {
  open: boolean;
  teacher: boolean;
  initialStart: string;
  initialEnd: string;
  busy: boolean;
  onExport: (start: string, end: string) => void;
  onClose: () => void;
}

export function JournalExportModal({
  open,
  teacher,
  initialStart,
  initialEnd,
  busy,
  onExport,
  onClose,
}: JournalExportModalProps) {
  const [start, setStart] = useState(initialStart);
  const [end, setEnd] = useState(initialEnd);
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!start || !end || start > end) {
      setError("Tanggal mulai tidak boleh melebihi tanggal akhir.");
      return;
    }
    setError("");
    onExport(start, end);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      variant="dialog"
      size="md"
      title="Export Rekap Jurnal"
      description={
        teacher
          ? "Unduh rekap jurnal Anda dalam format Excel (.xlsx)"
          : "Unduh rekap jurnal mengajar dalam format Excel (.xlsx)"
      }
    >
      <form className="journal-modal-form" onSubmit={handleSubmit}>
        <div className="journal-export-dates">
          <Input
            label="Tanggal mulai"
            type="date"
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              if (error) setError("");
            }}
          />
          <Input
            label="Tanggal akhir"
            type="date"
            value={end}
            onChange={(e) => {
              setEnd(e.target.value);
              if (error) setError("");
            }}
          />
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <div className="journal-banner journal-banner--muted">
          <Info size={16} />
          <span>
            Data dalam jumlah besar diproses di latar belakang, Anda akan
            menerima notifikasi saat file siap.
          </span>
        </div>
        <div className="journal-modal-footer">
          <div />
          <div className="journal-modal-actions">
            <Button
              variant="outline"
              type="button"
              disabled={busy}
              onClick={onClose}
            >
              Batal
            </Button>
            <Button variant="primary" type="submit" disabled={busy}>
              <Download size={14} />
              <span>{busy ? "Menyiapkan..." : "Export Excel"}</span>
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

interface JournalTeacherDrawerProps {
  open: boolean;
  teacherName: string;
  start: string;
  end: string;
  entries: Entry[];
  onDownload: (entry: Entry) => void;
  onClose: () => void;
}

export function JournalTeacherDrawer({
  open,
  teacherName,
  start,
  end,
  entries,
  onDownload,
  onClose,
}: JournalTeacherDrawerProps) {
  const [drawerPage, setDrawerPage] = useState(1);
  if (!open) return null;

  const perPage = 5;
  const totalPages = Math.max(1, Math.ceil(entries.length / perPage));
  const safePage = Math.min(drawerPage, totalPages);
  const visible = entries.slice((safePage - 1) * perPage, safePage * perPage);
  const filledCount = entries.filter((r) => r.journal).length;
  const pendingCount = entries.filter(
    (r) => !r.journal && r.status_label === "Belum Diisi",
  ).length;
  const missedCount = entries.length - filledCount - pendingCount;

  return createPortal(
    <div
      className="journal-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail Jurnal — ${teacherName}`}
      onClick={onClose}
    >
      <aside className="journal-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="journal-drawer-head">
          <Button variant="custom"
            type="button"
            className="journal-drawer-back"
            onClick={onClose}
          >
            <ArrowLeft size={15} />
            <span>Kembali</span>
          </Button>
          <h3>Detail Jurnal — {teacherName}</h3>
          <p>
            {formatJournalDate(start)} – {formatJournalDate(end)} ·{" "}
            {entries.length} jadwal pelajaran efektif
          </p>
          <div className="journal-summary-stats">
            <div className="journal-stat-item">
              <span className="journal-badge journal-badge--filled">
                <CheckCircle2 size={13} /> Terisi
              </span>
              <span>{filledCount}</span>
            </div>
            <div className="journal-stat-item">
              <span className="journal-badge journal-badge--pending">
                <Clock size={13} /> Belum Diisi
              </span>
              <span>{pendingCount}</span>
            </div>
            <div className="journal-stat-item">
              <span className="journal-badge journal-badge--missed">
                <MinusCircle size={13} /> Tidak Mengisi Jurnal
              </span>
              <span>{missedCount}</span>
            </div>
          </div>
        </div>

        <div className="journal-drawer-body">
          {visible.map((r) => (
            <div key={r.schedule_id} className="journal-drawer-card">
              <div className="journal-drawer-card-top">
                <span className="journal-drawer-date">
                  {formatJournalDate(r.date)} · {r.start_time}–{r.end_time}
                </span>
                {r.journal ? (
                  <span className="journal-badge journal-badge--filled">
                    <CheckCircle2 size={12} /> Terisi
                  </span>
                ) : r.status_label === "Belum Diisi" ? (
                  <span className="journal-badge journal-badge--pending">
                    <Clock size={12} /> Belum Diisi
                  </span>
                ) : (
                  <span className="journal-badge journal-badge--missed">
                    <MinusCircle size={12} /> {r.status_label}
                  </span>
                )}
              </div>
              <div className="journal-drawer-card-main">
                <div>
                  <strong>
                    {r.subject?.name} · {r.class?.name}
                  </strong>
                  <p>{r.journal?.materi || "—"}</p>
                </div>
                {r.journal && (
                  <Button
                    variant="outline"
                    aria-label="Unduh jurnal"
                    onClick={() => onDownload(r)}
                  >
                    <Download size={14} />
                  </Button>
                )}
              </div>
              {r.journal?.correction_reason && (
                <div className="journal-correction-callout">
                  <span className="journal-badge journal-badge--corrected">
                    <Pencil size={12} />{" "}
                    {r.journal.is_manual
                      ? "Diisi Manual oleh Admin"
                      : "Dikoreksi oleh Admin"}
                  </span>
                  <p>Alasan koreksi: {r.journal.correction_reason}</p>
                </div>
              )}
              {r.substitute_teacher && (
                <div className="journal-drawer-sub">
                  <span className="journal-badge journal-badge--sub">
                    <ArrowLeftRight size={12} /> Guru Pengganti
                  </span>
                  <span>Dikerjakan oleh {r.substitute_teacher.name}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="journal-drawer-foot">
          <Pagination
            page={safePage}
            pages={totalPages}
            total={entries.length}
            offset={(safePage - 1) * perPage}
            shown={visible.length}
            unit="jadwal"
            onPage={setDrawerPage}
          />
        </div>
      </aside>
    </div>,
    document.body,
  );
}
