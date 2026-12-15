"use client";

import { HiOutlineAcademicCap } from "react-icons/hi2";
import SectionDecor from "@/components/Home/SectionDecor";
import MentorsSection from "@/components/Mentors/MentorsSection";
import { useLanguage } from "@/context/LanguageContext";

const MentorsPage = () => {
  const { t, language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  return (
    <div className="min-h-screen bg-white">
      {/* Same header as the courses page */}
      <section className="relative overflow-hidden bg-[#f5faf9] px-4 py-8 text-center">
        <SectionDecor />
        <span className="relative mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#41bfb8]/30 bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm">
          <HiOutlineAcademicCap aria-hidden="true" className="text-sm text-[#41bfb8]" />
          <span className={bengaliClass}>{t("mentorsPage.badge")}</span>
        </span>
        <h1 className={`outfit relative text-balance text-3xl font-bold text-gray-800 sm:text-4xl ${bengaliClass}`}>
          {t("mentorsPage.title1")}
          <span className="text-[#EA580C]">{t("mentorsPage.title2")}</span>
        </h1>
        <p className={`relative mx-auto mt-2 max-w-2xl text-balance text-sm text-gray-600 sm:text-base ${bengaliClass}`}>{t("mentorsPage.subtitle")}</p>
      </section>

      <MentorsSection />
    </div>
  );
};

export default MentorsPage;
