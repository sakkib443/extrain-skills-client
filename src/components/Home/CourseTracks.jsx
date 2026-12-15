"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { LuArrowRight } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";

const TRACKS = [
  {
    image: "/images/events/training-session.webp",
    position: "center",
    tag: { en: "For Developers", bn: "ডেভেলপারদের জন্য" },
    title: { en: "Build the Web", bn: "ওয়েব বানান" },
    text: {
      en: "Full Stack Web Development with AI, from your first line of code to a live project.",
      bn: "ফুল স্ট্যাক ওয়েব ডেভেলপমেন্ট উইথ এআই, প্রথম লাইন কোড থেকে লাইভ প্রজেক্ট পর্যন্ত।",
    },
    cta: { en: "Explore Web Course", bn: "ওয়েব কোর্স দেখুন" },
  },
  {
    image: "/images/events/batch-classroom.webp",
    position: "center 65%",
    tag: { en: "For Creators", bn: "ক্রিয়েটরদের জন্য" },
    title: { en: "Create with AI", bn: "এআই দিয়ে তৈরি করুন" },
    text: {
      en: "Video Editing, Motion Graphics and UI/UX Design for freelancing and content work.",
      bn: "ফ্রিল্যান্সিং ও কনটেন্টের কাজের জন্য ভিডিও এডিটিং, মোশন গ্রাফিক্স ও ইউআই/ইউএক্স ডিজাইন।",
    },
    cta: { en: "Explore Creative Courses", bn: "ক্রিয়েটিভ কোর্স দেখুন" },
  },
];

const CourseTracks = () => {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const bengaliClass = lang === "bn" ? "hind-siliguri" : "";

  return (
    <section className="bg-white pb-10 lg:pb-14">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <p className={`mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#EA580C] ${bengaliClass}`}>
          {lang === "bn" ? "এক্সট্রেইন স্কিলসের আরও কোর্স" : "More From Extrain Skills"}
        </p>

        <div className="grid gap-5 lg:grid-cols-2">
          {TRACKS.map(({ image, position, tag, title, text, cta }, i) => (
            <motion.div
              key={image}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
            >
              <Link
                href="/courses"
                className="group grid h-full overflow-hidden rounded-md bg-[#eef7f6] sm:grid-cols-[42%_1fr]"
              >
                <span className="relative block min-h-56 overflow-hidden sm:min-h-80">
                  <Image
                    fill
                    src={image}
                    alt=""
                    sizes="(min-width: 1024px) 21vw, (min-width: 640px) 42vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    style={{ objectPosition: position }}
                  />
                </span>

                <span className="flex flex-col p-6 lg:p-8">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rotate-45 bg-[#EA580C] transition-transform duration-500 group-hover:rotate-[225deg]" />
                  <span className={`mt-4 text-xs font-bold uppercase tracking-[0.18em] text-gray-500 ${bengaliClass}`}>{tag[lang]}</span>
                  <span className={`outfit mt-2 text-xl font-bold uppercase tracking-wide text-[#061b1b] lg:text-2xl ${bengaliClass}`}>{title[lang]}</span>
                  <span className={`mt-3 text-sm leading-relaxed text-gray-600 lg:text-base ${bengaliClass}`}>{text[lang]}</span>

                  <span className="mt-auto pt-8">
                    <span className={`inline-flex items-center gap-2 border-b-2 border-[#061b1b] pb-1.5 text-sm font-bold uppercase tracking-wider text-[#061b1b] transition-colors group-hover:border-[#EA580C] group-hover:text-[#EA580C] ${bengaliClass}`}>
                      {cta[lang]}
                      <LuArrowRight aria-hidden="true" className="text-base transition-transform group-hover:translate-x-1.5" />
                    </span>
                  </span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CourseTracks;
