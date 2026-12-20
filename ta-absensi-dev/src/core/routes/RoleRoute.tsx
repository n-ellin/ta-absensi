import { Outlet } from "react-router-dom";

import { StateCard } from "@/components/ui/StateCard";
import { hasPagePermission, type PagePermissionKey } from "@/core/config/permissions";
import { useAuth } from "@/features/auth/hooks/useAuth";

export interface RoleRouteProps {
  permission: PagePermissionKey;
}

// Guard peran di dalam MainLayout: pengguna tanpa izin melihat kartu 403
// secara inline (bukan redirect).
export function RoleRoute({ permission }: RoleRouteProps) {
  const { user } = useAuth();

  if (!hasPagePermission(user?.roles, permission)) {
    return <StateCard variant="forbidden" />;
  }

  return <Outlet />;
}
