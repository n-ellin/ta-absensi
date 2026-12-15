import { Link, Outlet } from "react-router-dom";
import { ShieldOff } from "lucide-react";
import { useDummySession, type Role } from "@/core/dummy/session";

export function AccessDenied({ message }: { message?: string }) {
  return (
    <div className="text-center py-5">
      <ShieldOff size={40} className="text-secondary mb-3" />
      <h1 className="h5 fw-bold">Tidak Punya Akses</h1>
      <p className="text-secondary small">
        {message ?? "Anda tidak memiliki izin untuk membuka halaman ini."}
      </p>
      <Link to="/" className="btn btn-outline-secondary btn-sm">
        Kembali ke Beranda
      </Link>
    </div>
  );
}

// Route layout: tampilkan child jika peran boleh, selain itu halaman "Tidak Punya Akses".
export function RoleGuard({
  allow,
  message,
}: {
  allow: Role[];
  message?: string;
}) {
  const ok = useDummySession((s) => s.roles.some((r) => allow.includes(r)));
  return ok ? <Outlet /> : <AccessDenied message={message} />;
}
