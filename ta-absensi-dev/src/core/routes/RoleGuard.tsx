import { Link, Outlet } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { StatePage } from "@/components/ui/StateBox";
import { useHasRole, type Role } from "@/core/dummy/session";

export function AccessDenied({ message }: { message?: string }) {
  return (
    <StatePage
      icon={<LockKeyhole size={56} strokeWidth={1.5} />}
      title="Akses Ditolak"
      text={message ?? "Anda tidak memiliki akses ke halaman ini."}
    >
      <Link to="/dashboard" className="ui-state-page__btn">
        Kembali ke Beranda
      </Link>
    </StatePage>
  );
}

// Route layout: tampilkan child jika peran boleh, selain itu kartu "Akses Ditolak".
export function RoleGuard({
  allow,
  message,
}: {
  allow: Role[];
  message?: string;
}) {
  const ok = useHasRole(...allow);
  return ok ? <Outlet /> : <AccessDenied message={message} />;
}
