import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { LoginForm } from "../components/LoginForm";

export default function LoginPage() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}
