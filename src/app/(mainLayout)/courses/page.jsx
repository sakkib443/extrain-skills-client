"use client";

import { Suspense, useEffect } from "react";
import { useDispatch } from "react-redux";
import { HiOutlineAcademicCap } from "react-icons/hi2";
import CourseBrowser from "@/components/coursepage/CourseBrowser";
import SectionDecor from "@/components/Home/SectionDecor";
import { fetchCoursesData } from "@/redux/CourseSlice";
import { fetchCategories } from "@/redux/categorySlice";
import { useLanguage } from "@/context/LanguageContext";

const Courses = () => {
  const dispatch = useDispatch();
  const { t, language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  useEffect(() => {
    dispatch(fetchCoursesData());
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-white pb-12 lg:pb-16">
      {/* Short header, so the courses show without scrolling */}
      <section className="relative overflow-hidden bg-[#f5faf9] px-4 py-10 text-center">
        <SectionDecor />
        <span className="relative mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#41bfb8]/30 bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm">
          <HiOutlineAcademicCap aria-hidden="true" className="text-sm text-[#41bfb8]" />
          <span className={bengaliClass}>{t("coursesPage.badge")}</span>
        </span>
        <h1 className={`outfit relative text-3xl font-bold text-gray-800 sm:text-4xl ${bengaliClass}`}>
          {t("coursesPage.title1")}
          <span className="text-[#EA580C]">{t("coursesPage.title2")}</span>
        </h1>
        <p className={`relative mx-auto mt-2 max-w-xl text-balance text-sm text-gray-600 sm:text-base ${bengaliClass}`}>{t("coursesPage.subtitle")}</p>
      </section>

      {/* useSearchParams needs a Suspense boundary */}
      <Suspense fallback={<div className="py-20" />}>
        <CourseBrowser />
      </Suspense>
    </div>
  );
};

export default Courses;
