import { API_BASE, findCourse } from "./courseLink";

// Reads one course on the server (for page titles and share pictures)
export const fetchCourse = async (param) => {
  try {
    const res = await fetch(`${API_BASE}/courses`, { next: { revalidate: 300 } });
    const data = await res.json();
    return data?.success ? findCourse(data.data, param) : undefined;
  } catch {
    return undefined;
  }
};
