import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { StateBox } from "@/components/ui/StateBox";
import { usePresence } from "@/hooks/usePresence";
import { HISTORY, HISTORY_DETAIL } from "./data/migration";
import "./migration.css";

type Phase = "loading" | "error" | "ready";

export function HistorySection({ isAdminPage = false }: { isAdminPage?: boolean }) {
  const [params] = useSearchParams();
  const hist = params.get("hist"); // loading | error | empty | derr
  const [phase, setPhase] = useState<Phase>("loading");
  const [attempt, setAttempt] = useState(0);
  const [detail, setDetail] = useState(false);
  const [detailErr, setDetailErr] = useState(false);
  const [closingDetail, setClosingDetail] = useState(false);
  const detailPresence = usePresence(detail && !closingDetail);
  const detailCls =
    detailPresence.state === "entering" ? "is-entering" : "is-leaving";
  const dismissDetail = () => {
    setClosingDetail(true);
    window.setTimeout(() => {
      setDetail(false);
      setClosingDetail(false);
    }, 180);
  };

  useEffect(() => {
    if (hist === "loading") return;
    const t = setTimeout(
      () => setPhase(hist === "error" && attempt === 0 ? "error" : "ready"),
      400,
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
    <div className="mg-page">
      {isAdminPage && (
        <div className="mg-followup-card">
          <div className="mg-followup-card__title">Tindak lanjut pasca-migrasi</div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/manajemen-wali-kelas" className="mg-btn mg-btn--outline">
              Manajemen Wali Kelas
            </Link>
            <Link to="/data-master/kelas" className="mg-btn mg-btn--outline">
              Data Kelas: buat kelas X
            </Link>
            <Link to="/data-master/siswa" className="mg-btn mg-btn--outline">
              Data Siswa: koreksi kelas
            </Link>
            <Link to="/manajemen-akun" className="mg-btn mg-btn--outline">
              Manajemen Akun: aktivasi/mutasi
            </Link>
          </div>
        </div>
      )}

      <section className="mg-card">
        {!isAdminPage && (
          <div className="mg-card__head justify-content-between">
            <div>
              <div>Riwayat Migrasi Tahun Ajaran</div>
              <div className="fw-normal text-secondary" style={{ fontSize: "0.78125rem" }}>
                Catatan seluruh migrasi, hanya untuk dibaca.
              </div>
            </div>
          </div>
        )}

        {phase === "loading" && (
          <div className="p-4">
            <StateBox kind="loading" />
          </div>
        )}
        {phase === "error" && (
          <div className="p-4">
            <StateBox kind="error" text="Gagal memuat riwayat migrasi" onRetry={retry} />
          </div>
        )}
        {phase === "ready" && rows.length === 0 && (
          <div className="p-4">
            <StateBox kind="empty" text="Belum ada riwayat migrasi tahun ajaran" />
          </div>
        )}

        {phase === "ready" && rows.length > 0 && (
          <>
            <div className="mg-table-wrap">
              <table className="mg-table">
                <thead>
                  <tr>
                    <th>Tanggal &amp; Waktu</th>
                    <th>Jenis</th>
                    <th>Tahun Ajaran &amp; Semester</th>
                    <th>Siswa Naik Kelas</th>
                    <th>Siswa Lulus</th>
                    <th>Kelas Baru Dibuat</th>
                    <th>Pelaku</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="text-nowrap">{r.at}</td>
                      <td>
                        <span className="mg-pill mg-pill--neutral">{r.type}</span>
                      </td>
                      <td>{r.period}</td>
                      <td>{r.promoted}</td>
                      <td>{r.graduated}</td>
                      <td>{r.newClasses}</td>
                      <td>
                        <div className="d-flex flex-column align-items-start gap-1">
                          <span>{r.actor}</span>
                          {r.note && (
                            <button
                              type="button"
                              className="mg-pill mg-pill--note"
                              onClick={openDetail}
                            >
                              Ada Catatan
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-4 py-3 border-top">
              <span className="small text-secondary">
                Menampilkan 1 sampai {rows.length} dari {rows.length} item
              </span>
              <div className="d-flex align-items-center gap-1">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  style={{ borderRadius: 8 }}
                  disabled
                >
                  <ChevronLeft size={13} /> Sebelumnya
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-dark"
                  style={{ borderRadius: 8, background: "#282333", borderColor: "#282333" }}
                >
                  1
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  style={{ borderRadius: 8 }}
                  disabled
                >
                  Berikutnya <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {detailPresence.mounted && (
        <div
          className={`mg-backdrop presence-backdrop ${detailCls}`}
          role="dialog"
          aria-modal="true"
          onClick={dismissDetail}
        >
          <div
            className={`mg-modal presence-dialog ${detailCls}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h3 className="fw-bold mb-0" style={{ fontSize: "1rem", color: "#282333" }}>
                Detail riwayat migrasi
              </h3>
              <button
                type="button"
                className="btn btn-sm p-1 border-0 text-secondary"
                aria-label="Tutup"
                onClick={dismissDetail}
              >
                <X size={18} />
              </button>
            </div>
            {detailErr ? (
              <StateBox kind="error" text="Detail riwayat migrasi tidak dapat dimuat" />
            ) : (
              <>
                <p className="small text-secondary mb-3">{HISTORY_DETAIL.title}</p>
                <ul className="small ps-3 mb-3">
                  {HISTORY_DETAIL.stats.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <div className="fw-bold small mb-1">Catatan Khusus</div>
                <ul className="small ps-3 mb-0">
                  {HISTORY_DETAIL.notes.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </>
            )}
            <div className="d-flex justify-content-end mt-4">
              <button
                type="button"
                className="mg-btn mg-btn--outline"
                onClick={dismissDetail}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
