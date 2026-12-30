import { AuthLayout } from "@/components/layout/AuthLayout";
import { CompleteGoogleProfileForm } from "../components/CompleteGoogleProfileForm";

export default function CompleteGoogleRegisterPage() {
  return (
    <AuthLayout>
      <CompleteGoogleProfileForm />
    </AuthLayout>
  );
}
