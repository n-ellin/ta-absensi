import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { WebOnlyNotice } from "@/features/auth/components/WebOnlyNotice";
import { needsWebOnlyNotice } from "@/features/auth/utils/deviceInfo";

const ProtectedRoute = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user && needsWebOnlyNotice(user.roles, navigator)) {
    return <WebOnlyNotice />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
