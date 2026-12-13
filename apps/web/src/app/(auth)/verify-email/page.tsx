import { Suspense } from "react";
import { AuthCard, TokenForm } from "@/components/auth/account-forms";

export default function Page() {
  return (
    <AuthCard title="Verify email" lede="Confirm the address used for this registration.">
      <Suspense>
        <TokenForm mode="verify" />
      </Suspense>
    </AuthCard>
  );
}
