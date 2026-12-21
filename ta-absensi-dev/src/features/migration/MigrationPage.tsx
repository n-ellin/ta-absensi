import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/core/store/authStore";
import { migrationService, type Preview, type MigrationRecord } from "./services/migrationService";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Info,
} from "lucide-react";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { usePresence } from "@/hooks/usePresence";
import { HistorySection } from "./HistorySection";
import { PromotionForm, type FormResult } from "./PromotionForm";
import {
  COOLDOWN_TEXT,
  EFFECTS,
  LAST_MIGRATION,
  PROMOTION_SUMMARY,
  SEMESTER_STATUS,
} from "./data/migration";
import "./migration.css";

type Stage =
  | "status"
  | "previewing"
  | "preview-error"
  | "confirm"
  | "processing"
  | "failed"
  | "success";

const S1_TEXT =
  "Tahun ajaran akan berpindah dari Semester 1 ke Semester 2. Tidak ada siswa, kelas, maupun penugasan role yang berubah.";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mg-page">
      <div>
        <h1 className="page-header__title">Migrasi Tahun Ajaran</h1>
        <p className="page-header__subtitle">
          Pindahkan semester atau naikkan kelas seluruh sekolah.
        </p>
      </div>
      {children}
    </div>
  );
}

export function MigrationPage() {
  const [params] = useSearchParams();
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [preview,setPreview] = useState<Preview | null>(null);
  const [record,setRecord] = useState<MigrationRecord | null>(null);
  const scenario = demo ? params.get("state") : null; // loading | error | busy | s2 | first
  const cooldown = !demo ? !!preview?.cooldown_warning : params.get("cooldown") === "1";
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
  const [closingDlg, setClosingDlg] = useState(false);
  const [closingConfirm, setClosingConfirm] = useState(false);
  const dlgPresence = usePresence(closeDlg && !closingDlg);
  const confirmPresence = usePresence(
    stage === "confirm" && semester === 1 && !closingConfirm,
  );
  const dlgCls = dlgPresence.state === "entering" ? "is-entering" : "is-leaving";
  const confirmCls =
    confirmPresence.state === "entering" ? "is-entering" : "is-leaving";
  const dismissDlg = () => {
    setClosingDlg(true);
    window.setTimeout(() => {
      setCloseDlg(false);
      setClosingDlg(false);
    }, 180);
  };
  const dismissConfirm = (fn: () => void) => {
    setClosingConfirm(true);
    window.setTimeout(() => {
      setClosingConfirm(false);
      fn();
    }, 180);
  };

  useEffect(() => {
    if (!demo) {
      let active = true;
      migrationService.preview().then(data => {
        if (active) { setPreview(data); setSemester(data.from_academic_year.semester); setLoaded("ready"); }
      }).catch(() => { if (active) setLoaded("error"); });
      return () => { active = false; };
    }
    if (scenario === "loading") return;
    const t = setTimeout(
      () => setLoaded(scenario === "error" && loadTry === 0 ? "error" : "ready"),
      400,
    );
    return () => clearTimeout(t);
  }, [scenario, loadTry, demo, token]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const startPreview = () => {
    setStage("previewing");
    setAcked(false);
    setAckError(false);
    if (!demo) {
      migrationService.preview().then(data => {
        setPreview(data); setSemester(data.from_academic_year.semester); setStage("confirm");
      }).catch(() => setStage("preview-error"));
      return;
    }
    const attempt = previewTry;
    timer.current = setTimeout(
      () => setStage(previewFails && attempt === 0 ? "preview-error" : "confirm"),
      500,
    );
    setPreviewTry((n) => n + 1);
  };

  const run = (sem: 1 | 2, result: FormResult | null) => {
    setRunSem(sem);
    setLastResult(result);
    setStage("processing");
    if (!demo) {
      migrationService.run({
        new_academic_year_name: result?.newYear,
        class_name_overrides: result?.overrides,
        confirm_cooldown_override: cooldown,
      }).then(data => { setRecord(data); setStage("success"); toast("Migrasi tahun ajaran berhasil"); })
        .catch(() => setStage("failed"));
      return;
    }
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
    }, 1800);
  };

  const runS1 = () => {
    if (cooldown && !acked) {
      setAckError(true);
      return;
    }
    run(1, null);
  };

  const back = () => {
    if (!demo) { setLoaded("loading"); setLoadTry(n => n + 1); }
    setStage("status");
  };
  const year = demo ? SEMESTER_STATUS.year : preview?.from_academic_year.name;
  const warning = demo ? COOLDOWN_TEXT.s1 : "Migrasi baru saja dijalankan pada " + new Date(preview?.last_migration_at ?? "").toLocaleDateString("id-ID");
  const impactKeys = ["promoted_students_count","graduated_students_count","unaffected_classless_count","created_classes_count","deactivated_old_classes_count"];
  const summary = demo ? PROMOTION_SUMMARY : PROMOTION_SUMMARY.map((row,i) => ({
    label: row.label, value: preview?.impact[impactKeys[i]] ?? 0,
  }));

  if (scenario === "busy") {
    return (
      <Shell>
        <div className="mg-banner mg-banner--warn">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <span>Proses migrasi lain sedang berjalan, coba lagi beberapa saat lagi.</span>
        </div>
        <div>
          <Button variant="custom"
            type="button"
            className="mg-btn mg-btn--outline"
            onClick={() => window.location.reload()}
          >
            <ArrowLeft size={14} /> Kembali
          </Button>
        </div>
      </Shell>
    );
  }

  if (stage === "processing") {
    return (
      <Shell>
        <div className="mg-card p-5 text-center">
          <div className="spinner-border mb-3" style={{ color: "#282333" }} aria-hidden="true" />
          <p className="fw-semibold mb-1" role="status" style={{ color: "#282333" }}>
            Sedang memproses migrasi, mohon tidak menutup halaman ini...
          </p>
          <p className="small text-secondary mb-3">
            Jangan muat ulang atau menutup tab hingga proses selesai.
          </p>
          <Button variant="custom"
            type="button"
            className="btn btn-link btn-sm text-secondary"
            onClick={() => setCloseDlg(true)}
          >
            Simulasi: tutup jendela
          </Button>
        </div>
        {dlgPresence.mounted && (
          <div
            className={`mg-backdrop presence-backdrop ${dlgCls}`}
            role="dialog"
            aria-modal="true"
          >
            <div
              className={`mg-modal text-center presence-dialog ${dlgCls}`}
              style={{ maxWidth: 400 }}
            >
              <h2 className="h6 fw-bold mb-2">Migrasi sedang diproses</h2>
              <p className="small text-secondary mb-4">
                Menutup jendela tidak akan membatalkan proses di server, mohon tunggu hingga selesai.
              </p>
              <div className="d-flex gap-2">
                <Button variant="custom"
                  type="button"
                  className="mg-btn mg-btn--outline flex-fill"
                  onClick={dismissDlg}
                >
                  Tutup jendela
                </Button>
                <Button variant="custom"
                  type="button"
                  className="mg-btn mg-btn--primary flex-fill"
                  onClick={dismissDlg}
                >
                  Tetap menunggu
                </Button>
              </div>
            </div>
          </div>
        )}
      </Shell>
    );
  }

  if (stage === "failed") {
    return (
      <Shell>
        <div className="mg-banner mg-banner--danger">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <span>
            Migrasi gagal diproses, tidak ada data yang berubah. Silakan coba lagi atau hubungi tim
            teknis.
          </span>
        </div>
        <div className="d-flex gap-2">
          <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={back}>
            <ArrowLeft size={14} /> Kembali
          </Button>
          <Button variant="custom"
            type="button"
            className="mg-btn mg-btn--primary"
            onClick={() => run(runSem, lastResult)}
          >
            Coba Lagi
          </Button>
        </div>
      </Shell>
    );
  }

  if (stage === "success") {
    return (
      <Shell>
        <div className="mg-banner mg-banner--success">
          <CheckCircle2 size={18} className="flex-shrink-0 mt-1" />
          <div>
            <div className="fw-bold">Migrasi Tahun Ajaran Berhasil</div>
            <div>
              {runSem === 1
                ? `Aktif sekarang: ${year}, Semester 2. Tidak ada siswa, kelas, atau role yang berubah.`
                : `Aktif sekarang: ${record?.to_academic_year?.name ?? lastResult?.newYear}, Semester 1.`}
            </div>
          </div>
        </div>

        {runSem === 2 && (
          <>
            <div className="mg-stats mg-stats--4">
              {summary.filter((s) => s.label !== "Tanpa kelas (dilewati)").map((s) => (
                <div className="mg-stat-card" key={s.label}>
                  <div className="mg-stat-card__num">{s.value}</div>
                  <div className="mg-stat-card__label">
                    {s.label.replace(" (dinonaktifkan)", "")}
                  </div>
                </div>
              ))}
            </div>

            {lastResult && lastResult.notes.length > 0 && (
              <div className="mg-banner mg-banner--warn">
                <AlertTriangle size={18} className="flex-shrink-0 mt-1" />
                <div>
                  <div className="fw-bold mb-1">Catatan Khusus</div>
                  {lastResult.notes.map((n) => (
                    <div key={n}>{n}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="mg-banner mg-banner--neutral">
              <Info size={18} className="flex-shrink-0 mt-1" />
              <div>
                <div className="fw-bold mb-1">Langkah berikutnya</div>
                <div>
                  Admin menetapkan Wali Kelas baru di Epic 9 (Manajemen Wali Kelas) dan membuat
                  kelas tingkat X di Epic 3 (Data Kelas), serta menindaklanjuti kasus khusus
                  pasca-migrasi bila ada.
                </div>
              </div>
            </div>
          </>
        )}

        <div className="d-flex gap-2 justify-content-end flex-wrap">
          <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={back}>
            <ArrowLeft size={14} /> Kembali
          </Button>
          <a href="#riwayat" className="mg-btn mg-btn--primary" onClick={back}>
            Lihat Riwayat Migrasi
          </a>
        </div>
      </Shell>
    );
  }

  if (stage === "previewing") {
    return (
      <Shell>
        <div className="mg-card p-5 text-center">
          <div className="spinner-border mb-3" style={{ color: "#282333" }} aria-hidden="true" />
          <p className="mb-0 small text-secondary" role="status">
            Menghitung dampak migrasi...
          </p>
        </div>
      </Shell>
    );
  }

  if (stage === "preview-error") {
    return (
      <Shell>
        <div className="mg-banner mg-banner--danger">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <span>Gagal memuat pratinjau dampak migrasi. Silakan coba lagi.</span>
        </div>
        <div className="d-flex gap-2">
          <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={back}>
            <ArrowLeft size={14} /> Kembali
          </Button>
          <Button variant="custom" type="button" className="mg-btn mg-btn--primary" onClick={startPreview}>
            Coba Lagi
          </Button>
        </div>
      </Shell>
    );
  }

  if (stage === "confirm" && semester === 2) {
    return (
      <PromotionForm
        cooldown={cooldown}
        manualYear={demo ? params.get("manualYear") === "1" : !!preview?.requires_manual_year_name}
        sourceYear={year} targetYear={demo ? undefined : preview?.target_academic_year_name ?? ""}
        warning={demo ? undefined : warning} summary={summary}
        mappings={demo ? undefined : (preview?.class_mappings ?? []).map(m => ({
          id: String(m.old_class_id), oldName: m.old_class_name, level: String(m.grade_level),
          newName: m.new_class_name, students: m.student_count,
          status: m.status === "existing_target" ? "merged" : m.status === "manual_required" ? "manual" : "auto",
        }))}
        onCancel={back}
        onSubmit={(res) => run(2, res)}
      />
    );
  }

  return (
    <Shell>
      {loaded === "loading" && (
        <div className="mg-card p-4">
          <StateBox kind="loading" />
        </div>
      )}

      {loaded === "error" && (
        <div className="mg-card p-4">
          <StateBox
            kind="error"
            text="Gagal memuat status tahun ajaran saat ini"
            onRetry={() => {
              setLoaded("loading");
              setLoadTry((n) => n + 1);
            }}
          />
        </div>
      )}

      {loaded === "ready" && (
        <>
          <div className="mg-card">
            <div className="mg-card__head">
              <span className="mg-icon-box">
                <Calendar size={16} />
              </span>
              <span>Status tahun ajaran saat ini</span>
            </div>

            <div className="mg-status-grid">
              <div>
                <div className="mg-status-item__label">Tahun ajaran</div>
                <div className="mg-status-item__val">{year}</div>
              </div>
              <div>
                <div className="mg-status-item__label">Semester aktif</div>
                <div>
                  <span className={`mg-pill ${semester === 1 ? "mg-pill--s1" : "mg-pill--s2"}`}>
                    Semester {semester}
                  </span>
                </div>
              </div>
              <div>
                <div className="mg-status-item__label">Tanggal mulai</div>
                <div className="mg-status-item__val">{demo ? SEMESTER_STATUS.start : "—"}</div>
              </div>
              <div>
                <div className="mg-status-item__label">Tanggal berakhir</div>
                <div className="mg-status-item__val">{demo ? SEMESTER_STATUS.end : "—"}</div>
              </div>
            </div>

            <div className="mg-card__foot">
              <Clock size={14} className="text-secondary flex-shrink-0" />
              <span>
                {!demo ? (preview?.last_migration_at ? new Date(preview.last_migration_at).toLocaleString("id-ID") : "Belum pernah dilakukan migrasi") : scenario === "first"
                  ? "Belum pernah dilakukan migrasi"
                  : `Migrasi terakhir: ${LAST_MIGRATION[semester === 1 ? "s1" : "s2"]}`}
              </span>
            </div>
          </div>

          <div className="mg-hero">
            <div className="mg-hero__tag">
              <span className="mg-hero__tag-icon">
                {semester === 1 ? <ArrowLeftRight size={15} /> : <GraduationCap size={16} />}
              </span>
              <span>Aksi migrasi</span>
            </div>

            {semester === 1 ? (
              <>
                <h2 className="mg-hero__title">Transisi Semester</h2>
                <p className="mg-hero__desc">{S1_TEXT}</p>
                <p className="mg-hero__desc mb-4">
                  Anda akan melihat ringkasan dampak terlebih dahulu sebelum migrasi dijalankan.
                </p>
                <Button variant="custom" type="button" className="mg-btn mg-btn--light" onClick={startPreview}>
                  <ArrowLeftRight size={15} /> Pindahkan ke Semester 2
                </Button>
              </>
            ) : (
              <>
                <h2 className="mg-hero__title">Kenaikan Kelas &amp; Tahun Ajaran Baru</h2>
                <div className="mg-hero__warn">
                  <AlertTriangle size={15} className="flex-shrink-0" />
                  <span>
                    Aksi ini memengaruhi seluruh siswa aktif sekolah dan sulit dibatalkan. Hanya
                    dijalankan 2 kali setahun.
                  </span>
                </div>
                <ul className="mg-hero__list">
                  {EFFECTS.map((e) => (
                    <li key={e}>
                      <Check size={14} className="mt-1 flex-shrink-0" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="custom" type="button" className="mg-btn mg-btn--danger" onClick={startPreview}>
                  <AlertTriangle size={15} /> Jalankan Kenaikan Kelas &amp; Buka Tahun Ajaran Baru
                </Button>
              </>
            )}
          </div>
        </>
      )}

      {confirmPresence.mounted && (
        <div
          className={`mg-backdrop presence-backdrop ${confirmCls}`}
          role="dialog"
          aria-modal="true"
          onClick={() => dismissConfirm(back)}
        >
          <div
            className={`mg-modal presence-dialog ${confirmCls}`}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="fw-bold mb-2" style={{ fontSize: "1.0625rem", color: "#282333" }}>
              Pindahkan ke Semester 2
            </h2>
            <p className="small text-secondary mb-3" style={{ lineHeight: 1.55 }}>
              {S1_TEXT}
            </p>
            {cooldown && (
              <div className="mb-3">
                <div className="mg-banner mg-banner--warn mb-2">
                  <AlertTriangle size={16} className="flex-shrink-0 mt-1" />
                  <span>{warning}</span>
                </div>
                <label className="d-flex align-items-start gap-2 small">
                  <Checkbox
                    className="mt-1"
                    checked={acked}
                    onChange={(e) => {
                      setAcked(e.target.checked);
                      setAckError(false);
                    }}
                  />
                  <span>Saya memahami risikonya dan tetap ingin melanjutkan migrasi</span>
                </label>
                {ackError && (
                  <div className="text-danger small mt-1">
                    Centang konfirmasi cooldown terlebih dahulu untuk melanjutkan migrasi
                  </div>
                )}
              </div>
            )}
            <div className="d-flex gap-2 justify-content-end mt-4">
              <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={() => dismissConfirm(back)}>
                Batal
              </Button>
              <Button variant="custom" type="button" className="mg-btn mg-btn--danger" onClick={() => dismissConfirm(runS1)}>
                Jalankan
              </Button>
            </div>
          </div>
        </div>
      )}

      <div id="riwayat">
        <HistorySection />
      </div>
    </Shell>
  );
}
