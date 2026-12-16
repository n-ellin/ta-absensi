import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Lock,
  Pencil,
  Plus,
} from "lucide-react";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { ATT_ROWS, STATUS_OPTIONS, type AttRow } from "../data/dummy";
import { CorrectionModal, DetailDrawer, type ModalVariant } from "../components/AdminDialogs";
import { PageHeader, StatusBadge } from "../components/parts";

type ListState = "default" | "loading" | "empty" | "error";
type ExportState = "" | "preparing" | "empty" | "background" | "saved";

export default function AdminAttendancePage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast((s) => s.show);
  const listState = (params.get("state") ?? "default") as ListState;
  const [from, setFrom] = useState(params.get("range") === "invalid" ? "2026-12-08" : "2026-12-01");
  const [to, setTo] = useState(params.get("range") === "invalid" ? "2026-12-01" : "2026-12-08");
  const [teacher, setTeacher] = useState("Semua");
  const [cls, setCls] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [selfOnly, setSelfOnly] = useState(false);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [editing, setEditing] = useState<number | null>(params.get("inline") ? 4 : null);
  const [draft, setDraft] = useState("Sakit, surat menyusul");
  const [drawerId, setDrawerId] = useState<number | null>(
    params.get("drawer") ? Number(params.get("drawer")) : null,
  );
  const [modal, setModal] = useState<{ id: number; variant: ModalVariant } | null>(
    params.get("modal")
      ? {
          id:
            params.get("modal") === "manual" || params.get("modal") === "manual-recorded"
              ? 1
              : 4,
          variant: params.get("modal") as ModalVariant,
        }
      : null,
  );
  const [exp, setExp] = useState<ExportState>((params.get("export") as ExportState) ?? "");
  const [rows, setRows] = useState<AttRow[]>(ATT_ROWS);
  const [tick, setTick] = useState(0);

  const invalidRange = from > to;
  const teacherOptions = useMemo(
    () => ["Semua", ...Array.from(new Set(rows.map((r) => r.scheduled)))],
    [rows],
  );
  const classOptions = useMemo(
    () => ["Semua", ...Array.from(new Set(rows.map((r) => r.cls)))],
    [rows],
  );

  const visible = useMemo(
    () =>
      rows.filter(
        (r) =>
          (teacher === "Semua" || r.scheduled === teacher) &&
          (cls === "Semua" || r.cls === cls) &&
          (status === "Semua" || r.status === status) &&
          (!selfOnly || r.selfConfirm),
      ),
    [rows, teacher, cls, status, selfOnly],
  );
  const shown = listState === "empty" ? [] : visible;
  const drawerRow = rows.find((r) => r.id === drawerId);
  const modalRow = rows.find((r) => r.id === modal?.id);

  const setState = (s: string) =>
    setParams((p) => {
      p.set("state", s);
      return p;
    });

  const doExport = () => {
    if (!shown.length) return setExp("empty");
    setExp("preparing");
    setTimeout(() => setExp("saved"), 1200);
  };

  const saveNote = (id: number) => {
    setNotes((n) => ({ ...n, [id]: draft }));
    setEditing(null);
    toast("Perubahan keterangan tersimpan");
  };

  return (
    <div className="ta-page">
      <PageHeader
        title="Kehadiran Guru"
        subtitle="Pantau dan koreksi kehadiran guru di seluruh kelas"
        actions={
          <button
            type="button"
            className="ta-btn ta-btn--primary"
            onClick={doExport}
            disabled={exp === "preparing"}
          >
            {exp === "preparing" ? (
              <Loader2 size={15} className="spinner-border spinner-border-sm border-0" />
            ) : (
              <Download size={15} />
            )}
            {exp === "preparing" ? "Menyiapkan file…" : "Export Excel"}
          </button>
        }
      />

      {exp === "saved" && (
        <Banner variant="success" onClose={() => setExp("")}>
          File tersimpan di Unduhan
        </Banner>
      )}
      {exp === "empty" && (
        <Banner variant="warning" onClose={() => setExp("")}>
          <b>Tidak ada data pada rentang ini untuk diekspor</b> — Ubah rentang tanggal atau filter,
          lalu coba lagi.
        </Banner>
      )}
      {exp === "background" && (
        <Banner variant="info" onClose={() => setExp("")}>
          <b>Sedang memproses export</b> — Anda akan menerima notifikasi begitu selesai.
        </Banner>
      )}

      <div className="ta-filter-card">
        <div className="ta-filter-row">
          <div className={`ta-date-pill${invalidRange ? " is-invalid" : ""}`}>
            <Calendar size={15} className="text-secondary flex-shrink-0" />
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              aria-label="Dari tanggal"
            />
            <span className="text-secondary">—</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              aria-label="Sampai tanggal"
            />
          </div>

          <div className="ta-select-pill">
            <span className="ta-select-pill__label">Guru :</span>
            <span className="ta-select-pill__val">{teacher}</span>
            <ChevronDown size={15} className="ta-select-pill__chev" />
            <select
              className="ta-select-pill__native"
              aria-label="Guru"
              value={teacher}
              onChange={(e) => setTeacher(e.target.value)}
            >
              {teacherOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div className="ta-select-pill">
            <span className="ta-select-pill__label">Kelas :</span>
            <span className="ta-select-pill__val">{cls}</span>
            <ChevronDown size={15} className="ta-select-pill__chev" />
            <select
              className="ta-select-pill__native"
              aria-label="Kelas"
              value={cls}
              onChange={(e) => setCls(e.target.value)}
            >
              {classOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div className="ta-select-pill">
            <span className="ta-select-pill__label">Status :</span>
            <span className="ta-select-pill__val">{status}</span>
            <ChevronDown size={15} className="ta-select-pill__chev" />
            <select
              className="ta-select-pill__native"
              aria-label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        </div>

        {invalidRange && (
          <div className="px-3 pb-2 text-danger small">Rentang tanggal tidak valid</div>
        )}

        <div className="ta-filter-subrow">
          <label className="d-inline-flex align-items-center gap-2 mb-0" style={{ cursor: "pointer" }}>
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked={selfOnly}
              onChange={(e) => setSelfOnly(e.target.checked)}
            />
            <AlertTriangle size={14} style={{ color: "#8a6525" }} />
            <span className="fw-semibold" style={{ color: "#282333" }}>
              Hanya Konfirmasi Mandiri
            </span>
          </label>
          <span className="text-secondary" style={{ fontSize: "0.78125rem" }}>
            Audit baris yang dikonfirmasi sendiri oleh guru lewat kode cadangan
          </span>
        </div>
      </div>

      <div className="ta-card">
        {listState === "loading" ? (
          <div className="p-4">
            <StateBox kind="loading" />
          </div>
        ) : listState === "error" ? (
          <div className="p-4">
            <StateBox
              kind="error"
              text="Gagal memuat data. Periksa koneksi, lalu coba lagi."
              onRetry={() => setState("default")}
            />
          </div>
        ) : !shown.length ? (
          <div className="p-4">
            <StateBox
              kind="empty"
              text="Belum ada data kehadiran guru pada rentang tanggal ini. Ubah rentang tanggal atau filter untuk melihat data lain."
            />
          </div>
        ) : (
          <>
            <div className="ta-table-wrap">
              <table className="ta-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Jam</th>
                    <th>Kelas</th>
                    <th>Guru terjadwal</th>
                    <th>Guru terkonfirmasi</th>
                    <th>Status</th>
                    <th>Keterangan</th>
                    <th className="ta-table__aksi">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.id}>
                      <td className="text-nowrap">{r.date}</td>
                      <td className="text-nowrap">{r.time}</td>
                      <td className="text-nowrap fw-medium">{r.cls}</td>
                      <td className="text-nowrap">{r.scheduled}</td>
                      <td className="text-nowrap">
                        <span>{r.confirmed}</span>
                        {(r.status === "Pengganti" || r.status === "Guru Pengganti") && (
                          <span className="ta-pill ta-pill--pengganti ms-2">Pengganti</span>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={r.status} selfConfirm={r.selfConfirm} />
                      </td>
                      <td style={{ minWidth: 160 }}>
                        {editing === r.id ? (
                          <div>
                            <input
                              className="form-control form-control-sm"
                              autoFocus
                              value={draft}
                              aria-label="Keterangan"
                              onChange={(e) => setDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveNote(r.id);
                                if (e.key === "Escape") setEditing(null);
                              }}
                            />
                            <div className="d-flex align-items-center justify-content-between gap-2 mt-1">
                              <span className="text-secondary" style={{ fontSize: "0.68rem" }}>
                                Enter simpan · Esc batal
                              </span>
                              <span className="d-flex gap-1">
                                <button
                                  type="button"
                                  className="ta-btn ta-btn--outline ta-btn--sm"
                                  onClick={() => setEditing(null)}
                                >
                                  Batal
                                </button>
                                <button
                                  type="button"
                                  className="ta-btn ta-btn--primary ta-btn--sm"
                                  onClick={() => saveNote(r.id)}
                                >
                                  Simpan
                                </button>
                              </span>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="ta-note-btn"
                            title="Tambah keterangan"
                            onClick={() => {
                              setDraft(notes[r.id] ?? (r.note === "—" ? "" : r.note));
                              setEditing(r.id);
                            }}
                          >
                            <span className="text-truncate" style={{ maxWidth: 140 }}>
                              {notes[r.id] ?? r.note}
                            </span>
                            <Pencil size={13} className="text-secondary flex-shrink-0" />
                          </button>
                        )}
                      </td>
                      <td className="ta-table__aksi">
                        <div className="d-inline-flex align-items-center gap-2">
                          <button
                            type="button"
                            className="ta-btn ta-btn--outline ta-btn--sm"
                            onClick={() => setDrawerId(r.id)}
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            className="ta-btn ta-btn--amber ta-btn--sm"
                            onClick={() =>
                              setModal({
                                id: r.id,
                                variant: r.status === "Belum Tercatat" ? "manual" : "default",
                              })
                            }
                          >
                            {r.status === "Belum Tercatat" ? (
                              <>
                                <Plus size={13} /> Catat Manual
                              </>
                            ) : (
                              <>
                                <Lock size={12} /> Koreksi Status
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ta-pagination">
              <span className="small text-secondary">
                Menampilkan 1 sampai {shown.length} dari {shown.length} data
              </span>
              <div className="d-flex align-items-center gap-1">
                <button type="button" className="ta-btn ta-btn--outline ta-btn--sm" disabled>
                  <ChevronLeft size={13} /> Sebelumnya
                </button>
                <button type="button" className="ta-btn ta-btn--primary ta-btn--sm">
                  1
                </button>
                <button type="button" className="ta-btn ta-btn--outline ta-btn--sm" disabled>
                  Berikutnya <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {drawerRow && !modal && (
        <DetailDrawer
          row={drawerRow}
          onClose={() => setDrawerId(null)}
          onCorrect={() => {
            setModal({
              id: drawerRow.id,
              variant: drawerRow.status === "Belum Tercatat" ? "manual" : "default",
            });
            setDrawerId(null);
          }}
        />
      )}

      {modal && modalRow && (
        <CorrectionModal
          key={`${modal.id}-${modal.variant}-${tick}`}
          row={modalRow}
          variant={modal.variant}
          onClose={() => setModal(null)}
          onReload={() => {
            setModal(null);
            setTick((t) => t + 1);
          }}
          onSave={(st, reason) => {
            setRows((rs) =>
              rs.map((r) =>
                r.id === modalRow.id
                  ? { ...r, status: st as AttRow["status"], note: reason }
                  : r,
              ),
            );
            setModal(null);
            toast("Kehadiran guru tersimpan");
          }}
        />
      )}
    </div>
  );
}

function Banner({
  variant,
  children,
  onClose,
}: {
  variant: "success" | "warning" | "info";
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className={`alert alert-${variant} py-2 d-flex justify-content-between align-items-center small mb-0`}
      role="status"
    >
      <span>{children}</span>
      <button type="button" className="btn-close" aria-label="Tutup" onClick={onClose} />
    </div>
  );
}
