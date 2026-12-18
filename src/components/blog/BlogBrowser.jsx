"use client";

import { useState } from "react";
import { LuNewspaper, LuSearch } from "react-icons/lu";
import SectionDecor from "@/components/Home/SectionDecor";
import { useLanguage } from "@/context/LanguageContext";
import { categoryLabel, inLanguage } from "@/lib/blog";
import BlogCard from "./BlogCard";

const STEP = 9;

// blogs: published posts, newest first; null when they could not be loaded
const BlogBrowser = ({ blogs }) => {
  const { language } = useLanguage();
  const bn = language === "bn";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(STEP);

  const all = blogs || [];
  const categories = [...new Set(all.map((b) => b.category).filter(Boolean))].sort((a, b) => (a === "Other") - (b === "Other"));
  const q = search.trim().toLowerCase();
  const found = all.filter(
    (b) => (!category || b.category === category) && (!q || [b.title, b.titleBn, b.excerpt, b.excerptBn, categoryLabel(b.category, true), b.category, ...(b.tags || [])].some((v) => v?.toLowerCase().includes(q)))
  );
  // The large post on top only while nothing is being looked for
  const lead = !q && !category && found.length > 1 ? found.find((b) => b.featured) || found[0] : null;
  const rest = found.filter((b) => b !== lead);
  const pick = (value) => {
    setCategory(value);
    setLimit(STEP);
  };

  return (
    <div className="min-h-screen bg-white pb-14 lg:pb-20">
      <section className="relative overflow-hidden bg-[#f5faf9] px-4 py-10 text-center">
        <SectionDecor />
        <span className="relative mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#41bfb8]/30 bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm">
          <LuNewspaper aria-hidden="true" className="text-sm text-[#41bfb8]" /> {bn ? "আমাদের ব্লগ" : "Our blog"}
        </span>
        <h1 className="outfit relative text-3xl font-bold text-gray-800 sm:text-4xl">
          {bn ? "পড়ুন, শিখুন, " : "Read, learn, "}
          <span className="text-[#EA580C]">{bn ? "এগিয়ে যান" : "move ahead"}</span>
        </h1>
        <p className="relative mx-auto mt-2 max-w-xl text-balance text-sm text-gray-600 sm:text-base">
          {bn ? "ওয়েব, ডিজাইন, ভিডিও এডিটিং আর এআই নিয়ে সহজ ভাষায় লেখা।" : "Plain writing on web, design, video editing and AI."}
        </p>
      </section>

      <div className="container mx-auto px-4 pt-6 sm:px-6 lg:px-8">
        {all.length > 0 && (
          <div className="mb-6 flex flex-col gap-3 border-b border-gray-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div role="group" aria-label={bn ? "বিষয়" : "Topics"} className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
              {["", ...categories].map((c) => (
                <button
                  key={c || "all"}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => pick(c)}
                  className={`shrink-0 cursor-pointer rounded-md border px-3.5 py-2 text-sm font-semibold transition ${category === c ? "border-[#EA580C] bg-[#EA580C] text-white" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-800"}`}
                >
                  {c ? categoryLabel(c, bn) : bn ? "সব লেখা" : "All posts"}
                </button>
              ))}
            </div>
            <div className="relative lg:w-72">
              <LuSearch aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setLimit(STEP); }}
                placeholder={bn ? "লেখা খুঁজুন" : "Search posts"}
                aria-label={bn ? "লেখা খুঁজুন" : "Search posts"}
                className="w-full rounded-md border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-700 outline-none transition focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20"
              />
            </div>
          </div>
        )}

        {found.length === 0 ? (
          <div className="rounded-md border border-dashed border-gray-300 px-4 py-16 text-center">
            <LuNewspaper aria-hidden="true" className="mx-auto text-5xl text-[#41bfb8]/60" />
            <p className="mt-4 text-lg font-semibold text-gray-700">
              {blogs === null ? (bn ? "লেখাগুলো এখন আনা যাচ্ছে না" : "The posts could not be loaded")
                : all.length ? (bn ? "কোনো লেখা মেলেনি" : "No post matches")
                : bn ? "শিগগিরই লেখা আসছে" : "Posts are coming soon"}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {blogs === null ? (bn ? "একটু পরে পেজটা আবার খুলুন।" : "Open the page again in a moment.")
                : all.length ? (bn ? "অন্য শব্দ লিখুন, অথবা সব লেখা দেখুন।" : "Try another word, or see all posts.")
                : bn ? "ততক্ষণে আমাদের কোর্সগুলো দেখে নিতে পারেন।" : "Meanwhile, have a look at our courses."}
            </p>
            {all.length > 0 && (
              <button type="button" onClick={() => { setSearch(""); pick(""); }} className="mt-5 cursor-pointer rounded-md bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C2410C]">
                {bn ? "সব লেখা দেখুন" : "See all posts"}
              </button>
            )}
          </div>
        ) : (
          <>
            {lead && <div className="mb-6"><BlogCard blog={lead} bn={bn} wide /></div>}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.slice(0, limit).map((b) => <BlogCard key={b._id} blog={b} bn={bn} />)}
            </div>
            {rest.length > limit && (
              <div className="mt-8 text-center">
                <button type="button" onClick={() => setLimit((n) => n + STEP)} className="cursor-pointer rounded-md border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#0b7f79] hover:text-[#0b7f79]">
                  {bn ? "আরও লেখা দেখুন" : "Show more posts"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BlogBrowser;
