import PolicyPage from "@/components/legal/PolicyPage";

// The page picks its language in the browser; search engines and the payment gateway's reviewer read this title
export const metadata = {
  title: "Terms & Conditions | Extrain Skills",
  description: "The terms for using the Extrain Skills website and buying its courses.",
};

export default function Page() {
  return <PolicyPage slug="terms-and-conditions" />;
}
