import { SITE_URL } from "@/lib/courseLink";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/checkout", "/payment", "/learn", "/learn-batch", "/login", "/register", "/auth"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
