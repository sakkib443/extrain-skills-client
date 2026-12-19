import { SITE_URL } from "@/lib/courseLink";

const title = "মেন্টরদের পরিচয় | Extrain Skills";
const description = "Extrain Skills-এ যাঁরা ওয়েব ডেভেলপমেন্ট, গ্রাফিক্স, ভিডিও এডিটিং ও এআই শেখান, তাঁদের পরিচয়, অভিজ্ঞতা ও কোর্স দেখুন।";

export const metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/mentors` },
  openGraph: { type: "website", url: `${SITE_URL}/mentors`, title, description, locale: "bn_BD", siteName: "Extrain Skills" },
};

export default function MentorsLayout({ children }) {
  return children;
}
