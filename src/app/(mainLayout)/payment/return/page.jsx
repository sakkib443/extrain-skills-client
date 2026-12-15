import { Suspense } from "react";
import PaymentReturn from "@/components/payment/PaymentReturn";

export const metadata = {
  title: "Payment | Extrain Skills",
  // A payment result belongs to one buyer and is reached from the payment page: keep it out of search
  robots: { index: false, follow: false },
};

// Where SSLCommerz's results end up. The server has already checked the payment and opened the course
// before sending the buyer here; this page only tells them what happened.
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <PaymentReturn />
    </Suspense>
  );
}
