import { Fragment } from "react";
import { UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { DashboardSummary } from "../components/DashboardSummary";
import { ROLE_LABEL, type Role } from "@/core/dummy/session";
import { useDashboard, isStaff } from "../hooks/useDashboard";
import { DashboardHeader } from "../components/DashboardHeader";
import { StaffDashboard } from "../components/StaffDashboard";
import {
  TeacherDashboard,
  StudentDashboard,
  HomeroomDashboard,
} from "../components/ClassDashboard";
import { Badge, Empty, Shortcuts } from "../components/Widgets";
import { teacherLinks, homeroomLinks, studentLinks, upload } from "../data";
import "../dashboard.css";

const titles: Partial<Record<Role, string>> = {
  admin: "Administrasi Sekolah",
  waka_kurikulum: "Kurikulum",
  waka_kesiswaan: "Kesiswaan",
  wali_kelas: "Kelas Wali",
  guru_mapel: "Aktivitas Mengajar",
};
export function DashboardPage() {
  const { token, user } = useAuth();
  return token?.startsWith("dummy-token-")
    ? <DemoDashboard />
    : <DashboardSummary key={user?.id} />;
}

function DemoDashboard() {
  const dashboard = useDashboard();
  const { roles, card } = dashboard;
  const multi = roles.length > 1;
  const personalRoles = roles.filter((role) => !isStaff(role));
  const shortcuts = [
    ...(roles.includes("wali_kelas") && card.className ? homeroomLinks : []),
    ...(roles.includes("guru_mapel") ? teacherLinks : []),
    ...(roles.some((r) => r === "siswa" || r === "siswa_inti")
      ? studentLinks
      : []),
    ...(roles.includes("siswa_inti") ? [upload] : []),
  ];
  return (
    <div
      className={
        "db db-stack" +
        (personalRoles.length ? " db-has-personal" : "")
      }
    >
      <DashboardHeader dashboard={dashboard} />
      {!roles.length && (
        <section className="db-card">
          <Empty icon={UserRound}>
            Akun belum memiliki peran. Hubungi admin sekolah untuk mendapatkan
            akses.
          </Empty>
        </section>
      )}
      {roles.map((role) => {
        const heading = multi && (
          <div className={personalRoles.length === 1 ? "db-section-title db-desktop" : "db-section-title"}>
            <h2>
              {titles[role] ?? ROLE_LABEL[role]}
              {role === "wali_kelas" && card.className
                ? ": " + card.className
                : ""}
            </h2>
            <Badge>
              {role === "guru_mapel" ? "Guru Mapel" : ROLE_LABEL[role]}
            </Badge>
          </div>
        );
        if (isStaff(role))
          return (
            <div className="db-stack db-staff" key={role}>
              {heading}
              <StaffDashboard state={card} role={role} />
            </div>
          );
        return (
          <Fragment key={role}>
            {heading}
            {role === "wali_kelas" ? (
              <HomeroomDashboard state={card} />
            ) : role === "guru_mapel" ? (
              <TeacherDashboard state={card} />
            ) : (
              <StudentDashboard state={card} core={role === "siswa_inti"} />
            )}
          </Fragment>
        );
      })}
      <Shortcuts items={shortcuts} />
      <small className="db-note">
        Data simulasi untuk pratinjau tampilan per peran.
      </small>
    </div>
  );
}
export default DashboardPage;
