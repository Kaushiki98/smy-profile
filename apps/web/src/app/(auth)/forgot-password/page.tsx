import { Suspense } from "react";
import { AuthCard, TokenForm } from "@/components/auth/account-forms";

export default function Page() {
  return (
    <AuthCard title="Reset password" lede="We will send a link if the email belongs to an account.">
      <Suspense>
        <TokenForm mode="forgot" />
      </Suspense>
    </AuthCard>
  );
}
