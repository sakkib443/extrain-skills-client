"use client";

import React, { useState, useRef } from 'react';
import CourseCard from '../sheard/CourseCard';
import { useSelector } from 'react-redux';
import { HiOutlineAcademicCap } from 'react-icons/hi2';
import { LuArrowRight } from 'react-icons/lu';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { motion, useInView } from 'framer-motion';
import SectionDecor from "@/components/Home/SectionDecor";
import SectionHeading from "@/components/Home/SectionHeading";

// Home page order; courses not listed here come after these
const FEATURED_ORDER = [
  "full-stack-web-development-with-ai",
  "video-editing-with-ai",
  "motion-graphics-with-ai",
  "graphics-and-ui-ux-design-with-ai",
];
const rank = (course) => {
  const index = FEATURED_ORDER.indexOf(course.slug);
  return index === -1 ? FEATURED_ORDER.length : index;
};

const PopularCourse = () => {
  const { t, language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.15 });
  const { courses = [], loading } = useSelector((state) => state.courses || {});
  const { items: categories = [] } = useSelector((state) => state.categories || {});
  const [activeTab, setActiveTab] = useState("all");

  // Only categories that actually have a course get a tab
  const inCategory = (course, category) =>
    course.category === category._id || course.category === category.id;
  const ordered = courses.filter((course) => course.type !== "Offline").sort((a, b) => rank(a) - rank(b));
  const tabs = [...new Set(ordered.map((course) => categories.find((category) => inCategory(course, category))))].filter(Boolean);
  const selected = tabs.find((category) => category._id === activeTab);
  const visibleCourses = (selected ? ordered.filter((course) => inCategory(course, selected)) : ordered).slice(0, 3);


  return (
    <section className="relative overflow-hidden bg-[#f5faf9] py-10 lg:py-14">
      <SectionDecor flip />

      <div ref={sectionRef} className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          Icon={HiOutlineAcademicCap}
          badge={t("popularCourse.badge")}
          title1={t("popularCourse.title1")}
          title2={t("popularCourse.title2")}
          subtitle={t("popularCourse.intro")}
        />

        {/* Category tabs in the middle, small link to every course on the right */}
        <div className="mb-6 grid items-center gap-4 lg:mb-8 lg:grid-cols-[1fr_auto_1fr]">
          {!loading && tabs.length > 0 && (
            <div role="group" aria-label={language === "bn" ? "কোর্স ক্যাটাগরি" : "Course categories"} className="flex flex-wrap justify-center gap-2 sm:gap-2.5 lg:col-start-2">
              {[{ _id: "all", name: language === "bn" ? "সব কোর্স" : "All Courses" }, ...tabs].map((tab) => {
                const isActive = tab._id === (selected?._id || "all");
                return (
                  <button
                    key={tab._id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveTab(tab._id)}
                    className={`cursor-pointer rounded-md border px-1.5 py-2 text-xs font-semibold leading-tight transition-colors basis-[calc((100%-1rem)/3)] sm:basis-auto sm:px-5 sm:py-2.5 sm:text-sm ${
                      isActive
                        ? "border-[#EA580C] bg-[#EA580C] text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:border-[#EA580C]/50 hover:text-[#EA580C]"
                    } ${bengaliClass}`}
                  >
                    {tab.name}
                  </button>
                );
              })}
            </div>
          )}
          <Link
            href="/courses"
            className={`group inline-flex items-center gap-1.5 justify-self-end whitespace-nowrap py-1 text-sm font-semibold text-[#C2410C] underline-offset-4 hover:underline lg:col-start-3 ${bengaliClass}`}
          >
            {t("popularCourse.viewAllCourses")}
            <LuArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Three courses at a time, straight from the database */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.7, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-[420px] animate-pulse rounded-md bg-gray-100" />
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-6">
              {visibleCourses.map((course) => (
                <div key={course._id || course.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
                  <CourseCard course={course} />
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default PopularCourse;