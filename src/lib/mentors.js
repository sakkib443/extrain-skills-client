import { API_BASE, SITE_URL } from "./courseLink";

// A mentor's page is opened by the name in its address; the old numbers still lead there
export const mentorSlug = (m) => String(m?.name || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || String(m?._id || m?.id || "");
export const mentorHref = (m) => `/mentors/${mentorSlug(m)}`;
export const findMentor = (mentors, param) => {
  const key = decodeURIComponent(String(param));
  return mentors.find((m) => mentorSlug(m) === key) || mentors.find((m) => m._id === key || m.id === key);
};
export const absolute = (url = "") => (url.startsWith("/") ? SITE_URL + url : url);

// Read on the server, always fresh. null when the API cannot be reached.
export const fetchList = async (path) => {
  try {
    const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
    const data = await res.json();
    return data?.success && Array.isArray(data.data) ? data.data : null;
  } catch {
    return null;
  }
};
