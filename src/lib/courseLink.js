// Where the site lives, for links that leave it (shares, Facebook, WhatsApp)
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://extrainskills.com").replace(/\/+$/, "");
export const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") + "/api";

// A course is opened by its name in the address (the slug). The old number still works for links already shared.
const part = (course) => encodeURIComponent(course?.slug || course?.id || course?._id || "");
export const courseHref = (course) => `/courses/${part(course)}`;
export const checkoutHref = (course) => `/checkout/${part(course)}`;

// The course an address points to: its slug, or the old number
export const findCourse = (courses, param) => {
  if (!param || !Array.isArray(courses)) return undefined;
  const key = decodeURIComponent(String(param));
  return courses.find((c) => c.slug === key) || courses.find((c) => String(c.id) === key);
};
