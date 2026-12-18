"use client";

import { useState } from "react";
import Link from "next/link";
import { FaFacebookF, FaWhatsapp } from "react-icons/fa";
import { LuArrowLeft, LuCheck, LuLink } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";
import { blogHref, categoryLabel, inLanguage } from "@/lib/blog";
import BlogBody from "./BlogBody";
import BlogCard, { BlogMeta } from "./BlogCard";

const Share = ({ blog, title, bn }) => {
  const [copied, setCopied] = useState(false);
  // Read when clicked: the live page's own address, so it works on any domain
  const link = () => `${window.location.origin}${blogHref(blog)}`;
  const open = (url) => window.open(url, "_blank", "noopener,noreferrer");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(bn ? "লিংকটি কপি করুন" : "Copy this link", link());
    }
  };
  const cls = "inline-flex cursor-pointer items-center gap-2 rounded-md border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-semibold text-gray-700">{bn ? "শেয়ার করুন" : "Share"}</span>
      <button type="button" className={cls} onClick={() => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link())}`)}><FaFacebookF className="text-[#1877F2]" aria-hidden="true" /> Facebook</button>
      <button type="button" className={cls} onClick={() => open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${link()}`)}`)}><FaWhatsapp className="text-[#25D366]" aria-hidden="true" /> WhatsApp</button>
      <button type="button" className={cls} onClick={copy}>
        {copied ? <LuCheck className="text-green-600" aria-hidden="true" /> : <LuLink aria-hidden="true" />}
        {copied ? (bn ? "কপি হয়েছে" : "Copied") : bn ? "লিংক কপি" : "Copy link"}
      </button>
    </div>
  );
};

const BlogArticle = ({ blog, related }) => {
  const { language } = useLanguage();
  const bn = language === "bn";
  const { title, content } = inLanguage(blog, bn);
  const summary = (bn && blog.excerptBn) || blog.excerpt;

  return (
    <div className="bg-white">
      <article className="mx-auto max-w-[780px] px-4 pb-12 pt-8 lg:pt-10">
        <Link href="/blogs" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#0b7f79]">
          <LuArrowLeft aria-hidden="true" /> {bn ? "সব লেখা" : "All posts"}
        </Link>

        <header className="mt-5">
          <p className="text-sm font-semibold text-[#EA580C]">{categoryLabel(blog.category, bn)}</p>
          <h1 className="outfit mt-2 text-3xl font-bold leading-tight text-gray-800 sm:text-4xl">{title}</h1>
          {summary && <p className="mt-3 text-lg leading-8 text-gray-600">{summary}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[13px] font-semibold text-gray-700">{blog.author || "Extrain Skills"}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gray-300" />
            <BlogMeta blog={blog} bn={bn} />
          </div>
        </header>

        {blog.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={blog.image} alt="" className="mt-6 aspect-[16/9] w-full rounded-md border border-gray-100 object-cover" />
        )}

        <div className="mt-8"><BlogBody content={content} /></div>

        {blog.tags?.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {blog.tags.map((tag) => <span key={tag} className="rounded-md bg-gray-100 px-2.5 py-1 text-[13px] text-gray-600">#{tag}</span>)}
          </div>
        )}

        <div className="mt-8 border-t border-gray-200 pt-6"><Share blog={blog} title={title} bn={bn} /></div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-gray-100 bg-[#f5faf9] py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="outfit mb-5 text-2xl font-bold text-gray-800">{bn ? "আরও পড়ুন" : "Read next"}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((b) => <BlogCard key={b._id} blog={b} bn={bn} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default BlogArticle;
