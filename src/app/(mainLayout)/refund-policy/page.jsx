import PolicyPage from "@/components/legal/PolicyPage";

// The page picks its language in the browser; search engines and the payment gateway's reviewer read this title
export const metadata = {
  title: "Refund Policy | Extrain Skills",
  description: "When you can get your money back for an Extrain Skills course, and how it reaches you.",
};

export default function Page() {
  return <PolicyPage slug="refund-policy" />;
}
