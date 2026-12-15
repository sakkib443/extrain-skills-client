"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { FaQuoteRight, FaStar } from "react-icons/fa";
import { LuChevronLeft, LuChevronRight, LuSparkles } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";
import SectionDecor from "@/components/Home/SectionDecor";
import SectionHeading from "@/components/Home/SectionHeading";

// SAMPLE CONTENT: replace with real students' words, names and ratings before going live.
// Each row: [name en, name bn, role en, role bn, course, rating, text en, text bn]
const STORIES = [
  ["Student A", "শিক্ষার্থী ক", "Web Developer", "ওয়েব ডেভেলপার", "Full Stack Web Development", 5,
    "The live classes and real projects helped me build my confidence. Now I can create a complete website on my own.",
    "লাইভ ক্লাস আর বাস্তব প্রজেক্ট আমার আত্মবিশ্বাস বাড়িয়েছে। এখন আমি নিজেই পুরো ওয়েবসাইট বানাতে পারি।"],
  ["Student B", "শিক্ষার্থী খ", "Video Editor", "ভিডিও এডিটর", "Video Editing", 5,
    "I started from zero. The step by step lessons and AI tools made editing much easier and faster for me.",
    "আমি একদম শূন্য থেকে শুরু করেছি। ধাপে ধাপে ক্লাস আর এআই টুলস এডিটিং অনেক সহজ ও দ্রুত করে দিয়েছে।"],
  ["Student C", "শিক্ষার্থী গ", "Motion Designer", "মোশন ডিজাইনার", "Motion Graphics", 4,
    "The trainer explains everything clearly and reviews our work. My portfolio is far better than before.",
    "ট্রেইনার সবকিছু পরিষ্কার করে বোঝান আর আমাদের কাজ দেখে দেন। আমার পোর্টফোলিও আগের চেয়ে অনেক ভালো হয়েছে।"],
  ["Student D", "শিক্ষার্থী ঘ", "UI/UX Designer", "ইউআই/ইউএক্স ডিজাইনার", "Graphics & UI/UX", 5,
    "Support after class was very helpful. I learned how to design, present my work and apply for jobs.",
    "ক্লাসের পরের সাপোর্ট খুব কাজে লেগেছে। ডিজাইন করা, কাজ উপস্থাপন আর চাকরিতে আবেদন করা শিখেছি।"],
  ["Student E", "শিক্ষার্থী ঙ", "Freelancer", "ফ্রিল্যান্সার", "Full Stack Web Development", 5,
    "The course gave me a clear path and the courage to take my first freelance work.",
    "কোর্সটা আমাকে পরিষ্কার পথ দেখিয়েছে আর প্রথম ফ্রিল্যান্স কাজ নেওয়ার সাহস দিয়েছে।"],
  ["Student F", "শিক্ষার্থী চ", "Content Creator", "কনটেন্ট ক্রিয়েটর", "Video Editing", 5,
    "I could keep my job and still learn. Recorded lessons helped me catch up whenever I missed a class.",
    "চাকরির পাশাপাশি শিখতে পেরেছি। কোনো ক্লাস মিস করলে রেকর্ডেড লেসন দেখে ধরে ফেলেছি।"],
  ["Student G", "শিক্ষার্থী ছ", "Animator", "অ্যানিমেটর", "Motion Graphics", 5,
    "Working on real projects showed me how the job is actually done, not only the theory.",
    "বাস্তব প্রজেক্টে কাজ করে শুধু থিওরি না, কাজটা আসলে কীভাবে হয় সেটা শিখেছি।"],
  ["Student H", "শিক্ষার্থী জ", "Graphic Designer", "গ্রাফিক ডিজাইনার", "Graphics & UI/UX", 4,
    "My batchmates and trainers were always ready to help. I never felt stuck alone.",
    "ব্যাচমেট আর ট্রেইনাররা সবসময় সাহায্য করতে প্রস্তুত ছিলেন। কখনো একা আটকে থাকিনি।"],
];

const COLORS = ["#db2777", "#EA580C", "#0d9488", "#2563eb"];
const COUNT = STORIES.length;
const SLIDE_MS = 2000;
// The first cards are repeated at the end so the loop has no visible jump
const TRACK = [...STORIES, ...STORIES.slice(0, 4)];

