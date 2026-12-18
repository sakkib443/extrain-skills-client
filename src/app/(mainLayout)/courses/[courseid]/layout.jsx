import { SITE_URL } from "@/lib/courseLink";
import { fetchCourse } from "@/lib/courseServer";

const RASTER = /\.(jpe?g|png|webp)(\?.*)?$/i;
const absolute = (url) => (/^https?:\/\//i.test(url) ? url : `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`);
const plain = (text = "") => String(text).replace(/\s+/g, " ").trim();

// The title, description and picture a shared course link shows on Facebook, Messenger and WhatsApp
export async function generateMetadata({ params }) {
  const { courseid } = await params;
  const course = await fetchCourse(courseid);
  if (!course) return { title: "Course | Extrain Skills" };

  const title = `${course.title} | Extrain Skills`;
  const description = plain(course.tagline || course.courseOverview || course.details).slice(0, 190);
  const url = `${SITE_URL}/courses/${encodeURIComponent(course.slug || course.id)}`;
  // Facebook cannot show SVG pictures, so those courses get a picture made on the fly
  const image = course.image && RASTER.test(course.image) ? absolute(course.image) : `${SITE_URL}/course-og/${encodeURIComponent(course.slug || course.id)}`;
  const images = [{ url: image, width: 1200, height: 630, alt: course.title }];

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, locale: "bn_BD", siteName: "Extrain Skills", images },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function CourseLayout({ children }) {
  return children;
}
