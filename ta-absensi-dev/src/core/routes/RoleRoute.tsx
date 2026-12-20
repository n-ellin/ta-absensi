import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';

type Props = { roles: string[] };

export default function RoleRoute({ roles }: Props) {
  const { user } = useAuth();
  const userRoles = user?.roles ?? [];
  const ok = roles.some((r) => userRoles.includes(r));
  if (!ok) return <Navigate to="/error/403" replace />;
  return <Outlet />;
}
