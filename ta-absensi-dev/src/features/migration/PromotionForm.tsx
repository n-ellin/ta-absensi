import { Checkbox } from "@/components/ui/Checkbox";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useState } from "react";
import { AlertTriangle, Info } from "lucide-react";
import {
  CLASS_MAPPINGS,
  COOLDOWN_TEXT,
  EFFECTS,
  PROMOTION_SUMMARY,
} from "./data/migration";

export interface FormResult {
  newYear: string;
  notes: string[];
  overrides: {old_class_id: number; new_class_name: string}[];
}

const STATUS_LABEL = {
  auto: ["Otomatis", "mg-pill mg-pill--neutral"],
  merged: ["Sudah Ada (Digabung)", "mg-pill mg-pill--s1"],
  manual: ["Perlu Nama Manual", "mg-pill mg-pill--s2"],
} as const;

export function PromotionForm({
  cooldown,
  manualYear, mappings = CLASS_MAPPINGS, summary = PROMOTION_SUMMARY, sourceYear = "2026/2027", targetYear = "2027/2028", warning = COOLDOWN_TEXT.s2,
  onCancel,
  onSubmit,
}: {
  cooldown: boolean;
  manualYear: boolean;
  mappings?: typeof CLASS_MAPPINGS; summary?: typeof PROMOTION_SUMMARY; sourceYear?: string; targetYear?: string; warning?: string;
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
    const dup = mappings.some(
      (m) =>
        m.id !== id &&
        m.status !== "merged" &&
        nameOf(m.id, m.newName).toLowerCase() === v.toLowerCase(),
    );
    return dup ? "Nama kelas baru wajib diisi dan tidak boleh duplikat" : "";
  };

  const yearError = manualYear && !year.trim() ? "Nama tahun ajaran baru wajib diisi" : "";
  const ackError =
    cooldown && !acked
      ? "Centang konfirmasi cooldown terlebih dahulu untuk melanjutkan migrasi"
      : "";
  const manualRows = mappings.filter((m) => m.status === "manual");
  const rowsOk = manualRows.every((m) => !rowError(m.id, m.newName));
  const valid = !yearError && !ackError && rowsOk;

  const submit = () => {
    setSubmitted(true);
    if (!valid) return;
    const notes = mappings.flatMap((m) =>
      m.status === "merged"
        ? [`${m.oldName} → ${m.newName} (${m.students} siswa dipindahkan)`]
        : [],
    );
    onSubmit({ newYear: manualYear ? year.trim() : targetYear, notes, overrides: manualRows.map(m => ({old_class_id: Number(m.id), new_class_name: nameOf(m.id,m.newName)})) });
  };

  return (
    <div className="mg-page">
      <h1 className="page-header__title">Tinjau kenaikan kelas</h1>

      {cooldown && (
        <div className="mg-banner mg-banner--warn flex-column">
          <div className="d-flex align-items-start gap-2">
            <AlertTriangle size={16} className="flex-shrink-0 mt-1" />
            <span>
              <strong>Perhatian: </strong>
              {warning} Pastikan Anda tidak menjalankan transisi Semester 1 ke 2 lalu
              langsung Kenaikan Kelas secara tidak sengaja.
            </span>
          </div>
          <label className="d-flex align-items-center gap-2 small mt-1">
            <Checkbox
              className="mt-0"
              checked={acked}
              onChange={(e) => setAcked(e.target.checked)}
            />
            <span>Saya memahami risikonya dan tetap ingin melanjutkan migrasi</span>
          </label>
          {submitted && ackError && <div className="text-danger small">{ackError}</div>}
        </div>
      )}

      <div className="mg-stats">
        {summary.map((s) => (
          <div className="mg-stat-card" key={s.label}>
            <div className="mg-stat-card__num">{s.value}</div>
            <div className="mg-stat-card__label">{s.label}</div>
          </div>
        ))}
      </div>

      {manualYear ? (
        <div className="mg-card p-3">
          <div className="mg-banner mg-banner--warn mb-3">
            <AlertTriangle size={16} className="flex-shrink-0" />
            <span>Nama tahun ajaran baru tidak terdeteksi</span>
          </div>
          <label htmlFor="newYear" className="form-label small fw-semibold mb-1">
            Nama tahun ajaran baru
          </label>
          <Input
            containerClassName="mb-0"
            id="newYear"
            error={submitted ? yearError : undefined}
            style={{ maxWidth: 320, borderRadius: 10 }}
            placeholder="Contoh: 2027/2028"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
      ) : (
        <div className="mg-banner mg-banner--info">
          <Info size={17} className="flex-shrink-0 mt-1" />
          <div>
            <div className="fw-bold">Tahun ajaran baru: {sourceYear} → {targetYear}</div>
            <div>Tanggal berakhir tahun ajaran lama diisi otomatis jika masih kosong.</div>
          </div>
        </div>
      )}

      <div className="mg-card">
        <div className="mg-table-wrap">
          <Table className="mg-table">
            <thead>
              <tr>
                <th>Kelas Lama</th>
                <th>Tingkat Baru</th>
                <th>Nama Kelas Baru</th>
                <th>Status Pemetaan</th>
                <th>Jumlah Siswa</th>
              </tr>
            </thead>
            <tbody>
              {mappings.map((m) => {
                const err = m.status === "manual" ? rowError(m.id, m.newName) : "";
                const [label, cls] = STATUS_LABEL[m.status];
                return (
                  <tr key={m.id}>
                    <td className="fw-medium">{m.oldName}</td>
                    <td>{m.level}</td>
                    <td style={{ minWidth: 180 }}>
                      {m.status === "manual" ? (
                        <>
                          <Input
                            containerClassName="mb-0"
                            aria-label={`Nama kelas baru untuk ${m.oldName}`}
                            className="form-control-sm"
                            error={submitted ? err : undefined}
                            style={{ borderRadius: 8 }}
                            placeholder="Isi nama kelas baru"
                            value={names[m.id] ?? ""}
                            onChange={(e) =>
                              setNames((n) => ({ ...n, [m.id]: e.target.value }))
                            }
                          />
                        </>
                      ) : (
                        m.newName
                      )}
                    </td>
                    <td>
                      <span className={cls}>{label}</span>
                      {m.status === "merged" && (
                        <div className="text-secondary mt-1" style={{ fontSize: "0.72rem" }}>
                          Tidak membuat duplikat
                        </div>
                      )}
                    </td>
                    <td className="fw-medium">{m.students}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      </div>

      <div className="mg-banner mg-banner--info">
        <Info size={17} className="flex-shrink-0 mt-1" />
        <div>
          <div className="fw-bold mb-1">Efek yang terjadi sekaligus</div>
          <ol className="ps-3 mb-0">
            {EFFECTS.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mg-action-bar">
        <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={onCancel}>
          Batal
        </Button>
        <Button variant="custom" type="button" className="mg-btn mg-btn--danger" onClick={submit}>
          Jalankan
        </Button>
      </div>
    </div>
  );
}
