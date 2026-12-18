"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FaStar } from "react-icons/fa";
import {
  LuUsers, LuShoppingCart, LuPlay, LuLoader, LuCheck, LuWallet, LuMonitorPlay, LuRadio, LuZap, LuClock, LuCirclePlay, LuInfinity,
} from "react-icons/lu";
import SectionDecor from "@/components/Home/SectionDecor";
import CoursePreview from "./CoursePreview";
import { durationText, isRecorded, typeLabel } from "@/lib/courseFormat";

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

// Top of the course page: the pitch on the left, video and admission on the right
const CourseHero = ({ course, instructor, categoryName, isEnrolled, enrolling, onEnroll, bn }) => {
  // Six highlights: the course's own process steps, or its curriculum
  const highlights = (course.roadmap?.length ? course.roadmap.map((step) => step.title) : course.curriculum || []).slice(0, 6);
  const hasOffer = course.offerPrice && course.offerPrice !== course.fee;
  const recorded = isRecorded(course);
  const TypeIcon = recorded ? LuMonitorPlay : LuRadio;
  const watchTime = durationText(course.totalDurationMinutes, bn);
  const videos = Number(course.lectures) || 0;
  // What a recorded course is made of, in plain numbers
  const facts = recorded
    ? [
        videos > 0 && { Icon: LuCirclePlay, text: bn ? `${new Intl.NumberFormat("bn-BD").format(videos)}টি ভিডিও ক্লাস` : `${videos} video lessons` },
        watchTime && { Icon: LuClock, text: bn ? `মোট ${watchTime}` : `${watchTime} in total` },
        { Icon: LuInfinity, text: bn ? "যেকোনো সময়, নিজের গতিতে দেখুন" : "Watch any time, at your own pace" },
      ].filter(Boolean)
    : [];

  const admit = "flex items-center justify-center gap-2 rounded-md bg-[#EA580C] px-8 py-3.5 text-lg font-bold text-white shadow-lg transition-colors hover:bg-[#C2410C]";

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#eef9f8] via-[#f8fcfb] to-[#FFF3E8] py-8 lg:py-12">
      <SectionDecor />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-[#EA580C]">{bn ? "হোম" : "Home"}</Link>
          <span>/</span>
          <Link href="/courses" className="hover:text-[#EA580C]">{bn ? "কোর্স" : "Courses"}</Link>
          {categoryName && (
            <>
              <span>/</span>
              <span className="font-semibold text-gray-800">{categoryName}</span>
            </>
          )}
        </nav>

        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <motion.div {...rise()}>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold text-white ${recorded ? "bg-[#0b7f79]" : "bg-[#EA580C]"}`}>
                <TypeIcon aria-hidden="true" className="text-sm" />
                {typeLabel(course, bn)}
              </span>
              {course.courseKind === "short" && (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-bold text-[#0b7f79] ring-1 ring-inset ring-[#0b7f79]/30">
                  <LuZap aria-hidden="true" className="text-sm" />
                  {bn ? "শর্ট কোর্স" : "Short course"}
                </span>
              )}
            </div>
            <h1 className="outfit text-balance text-3xl font-bold leading-tight text-gray-900 lg:text-[2rem]">{course.title}</h1>

            {/* Earning line */}
            <p className="mt-3 flex items-start gap-2 text-base font-semibold leading-snug text-[#C2410C]">
              <LuWallet aria-hidden="true" className="mt-0.5 shrink-0 text-lg" />
              {course.tagline || (bn ? "স্কিল শিখুন, কাজ দেখান, আর আয় শুরু করুন" : "Learn the skill, show your work and start earning")}
            </p>

            <p className="mt-3 max-w-2xl text-[15px] leading-7 text-gray-600">{course.courseOverview || course.details}</p>

            {facts.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-gray-800">
                {facts.map(({ Icon, text }) => (
                  <li key={text} className="flex items-center gap-2">
                    <Icon aria-hidden="true" className="text-lg text-[#0b7f79]" />
                    {text}
                  </li>
                ))}
              </ul>
            )}

            {(course.totalRating > 0 || course.totalStudentsEnroll > 0 || instructor?.name) && (
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm font-semibold text-gray-700">
                {course.totalRating > 0 && (
                  <span className="flex items-center gap-1.5">
                    <FaStar className="text-amber-400" />
                    {course.rating} <span className="font-normal text-gray-500">({course.totalRating})</span>
                  </span>
                )}
                {course.totalStudentsEnroll > 0 && (
                  <span className="flex items-center gap-1.5">
                    <LuUsers aria-hidden="true" className="text-[#0b7f79]" />
                    {course.totalStudentsEnroll}+ {bn ? "শিক্ষার্থী" : "students enrolled"}
                  </span>
                )}
                {instructor?.name && <span className="font-normal text-gray-500">{bn ? "মেন্টর:" : "Mentor:"} <b className="text-gray-800">{instructor.name}</b></span>}
              </div>
            )}

            {highlights.length > 0 && (
              <ul className="mt-5 grid gap-x-5 gap-y-2.5 rounded-md border border-gray-200 bg-white/70 p-4 sm:grid-cols-2">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm font-medium text-gray-800">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0b7f79] text-xs text-white">
                      <LuCheck aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </motion.div>

          <motion.div {...rise(0.15)} className="overflow-hidden rounded-md border border-gray-200 bg-white shadow-2xl">
            <CoursePreview course={course} bn={bn} />

            <div className="flex flex-wrap items-center justify-between gap-4 p-4 lg:p-5">
              <div>
                <p className="text-xs font-semibold text-gray-500">{bn ? "কোর্স ফি" : "Course fee"}</p>
                <p className="flex items-end gap-2">
                  <span className="outfit text-3xl font-extrabold leading-none text-gray-900">{course.offerPrice || course.fee}</span>
                  {hasOffer && <span className="text-base font-semibold text-gray-400 line-through">{course.fee}</span>}
                </p>
              </div>

              {isEnrolled ? (
                <Link href={`/learn/${course._id}`} className={admit}>
                  <LuPlay aria-hidden="true" /> {bn ? "ক্লাস চালিয়ে যান" : "Continue Learning"}
                </Link>
              ) : (
                <button type="button" onClick={onEnroll} disabled={enrolling} className={admit}>
                  {enrolling ? <LuLoader className="animate-spin" /> : <LuShoppingCart aria-hidden="true" />}
                  {bn ? "ভর্তি হোন" : "Get Admission"}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CourseHero;
