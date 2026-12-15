import PolicyPage from "@/components/legal/PolicyPage";

// The page picks its language in the browser; search engines and the payment gateway's reviewer read this title
export const metadata = {
  title: "Privacy Policy | Extrain Skills",
  description: "What Extrain Skills collects about you, why, who else sees it, and how to have it corrected or deleted.",
};

export default function Page() {
  return <PolicyPage slug="privacy-policy" />;
}
