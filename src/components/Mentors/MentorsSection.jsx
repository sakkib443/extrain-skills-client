"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LuArrowRight, LuAward, LuUsers } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";
import { mentorHref } from "@/lib/mentors";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
// Four cards in a row on desktop; fewer mentors stay centred
const CARD_WIDTH = "w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] xl:w-[calc(31%-1rem)]";

const MentorsSection = () => {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const { t, language } = useLanguage();
  const isBn = language === "bn";
  const bengaliClass = isBn ? "hind-siliguri" : "";
  const num = (value) => new Intl.NumberFormat(isBn ? "bn-BD" : "en-US").format(Number(value) || 0);

  useEffect(() => {
    fetch(`${API_URL}/api/mentors`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch mentors");
        return res.json();
      })
      .then((result) => setMentors(result.data || result))
      .catch((err) => {
        console.error("Error fetching mentors:", err);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const message = failed
    ? isBn ? "মেন্টরদের তথ্য আনা যায়নি।" : "Could not load the mentors."
    : !loading && mentors.length === 0
      ? isBn ? "শিগগিরই মেন্টর যুক্ত হবে।" : "Mentors will be added soon."
      : null;

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {message ? (
        <p className={`py-10 text-center text-gray-500 ${bengaliClass}`}>{message}</p>
      ) : (
        <ul className="flex flex-wrap justify-center gap-6">
          {loading
            ? [1, 2, 3, 4].map((i) => <li key={i} className={`${CARD_WIDTH} h-[24rem] animate-pulse rounded-md bg-gray-100`} />)
            : mentors.map((mentor, i) => {
                const { years, students } = mentor.training_experience || {};
                return (
                  <li key={mentor._id || mentor.id} className={`course-in ${CARD_WIDTH}`} style={{ animationDelay: `${i * 60}ms` }}>
                    <Link
                      href={mentorHref(mentor)}
                      className="group flex h-full flex-col overflow-hidden rounded-md border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-[#EA580C]/40 hover:shadow-xl"
                    >
                      {/* Cover banner */}
                      <span className="relative block h-[clamp(7.5rem,17vh,10rem)] overflow-hidden bg-[#eef7f6]">
                        <Image
                          fill
                          src={mentor.banner || "/images/mentor-banner.webp"}
                          alt=""
                          sizes="(min-width: 1280px) 30vw, (min-width: 640px) 60vw, 100vw"
                          className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                        />
                        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#061b1b]/60 via-[#061b1b]/25 to-[#0b7f79]/20" />
                      </span>

                      {/* Profile picture, overlapping the banner */}
                      <span className="relative z-10 -mt-20 ml-4 block h-40 w-40 shrink-0 overflow-hidden rounded-md border-4 border-white bg-[#eef7f6] shadow-lg ring-2 ring-[#EA580C]/70">
                        <Image fill src={mentor.image} alt={mentor.name} sizes="12rem" className="object-cover object-top" />
                      </span>

                      <span className="relative -mt-20 flex flex-1 flex-col bg-gradient-to-br from-[#eef9f8] via-white to-[#FFF3E8] px-4 pb-4 pt-[5.75rem]">
                        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                          <span className="absolute -bottom-12 -right-10 h-32 w-32 rounded-full bg-[#EA580C]/10 blur-2xl" />
                          <span className="absolute -left-10 top-1/2 h-24 w-24 rounded-full bg-[#41bfb8]/10" />
                          <span className="absolute right-4 top-4 h-14 w-20 bg-[radial-gradient(#41bfb8_1.5px,transparent_1.5px)] bg-[size:12px_12px] opacity-40" />
                          <span className="absolute right-28 top-10 h-5 w-5 rotate-12 rounded-md border-[3px] border-[#EA580C]/20" />
                        </span>
                        <span className="relative flex flex-1 flex-col">
                        <span className="text-2xl font-bold leading-snug text-gray-900">{mentor.name}</span>
                        <span className="text-base font-semibold text-[#0b7f79]">{mentor.designation}</span>

                        <span className="mt-3 flex h-6 flex-wrap gap-1.5 overflow-hidden">
                          {mentor.specialized_area?.slice(0, 3).map((skill) => (
                            <span key={skill} className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                              {skill}
                            </span>
                          ))}
                        </span>

                        <span className={`mt-auto flex items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500 ${bengaliClass}`}>
                          <span className="flex flex-wrap gap-x-3 gap-y-1">
                            {!years && !students && <span className="font-semibold text-gray-600">{t("mentorsPage.viewDetails")}</span>}
                            {years && (
                              <span className="inline-flex items-center gap-1.5">
                                <LuAward aria-hidden="true" className="text-sm text-[#EA580C]" />
                                {num(years)}+ {isBn ? "বছর" : "years"}
                              </span>
                            )}
                            {students && (
                              <span className="inline-flex items-center gap-1.5">
                                <LuUsers aria-hidden="true" className="text-sm text-[#EA580C]" />
                                {num(students)}+ {isBn ? "শিক্ষার্থী" : "students"}
                              </span>
                            )}
                          </span>
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#061b1b] text-white transition-colors group-hover:bg-[#EA580C]">
                            <LuArrowRight aria-hidden="true" />
                            <span className="sr-only">{t("mentorsPage.viewDetails")}</span>
                          </span>
                        </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
        </ul>
      )}
    </div>
  );
};

export default MentorsSection;
