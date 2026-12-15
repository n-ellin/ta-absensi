import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { StateBox } from "@/components/ui/StateBox";
import { HISTORY, HISTORY_DETAIL } from "./data/migration";

type Phase = "loading" | "error" | "ready";

export function HistorySection() {
  const [params] = useSearchParams();
  const hist = params.get("hist"); // loading | error | empty | derr
  const [phase, setPhase] = useState<Phase>("loading");
  const [attempt, setAttempt] = useState(0);
  const [detail, setDetail] = useState(false);
  const [detailErr, setDetailErr] = useState(false);

  useEffect(() => {
    if (hist === "loading") return; // tetap memuat
    const t = setTimeout(
      () => setPhase(hist === "error" && attempt === 0 ? "error" : "ready"),
      600,
    );
    return () => clearTimeout(t);
  }, [hist, attempt]);

  const rows = hist === "empty" ? [] : HISTORY;

  const retry = () => {
    setPhase("loading");
    setAttempt((a) => a + 1);
  };

  const openDetail = () => {
    setDetailErr(hist === "derr");
    setDetail(true);
  };

  return (
    <section className="card border-0 shadow-sm mt-4">
      <div className="card-body">
        <h2 className="h6 fw-bold mb-0">Riwayat Migrasi Tahun Ajaran</h2>
        <p className="text-secondary small mb-3">
          Catatan seluruh migrasi, hanya untuk dibaca.
        </p>

        {phase === "loading" && <StateBox kind="loading" />}
        {phase === "error" && (
          <StateBox
            kind="error"
            text="Gagal memuat riwayat migrasi"
            onRetry={retry}
          />
        )}
        {phase === "ready" && rows.length === 0 && (
          <StateBox kind="empty" text="Belum ada riwayat migrasi tahun ajaran" />
        )}
        {phase === "ready" && rows.length > 0 && (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead>
                  <tr>
                    <th>Tanggal &amp; Waktu</th>
                    <th>Jenis</th>
                    <th>Tahun Ajaran &amp; Semester</th>
                    <th className="text-end">Siswa Naik Kelas</th>
                    <th className="text-end">Siswa Lulus</th>
                    <th className="text-end">Kelas Baru Dibuat</th>
                    <th>Pelaku</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="text-nowrap">{r.at}</td>
                      <td>{r.type}</td>
                      <td>{r.period}</td>
                      <td className="text-end">{r.promoted}</td>
                      <td className="text-end">{r.graduated}</td>
                      <td className="text-end">{r.newClasses}</td>
                      <td>
                        {r.actor}
                        {r.note && (
                          <button
                            type="button"
                            className="badge text-bg-warning border-0 ms-2"
                            onClick={openDetail}
                          >
                            Ada Catatan
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 small text-secondary">
              <span>
                Menampilkan 1 sampai {rows.length} dari {rows.length} item
              </span>
              <div className="btn-group btn-group-sm">
                <button className="btn btn-outline-secondary" disabled>
                  ‹ Sebelumnya
                </button>
                <button className="btn btn-dark" disabled>
                  1
                </button>
                <button className="btn btn-outline-secondary" disabled>
                  Berikutnya ›
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {detail && (
        <>
          <div className="modal-backdrop fade show" />
          <div
            className="modal fade show d-block"
            role="dialog"
            aria-modal="true"
            onClick={() => setDetail(false)}
          >
            <div
              className="modal-dialog modal-dialog-centered"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content border-0 shadow p-4">
                <h3 className="h6 fw-bold">Detail riwayat migrasi</h3>
                {detailErr ? (
                  <StateBox
                    kind="error"
                    text="Detail riwayat migrasi tidak dapat dimuat"
                  />
                ) : (
                  <>
                    <p className="small text-secondary">{HISTORY_DETAIL.title}</p>
                    <ul className="small ps-3">
                      {HISTORY_DETAIL.stats.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <div className="fw-semibold small">Catatan Khusus</div>
                    <ul className="small ps-3">
                      {HISTORY_DETAIL.notes.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </>
                )}
                <button
                  type="button"
                  className="btn btn-outline-secondary ms-auto"
                  onClick={() => setDetail(false)}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