const SuccesHistory = () => {
  const { t, language } = useLanguage();
  const isBn = language === "bn";
  const bengaliClass = isBn ? "hind-siliguri" : "";

  const ref = useRef(null);
  const isInView = useInView(ref, { amount: 0.2 });
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);

  const current = index % COUNT;
  const playing = isInView && !paused && !reduceMotion;

  const goTo = (i) => {
    setAnimate(true);
    setIndex(i);
  };

  const next = () => {
    setAnimate(true);
    setIndex((i) => (i >= COUNT ? (i % COUNT) + 1 : i + 1));
  };

  const previous = () => {
    if (current > 0) return goTo(current - 1);
    // jump to the repeated copy without animation, then slide back from there
    setAnimate(false);
    setIndex(COUNT);
    requestAnimationFrame(() => requestAnimationFrame(() => goTo(COUNT - 1)));
  };

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [playing, index]);

  const arrowClass =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-lg text-gray-500 shadow-sm transition-colors hover:border-[#EA580C] hover:text-[#EA580C]";

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#f5faf9] py-10 lg:py-14">
      <SectionDecor flip />
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          Icon={LuSparkles}
          badge={t("successHistory.badge")}
          title1={t("successHistory.title1")}
          title2={t("successHistory.title2")}
          subtitle={t("successHistory.subtitle")}
        />

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {/* Sliding cards: 1 on phones, 2 on tablets, 4 on desktop */}
          <div className="-mx-2.5 overflow-hidden py-2 [--per:1] sm:[--per:2] lg:[--per:4]">
            <ul
              className={`flex ${animate ? "transition-transform duration-700 ease-in-out" : ""}`}
              style={{ transform: `translateX(calc(${index} * -100% / var(--per)))` }}
              onTransitionEnd={(e) => {
                if (e.target === e.currentTarget && index >= COUNT) {
                  setAnimate(false);
                  setIndex(index % COUNT);
                }
              }}
            >
              {TRACK.map(([nameEn, nameBn, roleEn, roleBn, course, rating, textEn, textBn], i) => {
                const name = isBn ? nameBn : nameEn;
                const color = COLORS[(i % COUNT) % COLORS.length];
                return (
                  <li key={i} aria-hidden={i >= COUNT} className="shrink-0 px-2.5" style={{ flexBasis: "calc(100% / var(--per))" }}>
                    <figure className="relative flex h-full flex-col overflow-hidden rounded-xl border border-gray-100 bg-white p-6 shadow-[0_6px_24px_-10px_rgba(15,23,42,0.15)]">
                      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5" style={{ backgroundImage: `linear-gradient(90deg, ${color}66, transparent)` }} />
                      <FaQuoteRight aria-hidden="true" className="absolute right-5 top-5 text-4xl opacity-10" style={{ color }} />

                      <div className="flex gap-0.5" role="img" aria-label={`${rating} / 5`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FaStar key={star} aria-hidden="true" className={`text-sm ${star <= rating ? "text-[#FBBF24]" : "text-gray-200"}`} />
                        ))}
                      </div>

                      <blockquote className={`mt-4 flex-1 text-sm leading-relaxed text-gray-600 ${bengaliClass}`}>
                        “{isBn ? textBn : textEn}”
                      </blockquote>

                      <figcaption className="mt-5 border-t border-gray-100 pt-4">
                        <span className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: color }}>
                            {name.slice(-1)}
                          </span>
                          <span>
                            <span data-name className={`block text-sm font-bold leading-tight text-gray-900 ${bengaliClass}`}>{name}</span>
                            <span className={`block text-xs text-gray-400 ${bengaliClass}`}>{isBn ? roleBn : roleEn}</span>
                          </span>
                        </span>
                        <span className="mt-3 inline-block rounded-full border border-[#EA580C]/20 bg-[#FFF7ED] px-3 py-1 text-xs font-semibold text-[#C2410C]">
                          {course}
                        </span>
                      </figcaption>
                    </figure>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Arrows and dots */}
          <div className="mt-7 flex items-center justify-center gap-4">
            <button type="button" onClick={previous} aria-label={isBn ? "আগের রিভিউ" : "Previous review"} className={arrowClass}>
              <LuChevronLeft aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5">
              {STORIES.map(([name], i) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${i + 1} / ${COUNT}`}
                  aria-current={current === i}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${current === i ? "w-6 bg-[#EA580C]" : "w-2 bg-gray-300 hover:bg-gray-400"}`}
                />
              ))}
            </div>
            <button type="button" onClick={next} aria-label={isBn ? "পরের রিভিউ" : "Next review"} className={arrowClass}>
              <LuChevronRight aria-hidden="true" />
            </button>
          </div>

          {/* Who is on screen now */}
          <div className="mt-4 flex items-center justify-center">
            {STORIES.map(([nameEn, nameBn], i) => {
              const shown = (i - current + COUNT) % COUNT < 4;
              const name = isBn ? nameBn : nameEn;
              return (
                <button
                  key={nameEn}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={name}
                  className={`-ml-1.5 flex cursor-pointer items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white transition-all duration-500 first:ml-0 ${
                    shown ? "z-10 h-9 w-9 ring-2 ring-[#EA580C]/30" : "h-7 w-7 opacity-35"
                  }`}
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}
                >
                  {name.slice(-1)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SuccesHistory;
