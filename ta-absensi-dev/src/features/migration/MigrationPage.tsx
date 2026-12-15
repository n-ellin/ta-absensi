import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { HistorySection } from "./HistorySection";
import { PromotionForm, type FormResult } from "./PromotionForm";
import {
  COOLDOWN_TEXT,
  EFFECTS,
  LAST_MIGRATION,
  PROMOTION_SUMMARY,
  SEMESTER_STATUS,
} from "./data/migration";

type Stage =
  | "status"
  | "previewing"
  | "preview-error"
  | "confirm" // S1: dialog, S2: form
  | "processing"
  | "failed"
  | "success";

const S1_TEXT =
  "Tahun ajaran akan berpindah dari Semester 1 ke Semester 2. Tidak ada siswa, kelas, maupun penugasan role yang berubah.";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <h1 className="h4 fw-bold mb-0">Migrasi tahun ajaran</h1>
      <p className="text-secondary small mb-4">
        Pindahkan semester atau naikkan kelas seluruh sekolah.
      </p>
      {children}
    </div>
  );
}

export function MigrationPage() {
  const [params] = useSearchParams();
  const scenario = params.get("state"); // loading | error | busy | s2 | first
  const cooldown = params.get("cooldown") === "1";
  const previewFails = params.get("preview") === "error";
  const runFails = params.get("run") === "fail";
  const toast = useToast((s) => s.show);

  const [loaded, setLoaded] = useState<"loading" | "error" | "ready">("loading");
  const [loadTry, setLoadTry] = useState(0);
  const [semester, setSemester] = useState<1 | 2>(scenario === "s2" ? 2 : 1);
  const [stage, setStage] = useState<Stage>("status");
  const [previewTry, setPreviewTry] = useState(0);
  const [acked, setAcked] = useState(false);
  const [ackError, setAckError] = useState(false);
  const [closeDlg, setCloseDlg] = useState(false);
  const [lastResult, setLastResult] = useState<FormResult | null>(null);
  const [runSem, setRunSem] = useState<1 | 2>(1);
  const [attempts, setAttempts] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (scenario === "loading") return;
    const t = setTimeout(
      () =>
        setLoaded(scenario === "error" && loadTry === 0 ? "error" : "ready"),
      600,
    );
    return () => clearTimeout(t);
  }, [scenario, loadTry]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const startPreview = () => {
    setStage("previewing");
    setAcked(false);
    setAckError(false);
    const attempt = previewTry;
    timer.current = setTimeout(
      () =>
        setStage(previewFails && attempt === 0 ? "preview-error" : "confirm"),
      800,
    );
    setPreviewTry((n) => n + 1);
  };

  const run = (sem: 1 | 2, result: FormResult | null) => {
    setRunSem(sem);
    setLastResult(result);
    setStage("processing");
    const attempt = attempts;
    setAttempts((n) => n + 1);
    timer.current = setTimeout(() => {
      if (runFails && attempt === 0) {
        setStage("failed");
        return;
      }
      if (sem === 1) setSemester(2);
      else setSemester(1);
      setStage("success");
      toast("Migrasi tahun ajaran berhasil");
    }, 2500);
  };

  const runS1 = () => {
    if (cooldown && !acked) {
      setAckError(true);
      return;
    }
    run(1, null);
  };

  const back = () => setStage("status");

  if (scenario === "busy")
    return (
      <Shell>
        <Alert variant="warning" icon={<AlertTriangle size={18} />}>
          Proses migrasi lain sedang berjalan, coba lagi beberapa saat lagi
        </Alert>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => window.location.reload()}>
          ← Kembali
        </button>
      </Shell>
    );

  if (stage === "processing")
    return (
      <Shell>
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <div className="spinner-border mb-3" aria-hidden="true" />
            <p className="mb-3" role="status">
              Sedang memproses migrasi, mohon tidak menutup halaman ini...
            </p>
            <button
              className="btn btn-link btn-sm text-secondary"
              onClick={() => setCloseDlg(true)}
            >
              Simulasi: tutup jendela
            </button>
          </div>
        </div>
        {closeDlg && (
          <>
            <div className="modal-backdrop fade show" />
            <div className="modal fade show d-block" role="dialog" aria-modal="true">
              <div className="modal-dialog modal-dialog-centered modal-sm">
                <div className="modal-content border-0 shadow text-center p-4">
                  <h2 className="h6 fw-bold">Migrasi sedang diproses</h2>
                  <p className="small text-secondary">
                    Menutup jendela tidak akan membatalkan proses di server,
                    mohon tunggu hingga selesai.
                  </p>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-outline-secondary flex-fill"
                      onClick={() => setCloseDlg(false)}
                    >
                      Tutup jendela
                    </button>
                    <button
                      className="btn btn-dark flex-fill"
                      onClick={() => setCloseDlg(false)}
                    >
                      Tetap menunggu
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </Shell>
    );

  if (stage === "failed")
    return (
      <Shell>
        <Alert variant="danger" icon={<AlertTriangle size={18} />}>
          Migrasi gagal diproses, tidak ada data yang berubah. Silakan coba lagi
          atau hubungi tim teknis.
        </Alert>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary" onClick={back}>
            ← Kembali
          </button>
          <button
            className="btn btn-dark"
            onClick={() => run(runSem, lastResult)}
          >
            Coba Lagi
          </button>
        </div>
      </Shell>
    );

  if (stage === "success")
    return (
      <Shell>
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="text-center mb-3">
              <CheckCircle2 size={40} className="text-success mb-2" />
              <h2 className="h5 fw-bold">Migrasi Tahun Ajaran Berhasil</h2>
              {runSem === 1 ? (
                <p className="text-secondary small mb-0">
                  Aktif sekarang: {SEMESTER_STATUS.year}, Semester 2. Tidak ada
                  siswa, kelas, atau role yang berubah.
                </p>
              ) : (
                <p className="text-secondary small mb-0">
                  Aktif sekarang: {lastResult?.newYear ?? "2027/2028"}, Semester 1.
                </p>
              )}
            </div>
            {runSem === 2 && (
              <>
                <div className="row g-2 text-center mb-3">
                  {PROMOTION_SUMMARY.filter((s) => s.label !== "Tanpa kelas (dilewati)").map(
                    (s) => (
                      <div className="col-6 col-md-3" key={s.label}>
                        <div className="border rounded p-2">
                          <div className="h5 fw-bold mb-0">{s.value}</div>
                          <div className="small text-secondary">
                            {s.label.replace(" (dinonaktifkan)", "")}
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>
                {lastResult && lastResult.notes.length > 0 && (
                  <div className="small mb-3">
                    <div className="fw-semibold">Catatan Khusus</div>
                    <ul className="ps-3 mb-0">
                      {lastResult.notes.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <Alert variant="info">
                  <strong>Langkah berikutnya: </strong>
                  Admin menetapkan Wali Kelas baru di Epic 9 (Manajemen Wali
                  Kelas) dan membuat kelas tingkat X di Epic 3 (Data Kelas), serta
                  menindaklanjuti kasus khusus pasca-migrasi bila ada.
                </Alert>
              </>
            )}
            <div className="d-flex gap-2 justify-content-center flex-wrap">
              <button className="btn btn-outline-secondary" onClick={back}>
                ← Kembali
              </button>
              <a href="#riwayat" className="btn btn-dark" onClick={back}>
                Lihat Riwayat Migrasi
              </a>
            </div>
          </div>
        </div>
      </Shell>
    );

  if (stage === "confirm" && semester === 2)
    return (
      <Shell>
        <PromotionForm
          cooldown={cooldown}
          manualYear={params.get("year") === "manual"}
          onCancel={back}
          onSubmit={(r) => run(2, r)}
        />
      </Shell>
    );

  const first = scenario === "first";

  return (
    <Shell>
      {loaded === "loading" && <StateBox kind="loading" />}
      {loaded === "error" && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h2 className="h6 fw-bold">Gagal memuat ringkasan dampak migrasi</h2>
            <p className="small text-secondary">
              Terjadi kesalahan saat mengambil status tahun ajaran. Periksa
              koneksi Anda lalu coba lagi.
            </p>
            <button
              className="btn btn-dark btn-sm"
              onClick={() => {
                setLoaded("loading");
                setLoadTry((n) => n + 1);
              }}
            >
              Coba Lagi
            </button>
          </div>
        </div>
      )}
      {loaded === "ready" && (
        <>
          <section className="card border-0 shadow-sm mb-3">
            <div className="card-body">
              <h2 className="h6 fw-bold mb-3">Status tahun ajaran saat ini</h2>
              <dl className="row small mb-2">
                <dt className="col-sm-3 text-secondary fw-normal">Semester aktif</dt>
                <dd className="col-sm-9 fw-semibold">Semester {semester}</dd>
                <dt className="col-sm-3 text-secondary fw-normal">Tahun ajaran</dt>
                <dd className="col-sm-9 fw-semibold">{SEMESTER_STATUS.year}</dd>
                <dt className="col-sm-3 text-secondary fw-normal">Tanggal mulai</dt>
                <dd className="col-sm-9">{SEMESTER_STATUS.start}</dd>
                <dt className="col-sm-3 text-secondary fw-normal">Tanggal berakhir</dt>
                <dd className="col-sm-9">{SEMESTER_STATUS.end}</dd>
              </dl>
              <p className="small text-secondary mb-0">
                {first
                  ? "Belum pernah menjalankan migrasi"
                  : `Migrasi terakhir: ${semester === 1 ? LAST_MIGRATION.s1 : LAST_MIGRATION.s2}`}
              </p>
            </div>
          </section>

          <section className="card border-0 shadow-sm">
            <div className="card-body">
              <h2 className="h6 fw-bold mb-3">Aksi migrasi</h2>
              {semester === 1 ? (
                <>
                  <h3 className="h6">Transisi Semester</h3>
                  <p className="small text-secondary">{S1_TEXT}</p>
                  <p className="small text-secondary">
                    Anda akan melihat ringkasan dampak terlebih dahulu sebelum
                    migrasi dijalankan.
                  </p>
                  <button className="btn btn-dark" onClick={startPreview}>
                    Pindahkan ke Semester 2
                  </button>
                </>
              ) : (
                <>
                  <h3 className="h6">Kenaikan Kelas &amp; Tahun Ajaran Baru</h3>
                  <p className="small text-secondary">
                    Aksi ini memengaruhi seluruh siswa aktif sekolah dan sulit
                    dibatalkan. Hanya dijalankan 2 kali setahun.
                  </p>
                  <ul className="small text-secondary ps-3">
                    <li>
                      Siswa kelas X dan XI naik ke tingkat berikutnya; siswa
                      kelas XII dinonaktifkan sebagai lulusan.
                    </li>
                    <li>{EFFECTS[0]}</li>
                    <li>
                      Role Wali Kelas dan Siswa Inti lama dicabut; penugasan ulang
                      dilakukan di tahun ajaran baru.
                    </li>
                  </ul>
                  <button className="btn btn-dark" onClick={startPreview}>
                    Jalankan Kenaikan Kelas &amp; Buka Tahun Ajaran Baru
                  </button>
                </>
              )}
            </div>
          </section>
        </>
      )}

      {semester === 2 && (stage === "previewing" || stage === "preview-error") && (
        <div className="mt-3">
          {stage === "previewing" ? (
            <StateBox kind="loading" />
          ) : (
            <StateBox
              kind="error"
              text="Gagal memuat ringkasan dampak migrasi"
              onRetry={startPreview}
            />
          )}
        </div>
      )}

      {semester === 1 && stage !== "status" && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow p-4">
                <h2 className="h6 fw-bold">Pindahkan ke Semester 2</h2>
                {stage === "previewing" && (
                  <>
                    <p className="small text-secondary">Memuat ringkasan dampak</p>
                    <StateBox kind="loading" />
                  </>
                )}
                {stage === "preview-error" && (
                  <>
                    <StateBox kind="error" text="Gagal memuat ringkasan dampak migrasi" />
                    <div className="d-flex gap-2 justify-content-end">
                      <button className="btn btn-outline-secondary" onClick={back}>
                        Batal
                      </button>
                      <button className="btn btn-dark" onClick={startPreview}>
                        Coba Lagi
                      </button>
                    </div>
                  </>
                )}
                {stage === "confirm" && (
                  <>
                    {cooldown && (
                      <Alert variant="warning" className="flex-column align-items-start">
                        <strong>Perhatian: </strong>
                        {COOLDOWN_TEXT.s1}
                        <br />
                        Pastikan Anda tidak menjalankan transisi Semester 1 ke 2 lalu
                        langsung Kenaikan Kelas secara tidak sengaja.
                      </Alert>
                    )}
                    {cooldown && (
                      <div className="form-check mb-2">
                        <input
                          id="ack"
                          type="checkbox"
                          className={`form-check-input ${ackError ? "is-invalid" : ""}`}
                          checked={acked}
                          onChange={(e) => {
                            setAcked(e.target.checked);
                            setAckError(false);
                          }}
                        />
                        <label htmlFor="ack" className="form-check-label small">
                          Saya memahami risikonya dan tetap ingin melanjutkan migrasi
                        </label>
                        {ackError && (
                          <div className="invalid-feedback d-block">
                            Centang konfirmasi cooldown terlebih dahulu untuk melanjutkan
                            migrasi
                          </div>
                        )}
                      </div>
                    )}
                    <p className="small text-secondary">{S1_TEXT}</p>
                    <div className="d-flex gap-2 justify-content-end">
                      <button className="btn btn-outline-secondary" onClick={back}>
                        Batal
                      </button>
                      <button className="btn btn-dark" onClick={runS1}>
                        Jalankan
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <div id="riwayat">
        <HistorySection />
      </div>
      <p className="text-secondary small mt-3 mb-0">
        Dev: tambahkan <code>?state=s2|first|loading|error|busy</code>,{" "}
        <code>&amp;cooldown=1</code>, <code>&amp;preview=error</code>,{" "}
        <code>&amp;run=fail</code>, <code>&amp;year=manual</code>,{" "}
        <code>&amp;hist=loading|error|empty|derr</code>. <Link to="/migrasi">Reset</Link>
      </p>
    </Shell>
  );
}
