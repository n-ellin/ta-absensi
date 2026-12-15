import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import {
  CLASS_MAPPINGS,
  COOLDOWN_TEXT,
  EFFECTS,
  PROMOTION_SUMMARY,
} from "./data/migration";

export interface FormResult {
  newYear: string;
  notes: string[];
}

const STATUS_LABEL = {
  auto: ["Otomatis", "text-bg-success"],
  merged: ["Sudah Ada (Digabung)", "text-bg-info"],
  manual: ["Perlu Nama Manual", "text-bg-warning"],
} as const;

export function PromotionForm({
  cooldown,
  manualYear,
  onCancel,
  onSubmit,
}: {
  cooldown: boolean;
  manualYear: boolean;
  onCancel: () => void;
  onSubmit: (r: FormResult) => void;
}) {
  const [names, setNames] = useState<Record<string, string>>({});
  const [year, setYear] = useState("");
  const [acked, setAcked] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const nameOf = (id: string, def: string) => (names[id] ?? def).trim();

  const rowError = (id: string, def: string) => {
    const v = nameOf(id, def);
    if (!v) return "Nama kelas baru wajib diisi dan tidak boleh duplikat";
    const dup = CLASS_MAPPINGS.some(
      (m) =>
        m.id !== id &&
        m.status !== "merged" &&
        nameOf(m.id, m.newName).toLowerCase() === v.toLowerCase(),
    );
    return dup ? "Nama kelas baru wajib diisi dan tidak boleh duplikat" : "";
  };

  const yearError = manualYear && !year.trim() ? "Nama tahun ajaran baru wajib diisi" : "";
  const ackError = cooldown && !acked ? "Centang konfirmasi cooldown terlebih dahulu untuk melanjutkan migrasi" : "";
  const manualRows = CLASS_MAPPINGS.filter((m) => m.status === "manual");
  const rowsOk = manualRows.every((m) => !rowError(m.id, m.newName));
  const valid = !yearError && !ackError && rowsOk;

  const submit = () => {
    setSubmitted(true);
    if (!valid) return;
    const notes = CLASS_MAPPINGS.flatMap((m) =>
      m.status === "merged"
        ? [`${m.oldName} → ${m.newName} (${m.students} siswa dipindahkan)`]
        : [],
    );
    onSubmit({ newYear: manualYear ? year.trim() : "2027/2028", notes });
  };

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body">
        <h2 className="h5 fw-bold mb-3">Tinjau kenaikan kelas</h2>

        {cooldown && (
          <>
            <Alert variant="warning">
              <strong>Perhatian: </strong>
              {COOLDOWN_TEXT.s2} Pastikan Anda tidak menjalankan transisi
              Semester 1 ke 2 lalu langsung Kenaikan Kelas secara tidak sengaja.
            </Alert>
            <div className="form-check mb-3">
              <input
                id="ack2"
                type="checkbox"
                className={`form-check-input ${submitted && ackError ? "is-invalid" : ""}`}
                checked={acked}
                onChange={(e) => setAcked(e.target.checked)}
              />
              <label htmlFor="ack2" className="form-check-label small">
                Saya memahami risikonya dan tetap ingin melanjutkan migrasi
              </label>
              {submitted && ackError && (
                <div className="invalid-feedback d-block">{ackError}</div>
              )}
            </div>
          </>
        )}

        <div className="row g-2 text-center mb-3">
          {PROMOTION_SUMMARY.map((s) => (
            <div className="col-6 col-md" key={s.label}>
              <div className="border rounded p-2 h-100">
                <div className="h5 fw-bold mb-0">{s.value}</div>
                <div className="small text-secondary">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {manualYear ? (
          <div className="mb-3">
            <Alert variant="warning">Nama tahun ajaran baru tidak terdeteksi</Alert>
            <label htmlFor="newYear" className="form-label small fw-semibold mb-1">
              Nama tahun ajaran baru
            </label>
            <input
              id="newYear"
              className={`form-control ${submitted && yearError ? "is-invalid" : ""}`}
              placeholder="Contoh: 2027/2028"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            />
            {submitted && yearError && (
              <div className="invalid-feedback">{yearError}</div>
            )}
          </div>
        ) : (
          <p className="fw-semibold mb-1">Tahun ajaran baru: 2026/2027 → 2027/2028</p>
        )}
        <p className="small text-secondary">
          Tanggal berakhir tahun ajaran lama diisi otomatis jika masih kosong.
        </p>

        <div className="table-responsive mb-3">
          <table className="table align-middle small">
            <thead>
              <tr>
                <th>Kelas Lama</th>
                <th>Tingkat Baru</th>
                <th>Nama Kelas Baru</th>
                <th>Status Pemetaan</th>
                <th className="text-end">Jumlah Siswa</th>
              </tr>
            </thead>
            <tbody>
              {CLASS_MAPPINGS.map((m) => {
                const err = m.status === "manual" ? rowError(m.id, m.newName) : "";
                const [label, cls] = STATUS_LABEL[m.status];
                return (
                  <tr key={m.id}>
                    <td>{m.oldName}</td>
                    <td>{m.level}</td>
                    <td style={{ minWidth: 180 }}>
                      {m.status === "manual" ? (
                        <>
                          <input
                            aria-label={`Nama kelas baru untuk ${m.oldName}`}
                            className={`form-control form-control-sm ${submitted && err ? "is-invalid" : ""}`}
                            placeholder="Isi nama kelas baru"
                            value={names[m.id] ?? ""}
                            onChange={(e) =>
                              setNames((n) => ({ ...n, [m.id]: e.target.value }))
                            }
                          />
                          {submitted && err && (
                            <div className="invalid-feedback">{err}</div>
                          )}
                        </>
                      ) : (
                        m.newName
                      )}
                    </td>
                    <td>
                      <span className={`badge ${cls}`}>{label}</span>
                      {m.status === "merged" && (
                        <div className="text-secondary">Tidak membuat duplikat</div>
                      )}
                    </td>
                    <td className="text-end">{m.students}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="small mb-3">
          <div className="fw-semibold">Efek yang terjadi sekaligus</div>
          <ol className="ps-3 mb-0 text-secondary">
            {EFFECTS.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ol>
        </div>

        <div className="d-flex gap-2 justify-content-end">
          <button className="btn btn-outline-secondary" onClick={onCancel}>
            Batal
          </button>
          <button className="btn btn-dark" onClick={submit}>
            Jalankan
          </button>
        </div>
      </div>
    </div>
  );
}
