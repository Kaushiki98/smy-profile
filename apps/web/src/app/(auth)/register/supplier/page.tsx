import Link from "next/link";
import { AuthCard, SupplierRegisterForm } from "@/components/auth/account-forms";

export default function Page() {
  return (
    <AuthCard
      title="Supplier registration"
      lede="Supplier accounts are reviewed before listings can be approved. After sign-in you can upload verification documents from your profile."
    >
      <SupplierRegisterForm />
      <p className="mt-4 text-sm text-mute">
        Already registered?{" "}
        <Link href="/login?next=/supplier" className="text-navy">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
