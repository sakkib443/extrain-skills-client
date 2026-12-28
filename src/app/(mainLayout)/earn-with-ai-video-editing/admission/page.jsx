import AdmissionForm from "@/components/landing/AdmissionForm";

// Only for the link the office sends to people who paid by hand: kept out of search engines and
// linked from nowhere on the site
export const metadata = {
  title: "ভর্তি কনফার্মেশন | Extrain Skills",
  robots: { index: false, follow: false, nocache: true },
};

export default function Page() {
  return <AdmissionForm />;
}
