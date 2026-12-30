import { Alert } from "@/components/ui/Alert";
import { IdentityCard } from "../components/IdentityCard";
import { ProfileDetails } from "../components/ProfileDetails";
import { SecurityActions } from "../components/SecurityActions";
import { useProfilePage } from "../hooks/useProfilePage";
import "../profile.css";

export default function ProfilePage() {
  const page = useProfilePage();
  return (
    <div className="pf-page">
      <h1 className="page-header__title hidden min-[840px]:block">Profil</h1>
      <div className="pf-layout">
        <IdentityCard name={page.user?.name ?? "Pengguna"} avatarUrl={page.user?.avatar_url} roles={page.roles} />
        <div className="pf-panel">
          <ProfileDetails title="Data akun" rows={page.account} />
          {page.school.length > 0 && (
            <ProfileDetails title="Data sekolah" rows={page.school}>
              {page.schoolFailed && (
                <Alert variant="danger" action={{ label: "Coba Lagi", onClick: page.retry }}>Sebagian data belum bisa dimuat.</Alert>
              )}
            </ProfileDetails>
          )}
          <p className="pf-note">Ada data yang salah? Hubungi Admin Sekolah untuk memperbaikinya.</p>
          <SecurityActions confirm={page.confirm} busy={page.isLoggingOut} onAsk={page.setConfirm} onLogout={() => void page.logout()} />
        </div>
      </div>
    </div>
  );
}
