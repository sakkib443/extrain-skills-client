import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import BlogArticle from "@/components/blog/BlogArticle";
import { blogHref, fetchBlog, fetchBlogs, inLanguage } from "@/lib/blog";
import { SITE_URL } from "@/lib/courseLink";

const readBlog = cache(fetchBlog); // once per visit, for both the title and the page
const SVG = /\.svg(\?.*)?$/i;

// What a shared link shows on Facebook, Messenger and WhatsApp
export async function generateMetadata({ params }) {
  const blog = await readBlog((await params).blogId);
  if (!blog) return { title: "Blog | Extrain Skills" };
  const { title: name, summary } = inLanguage(blog, true);
  const title = `${name} | Extrain Skills`;
  const url = `${SITE_URL}${blogHref(blog)}`;
  // Facebook cannot show SVG pictures
  const image = blog.image && !SVG.test(blog.image) ? (blog.image.startsWith("/") ? `${SITE_URL}${blog.image}` : blog.image) : null;
  const images = image ? [{ url: image, alt: name }] : undefined;
  return {
    title,
    description: summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description: summary, locale: "bn_BD", siteName: "Extrain Skills", publishedTime: blog.createdAt, images },
    twitter: { card: image ? "summary_large_image" : "summary", title, description: summary, images: image ? [image] : undefined },
  };
}

export default async function BlogPage({ params }) {
  const { blogId } = await params;
  const blog = await readBlog(blogId);
  if (blog === null) throw new Error("The blog API did not answer");
  if (!blog) notFound();
  // An old link with the database id moves to the address with the post's name
  if (blog.slug && decodeURIComponent(blogId) !== blog.slug) redirect(blogHref(blog));

  const others = ((await fetchBlogs()) || []).filter((b) => b._id !== blog._id);
  const related = [...others.filter((b) => b.category === blog.category), ...others.filter((b) => b.category !== blog.category)].slice(0, 3);
  return <BlogArticle blog={blog} related={related} />;
}
