import { AuthCard, BuyerRegisterForm } from "@/components/auth/account-forms";

export default function Page() {
  return (
    <AuthCard
      title="Buyer registration"
      lede="Tell us who you buy for. The account can raise RFQs after the email is verified and the company is approved."
    >
      <BuyerRegisterForm />
    </AuthCard>
  );
}
