import Link from "next/link";
import { LuArrowRight, LuClock, LuNewspaper } from "react-icons/lu";
import { blogDate, blogHref, categoryLabel, digits, inLanguage, readMinutes } from "@/lib/blog";

export const BlogImage = ({ blog, className = "" }) =>
  blog.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={blog.image} alt="" loading="lazy" className={`h-full w-full object-cover ${className}`} />
  ) : (
    <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#e3f5f3] to-[#fdf0e7] text-[#0b7f79]/40"><LuNewspaper size={44} aria-hidden="true" /></span>
  );

export const BlogMeta = ({ blog, bn, className = "" }) => (
  <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-gray-500 ${className}`}>
    <span>{blogDate(blog.createdAt, bn)}</span>
    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gray-300" />
    <span className="inline-flex items-center gap-1.5"><LuClock aria-hidden="true" /> {digits(readMinutes(inLanguage(blog, bn).content), bn)} {bn ? "মিনিটের পড়া" : "min read"}</span>
  </p>
);

// wide: the one large post at the top of the blog page
const BlogCard = ({ blog, bn, wide = false }) => {
  const { title, summary } = inLanguage(blog, bn);
  return (
    <Link
      href={blogHref(blog)}
      className={`group flex h-full flex-col overflow-hidden rounded-md border border-gray-200 bg-white transition duration-300 hover:border-[#41bfb8]/60 hover:shadow-lg ${wide ? "lg:grid lg:grid-cols-[1.15fr_1fr]" : ""}`}
    >
      <div className={`overflow-hidden bg-gray-100 ${wide ? "aspect-[16/9] lg:aspect-auto lg:min-h-[340px]" : "aspect-[16/9]"}`}>
        <BlogImage blog={blog} className="transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className={`flex flex-1 flex-col ${wide ? "justify-center p-6 lg:p-9" : "p-5"}`}>
        <p className="text-[13px] font-semibold text-[#EA580C]">{categoryLabel(blog.category, bn)}</p>
        <h2 className={`mt-1.5 font-bold leading-snug text-gray-800 transition-colors group-hover:text-[#0b7f79] ${wide ? "text-2xl lg:text-[1.85rem]" : "line-clamp-2 text-lg"}`}>{title}</h2>
        <p className={`mt-2 text-[15px] leading-7 text-gray-600 ${wide ? "line-clamp-4" : "line-clamp-2"}`}>{summary}</p>
        <div className={`flex items-center justify-between gap-3 ${wide ? "mt-6" : "mt-auto pt-4"}`}>
          <BlogMeta blog={blog} bn={bn} />
          <LuArrowRight aria-hidden="true" className="shrink-0 text-lg text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#0b7f79]" />
        </div>
      </div>
    </Link>
  );
};

export default BlogCard;
