import { Link, useNavigate } from "react-router-dom";
import {
  ClipboardCheck,
  FileSpreadsheet,
  FileUp,
  GraduationCap,
  KeyRound,
  LogOut,
  MailCheck,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useState } from "react";

export default function DashboardPage() {
  const { user } = useAuth();
  const { handleLogout, handleLogoutAll, isLoggingOut } = useLogout();
  const navigate = useNavigate();
  const [scheduleId, setScheduleId] = useState("");
  const roles = user?.roles ?? [];
  const has = (r: string[]) => r.some((x) => roles.includes(x));

  const isStudent = has(["siswa", "siswa_inti"]);
  const isTeacher = has(["guru_mapel", "wali_kelas"]);
  const isStaff = has(["admin", "waka_kurikulum", "waka_kesiswaan"]);
  const isWali = has(["wali_kelas"]);
  const isSiswaInti = has(["siswa_inti"]);

  return (
    <div className="min-h-screen" style={{ background: "var(--color-bg-main)" }}>
      <nav className="navbar px-3 px-md-4" style={{ background: "var(--color-brand-primary)", color: "var(--color-text-light)" }}>
        <div className="container-fluid px-0">
          <span className="navbar-brand d-flex align-items-center gap-2 fw-bold mb-0 h5" style={{ color: "var(--color-text-light)" }}>
            <GraduationCap size={22} /> E-Absensi SMK
          </span>
          <div className="d-flex align-items-center gap-3">
            <span className="small d-none d-sm-inline" style={{ color: "var(--color-text-disabled)" }}>
              {user?.email}
            </span>
            <button
              type="button"
              className="btn btn-outline-light btn-sm d-inline-flex align-items-center gap-2"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              ) : (
                <LogOut size={16} />
              )}
              {isLoggingOut ? "Keluar..." : "Keluar"}
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-5" style={{ maxWidth: 960 }}>
        <div className="mb-4">
          <p className="fw-semibold mb-1" style={{ color: "var(--color-brand-accent)" }}>Selamat datang,</p>
          <h1 className="h3 fw-bold mb-1" style={{ color: "var(--color-text-primary)" }}>{user?.name ?? (user as any)?.full_name ?? "Pengguna"}</h1>
          <p className="mb-0" style={{ color: "var(--color-text-muted)" }}>
            Masuk sebagai <span className="fw-medium">{user?.email}</span>
          </p>
        </div>

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div className="rounded-3 d-flex align-items-center justify-content-center" style={{ width: 48, height: 48, background: "var(--color-bg-soft)", color: "var(--color-brand-primary)" }}>
                <UserRound size={24} />
              </div>
              <div>
                <h2 className="h6 fw-bold mb-0">Akun Anda</h2>
                <p className="small mb-0" style={{ color: "var(--color-text-muted)" }}>Ringkasan informasi sesi yang sedang aktif.</p>
              </div>
            </div>

            <div className="row g-3 small">
              <div className="col-sm-6">
                <div style={{ color: "var(--color-text-muted)" }}>Email</div>
                <div className="fw-medium">{user?.email ?? "-"}</div>
              </div>
              <div className="col-sm-6">
                <div style={{ color: "var(--color-text-muted)" }}>Status</div>
                <span className={`badge ${(user?.is_active ?? (user as any)?.status === "active") ? "text-bg-success" : "text-bg-secondary"}`}>
                  {(user?.is_active ?? (user as any)?.status === "active") ? "active" : "inactive"}
                </span>
              </div>
              <div className="col-sm-6">
                <div style={{ color: "var(--color-text-muted)" }}>Peran</div>
                <div className="fw-medium">{roles.length > 0 ? roles.join(", ") : "-"}</div>
              </div>
              <div className="col-sm-6">
                <div style={{ color: "var(--color-text-muted)" }}>ID Pengguna</div>
                <div className="fw-medium">{user?.id ?? "-"}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4 mt-4">
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div className="rounded-3 d-flex align-items-center justify-content-center" style={{ width: 48, height: 48, background: "var(--color-bg-soft)", color: "var(--color-brand-primary)" }}>
                <ClipboardCheck size={24} />
              </div>
              <div>
                <h2 className="h6 fw-bold mb-0">Absensi Siswa</h2>
                <p className="small mb-0" style={{ color: "var(--color-text-muted)" }}>Akses fitur absensi sesuai peran Anda.</p>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              {(isStaff || isTeacher) && (
                <>
                  <Link to="/attendance" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }}>
                    <ClipboardCheck size={18} /> Daftar Absensi
                  </Link>
                  <Link to="/attendance/recap" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }}>
                    <FileSpreadsheet size={18} /> Rekap & Ekspor
                  </Link>
                </>
              )}
              {isWali && (
                <Link to="/leave-requests/review" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }}>
                  <MailCheck size={18} /> Verifikasi Izin/Sakit
                </Link>
              )}
              {isStudent && (
                <>
                  <Link to="/my-attendance" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }}>
                    <ClipboardCheck size={18} /> Kehadiran Saya
                  </Link>
                  <Link to="/leave-requests/new" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }}>
                    <MailCheck size={18} /> Ajukan Izin/Sakit
                  </Link>
                  <Link to="/leave-requests/status" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }}>
                    <MailCheck size={18} /> Status Pengajuan
                  </Link>
                </>
              )}
              {(isSiswaInti || isStaff || isTeacher) && (
                <Link to="/permission-letters" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }}>
                  <FileUp size={18} /> Surat Izin/Dispensasi
                </Link>
              )}
            </div>

            {isTeacher && (
              <div className="mt-4 pt-3 border-top" style={{ borderColor: "var(--color-border)" }}>
                <label className="form-label small fw-semibold">Buka Form Ceklis Absensi (berdasarkan ID Jadwal)</label>
                <div className="d-flex gap-2 flex-column flex-sm-row">
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Contoh: 123"
                    value={scheduleId}
                    onChange={(e) => setScheduleId(e.target.value)}
                    style={{ maxWidth: 220 }}
                  />
                  <button
                    type="button"
                    className="btn btn-dark"
                    style={{ minHeight: 44 }}
                    onClick={() => {
                      const id = Number(scheduleId);
                      if (Number.isInteger(id) && id > 0) navigate(`/attendance/checklist/${id}`);
                    }}
                    disabled={!Number.isInteger(Number(scheduleId)) || Number(scheduleId) <= 0}
                  >
                    Buka Ceklis
                  </button>
                </div>
                <p className="small mb-0 mt-2" style={{ color: "var(--color-text-muted)" }}>
                  Gunakan ID jadwal pelajaran. Akses form mengikuti validasi backend (konfirmasi kehadiran guru / jendela fallback).
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4 mt-4">
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div className="rounded-3 d-flex align-items-center justify-content-center" style={{ width: 48, height: 48, background: "var(--color-bg-soft)", color: "var(--color-brand-primary)" }}>
                <ShieldCheck size={24} />
              </div>
              <div>
                <h2 className="h6 fw-bold mb-0">Keamanan Akun</h2>
                <p className="small mb-0" style={{ color: "var(--color-text-muted)" }}>Kelola kata sandi dan sesi aktif Anda.</p>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <Link to="/change-password" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }}>
                <KeyRound size={18} /> Ganti Kata Sandi
              </Link>
              <button type="button" className="btn btn-outline-danger d-inline-flex align-items-center gap-2" style={{ minHeight: 44 }} onClick={handleLogoutAll} disabled={isLoggingOut}>
                <LogOut size={18} /> Keluar dari Semua Perangkat
              </button>
            </div>
          </div>
        </div>
    </div>

  );
    </main >
}

