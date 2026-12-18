import { API_BASE } from "./courseLink";

export const BLOG_CATEGORIES = ["Technology", "Education", "Career", "Programming", "Design", "Marketing", "Freelancing", "Tips & Tricks", "Success Stories", "Other"];
const CATEGORY_BN = {
  Technology: "প্রযুক্তি", Education: "শিক্ষা", Career: "ক্যারিয়ার", Programming: "প্রোগ্রামিং", Design: "ডিজাইন",
  Marketing: "মার্কেটিং", Freelancing: "ফ্রিল্যান্সিং", "Tips & Tricks": "টিপস", "Success Stories": "সাফল্যের গল্প", Other: "অন্যান্য",
};

export const blogHref = (blog) => `/blogs/${encodeURIComponent(blog?.slug || blog?._id || "")}`;
export const categoryLabel = (name, bn) => (bn && CATEGORY_BN[name]) || name || (bn ? "অন্যান্য" : "Other");

// Bold, links, headings and list marks taken out, for summaries
export const plainText = (text = "") =>
  String(text)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(#{2,3}|[-*]|\d+\.|>)\s+/gm, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();

// The post in the reader's language; a part that has no Bangla version shows the main one
export const inLanguage = (blog, bn) => {
  const content = (bn && blog.contentBn) || blog.content || "";
  const summary = (bn && blog.excerptBn) || blog.excerpt || plainText(content).slice(0, 170);
  return { title: (bn && blog.titleBn) || blog.title, content, summary };
};

export const readMinutes = (content) => Math.max(1, Math.round(plainText(content).split(" ").length / 180));
export const digits = (n, bn) => (bn ? new Intl.NumberFormat("bn-BD", { useGrouping: false }).format(n) : String(n));
export const blogDate = (date, bn) =>
  date ? new Date(date).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" }) : "";

// Read on the server, always fresh, so a new post shows at once. null when the API cannot be reached.
const get = async (path) => {
  try {
    const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
    if (res.status === 404) return undefined;
    const data = await res.json();
    return data?.success ? data.data : null;
  } catch {
    return null;
  }
};
export const fetchBlogs = () => get("/blogs");
export const fetchBlog = (key) => get(`/blogs/${encodeURIComponent(decodeURIComponent(String(key)))}`);
