import { Fragment } from "react";
import { UserRound } from "lucide-react";
import type { Role } from "@/core/dummy/session";
import { DashboardHeader } from "../components/DashboardHeader";
import { StaffDashboard } from "../components/StaffDashboard";
import { HomeroomDashboard, StudentDashboard, TeacherDashboard } from "../components/ClassDashboard";
import { Badge, Empty, Shortcuts } from "../components/Widgets";
import { roleLabels } from "../data";
import { isStaff, useDashboard } from "../hooks/useDashboard";
import "../dashboard.css";

const titles: Partial<Record<Role, string>> = {
  admin: "Administrasi Sekolah",
  waka_kurikulum: "Kurikulum",
  waka_kesiswaan: "Kesiswaan",
  wali_kelas: "Kelas Wali",
  guru_mapel: "Aktivitas Mengajar",
};

export function DashboardPage() {
  const dashboard = useDashboard();
  const { sections, klass, summary, shortcuts, demo } = dashboard;
  return (
    <div className="db db-stack">
      <DashboardHeader dashboard={dashboard} />
      {!sections.length && (
        <section className="db-card">
          <Empty icon={UserRound}>
            Akun belum memiliki peran. Hubungi admin sekolah untuk mendapatkan akses.
          </Empty>
        </section>
      )}
      {sections.map((role) => (
        <Fragment key={role}>
          {sections.length > 1 && (
            <div className="db-section-title">
              <h2>
                {titles[role] ?? roleLabels[role]}
                {role === "wali_kelas" && klass.data?.name && <span className="db-desktop"> — {klass.data.name}</span>}
              </h2>
              <Badge className={"db-role-" + role}>{roleLabels[role]}</Badge>
            </div>
          )}
          {isStaff(role) ? <StaffDashboard role={role} summary={summary} />
            : role === "wali_kelas" ? <HomeroomDashboard dashboard={dashboard} />
            : role === "guru_mapel" ? <TeacherDashboard dashboard={dashboard} />
            : <StudentDashboard dashboard={dashboard} core={role === "siswa_inti"} />}
        </Fragment>
      ))}
      <Shortcuts title="Pintasan" items={shortcuts} />
      {demo && <small className="db-note">Data simulasi untuk pratinjau tampilan per peran.</small>}
    </div>
  );
}
export default DashboardPage;
