import BlogBrowser from "@/components/blog/BlogBrowser";
import { fetchBlogs } from "@/lib/blog";
import { SITE_URL } from "@/lib/courseLink";

export const dynamic = "force-dynamic";

const title = "ব্লগ | Extrain Skills";
const description = "ওয়েব, ডিজাইন, ভিডিও এডিটিং আর এআই নিয়ে সহজ ভাষায় লেখা।";
export const metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/blogs` },
  openGraph: { type: "website", url: `${SITE_URL}/blogs`, title, description, locale: "bn_BD", siteName: "Extrain Skills" },
};

export default async function BlogsPage() {
  const blogs = await fetchBlogs();
  return <BlogBrowser blogs={blogs ?? null} />;
}
