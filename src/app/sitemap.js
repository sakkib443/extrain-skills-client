import { blogHref } from "@/lib/blog";
import { SITE_URL, courseHref } from "@/lib/courseLink";
import { SAKIBUL } from "@/components/Mentors/sakibulHasan";
import { absolute, fetchList, mentorHref, mentorSlug } from "@/lib/mentors";

export const dynamic = "force-dynamic";

const PAGES = ["", "/courses", "/mentors", "/earn-with-ai-video-editing", "/events", "/about", "/contact", "/terms-and-conditions", "/privacy-policy", "/refund-policy"];

// The pages Google should know about; a new course, mentor or post comes in by itself
export default async function sitemap() {
  const [courses, mentors, blogs] = await Promise.all(["/courses", "/mentors", "/blogs"].map(fetchList));
  const rows = (list, href) => (list || []).map((x) => ({ url: SITE_URL + href(x), lastModified: x.updatedAt || undefined }));
  return [
    ...PAGES.map((path) => ({ url: SITE_URL + path })),
    ...rows(courses?.filter((c) => !c.status || /^(active|published)$/i.test(c.status)), courseHref),
    ...rows(mentors, mentorHref).map((row, i) => ({
      ...row,
      images: [mentors[i].image, ...(mentorSlug(mentors[i]) === SAKIBUL.slug ? SAKIBUL.photos.map(([file]) => `/images/mentor-gallery/${file}.webp`) : [])].filter(Boolean).map(absolute),
    })),
    ...(blogs?.length ? [{ url: `${SITE_URL}/blogs` }] : []),
    ...rows(blogs, blogHref),
  ];
}
