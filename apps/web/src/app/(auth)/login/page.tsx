import { Suspense } from "react";
import { AuthCard, LoginForm } from "@/components/auth/account-forms";

export default function LoginPage() {
  return (
    <AuthCard
      title="Sign in"
      lede="Buyer, supplier and staff accounts use the same door. You will land in the portal that matches your role."
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
