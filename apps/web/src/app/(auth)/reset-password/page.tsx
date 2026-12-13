import { Suspense } from "react";
import { AuthCard, TokenForm } from "@/components/auth/account-forms";

export default function Page() {
  return (
    <AuthCard title="Choose a new password" lede="Use at least 10 characters with upper case, lower case and a number.">
      <Suspense>
        <TokenForm mode="reset" />
      </Suspense>
    </AuthCard>
  );
}
