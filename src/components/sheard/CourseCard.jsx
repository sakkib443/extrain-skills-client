"use client";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { useSelector } from "react-redux";
import { BiCategory } from "react-icons/bi";
import { FaStar } from "react-icons/fa";
import { FiShoppingCart } from "react-icons/fi";
import { LuArrowRight, LuBookOpenCheck, LuCirclePlay, LuClock, LuEye, LuMonitorPlay, LuRadio, LuUsers } from "react-icons/lu";
import { HiOutlinePlayCircle, HiOutlineCheckCircle } from "react-icons/hi2";
import { useSettings } from "@/context/SettingsContext";
import { useLanguage } from "@/context/LanguageContext";
import { durationText, isRecorded, typeLabel } from "@/lib/courseFormat";
import { checkoutHref, courseHref } from "@/lib/courseLink";

const toBn = (n) => new Intl.NumberFormat("bn-BD").format(n);

const CourseCard = ({ course, isGridView = true }) => {
  const courseId = course.id || course._id;
  const { items: categories = [] } = useSelector((state) => state.categories);
  const { settings } = useSettings();
  const { language } = useLanguage();
  const isBn = language === "bn";
  const rawWhatsappNumber = '8801711946614';
  const whatsappNumber = rawWhatsappNumber.replace(/[^0-9]/g, '');

  // Get category name from ID
  const getCategoryName = (categoryId) => {
    if (!categoryId) return "General";
    if (typeof categoryId === "string" && categoryId.length < 20) return categoryId;
    const category = categories.find(cat => cat._id === categoryId || cat.id === categoryId);
    return category?.name || "General";
  };

  // List View Layout
  if (!isGridView) {
    return (
      <div className="group relative w-full">
        <div className="relative bg-white rounded-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-gray-200/50 hover:border-[#41bfb8]/20">
          <div className="flex flex-col md:flex-row">

            {/* Left - Image Section */}
            <div className="relative w-full md:w-[320px] h-[200px] md:h-auto md:min-h-[220px] flex-shrink-0 overflow-hidden">
              <Link href={courseHref(course)}>
                <Image
                  width={320}
                  height={220}
                  src={course.image}
                  alt={course.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>

              {/* Type Badge */}
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#EA580C] text-white text-xs font-semibold rounded-md shadow-lg">
                  {course.type}
                </span>
              </div>

              {/* Rating Badge */}
              <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-white/95 backdrop-blur-sm rounded-md shadow-lg">
                <FaStar className="text-[#EA580C] text-sm" />
                <span className="text-sm font-bold text-gray-800">{course.rating || 5}</span>
                <span className="text-xs text-gray-500">{course.totalRating && `(${course.totalRating})`}</span>
              </div>

              {/* Student Count Badge */}
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 bg-black/60 backdrop-blur-sm text-white rounded-md text-xs">
                <LuUsers className="text-sm" />
                <span>{course.totalStudentsEnroll || 50}+ Enrolled</span>
              </div>
            </div>

            {/* Middle - Content Section */}
            <div className="flex-1 p-5 flex flex-col justify-between">
              {/* Top Content */}
              <div>
                {/* Category & Meta */}
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <BiCategory className="text-[#41bfb8]" />
                    <span className="text-xs work">{getCategoryName(course.category)}</span>
                  </div>
                  <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                  <div className="flex items-center gap-1 text-gray-500">
                    <LuClock className="text-[#41bfb8] text-sm" />
                    <span className="text-xs work">3 Months</span>
                  </div>
                </div>

                {/* Title */}
                <Link href={courseHref(course)}>
                  <h3 className="text-xl font-bold text-gray-800 outfit-semibold line-clamp-2 group-hover:text-[#41bfb8] transition-colors duration-300 leading-snug mb-3">
                    {course.title}
                  </h3>
                </Link>

                {/* Features List - Core Value Proposition */}
                <ul className="space-y-2 mb-4">
                  {course.courseIncludes?.slice(0, 3).map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-gray-600 work">
                      <HiOutlineCheckCircle className="text-[#41bfb8] text-lg flex-shrink-0" />
                      <span className="line-clamp-1">{item.text || item}</span>
                    </li>
                  )) || (
                      <>
                        <li className="flex items-center gap-2 text-sm text-gray-600 work">
                          <HiOutlineCheckCircle className="text-[#41bfb8] text-lg flex-shrink-0" />
                          <span>Industry-standard curriculum</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-600 work">
                          <HiOutlineCheckCircle className="text-[#41bfb8] text-lg flex-shrink-0" />
                          <span>Expert mentors & career support</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm text-gray-600 work">
                          <HiOutlineCheckCircle className="text-[#41bfb8] text-lg flex-shrink-0" />
                          <span>Certificate upon completion</span>
                        </li>
                      </>
                    )}
                </ul>
              </div>
            </div>

            {/* Right - Price & Actions Section */}
            <div className="w-full md:w-[200px] p-5 bg-gray-50/50 border-t md:border-t-0 md:border-l border-gray-100 flex flex-col justify-between">
              {/* Price Section */}
              <div className="text-center md:text-right mb-4">
                <p className="text-2xl font-bold text-[#41bfb8] outfit">{course.fee}</p>
                <div className="flex items-center justify-center md:justify-end gap-1 mt-1">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <FaStar
                        key={i}
                        className={`text-xs ${i < (course.rating || 5) ? "text-[#EA580C]" : "text-gray-200"}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-500 work">({course.totalStudentsEnroll || 50}+ students)</span>
                </div>
                <p className="text-xs text-gray-400 work mt-1">Last updated: Dec 2024</p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Link
                  href={courseHref(course)}
                  className="w-full flex items-center justify-center gap-2 bg-[#41bfb8] hover:bg-[#38a89d] text-white px-4 py-2.5 rounded-md font-medium text-sm work transition-all duration-300"
                >
                  <LuEye className="text-lg" />
                  <span>View Details</span>
                </Link>
                <Link
                  href={checkoutHref(course)}
                  className="w-full flex items-center justify-center gap-2 border border-gray-200 bg-white text-[#EA580C] hover:bg-[#EA580C] hover:text-white hover:border-[#EA580C] px-4 py-2.5 rounded-md font-medium text-sm work transition-all duration-300"
                >
                  <FiShoppingCart className="text-lg" />
                  <span>Enroll Now</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid View Layout
  const num = (n) => (isBn ? toBn(n) : n.toLocaleString("en-US"));
  const months = Number(course.durationMonth) || 0;
  const lessons = Number(course.lectures) || 0;
  const students = Number(course.totalStudentsEnroll) || 0;
  const recorded = isRecorded(course);
  const watchTime = durationText(course.totalDurationMinutes, isBn);
  // A recorded course is measured in watch time and videos; a live one in months and classes
  const meta = [
    recorded && watchTime && { Icon: LuClock, text: watchTime },
    !recorded && months && { Icon: LuClock, text: isBn ? `${num(months)} মাস` : `${months} months` },
    lessons && { Icon: LuCirclePlay, text: recorded ? (isBn ? `${num(lessons)}টি ভিডিও` : `${lessons} videos`) : isBn ? `${num(lessons)} ক্লাস` : `${lessons} lessons` },
    students && { Icon: LuUsers, text: `${num(students)}+` },
  ].filter(Boolean);
  const hasOffer = course.offerPrice && course.offerPrice !== course.fee;
  const TypeIcon = course.type === "Recorded" ? LuMonitorPlay : LuRadio;

  return (
    <Link
      href={courseHref(course)}
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-md border border-gray-200/80 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EA580C]/30 hover:shadow-[0_24px_48px_-12px_rgba(234,88,12,0.25)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
    >
      {/* Image */}
      <div className="relative aspect-[16/9] overflow-hidden bg-gray-100">
        <Image
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          src={course.image}
          alt={course.title}
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/10" />

        {course.type && (
          <span className={`absolute left-2.5 top-2.5 flex items-center gap-1 rounded ${recorded ? "bg-[#0b7f79]" : "bg-black/65"} px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-md`}>
            <TypeIcon aria-hidden="true" className="text-xs" />
            {typeLabel(course, isBn)}
          </span>
        )}

        {/* Price */}
        <div className="absolute bottom-2.5 left-2.5 flex items-baseline gap-1.5 rounded bg-[#EA580C] px-2.5 py-1 text-white">
          <span className="text-sm font-bold leading-none">{hasOffer ? course.offerPrice : course.fee}</span>
          {hasOffer && <span className="text-[10px] leading-none text-white/75 line-through">{course.fee}</span>}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-3.5 pb-3 pt-3">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#EA580C]" />
          {getCategoryName(course.category)}
          {course.courseKind === "short" && <span className="rounded bg-[#0b7f79]/10 px-1.5 py-0.5 text-[10px] font-bold normal-case tracking-normal text-[#0b7f79]">{isBn ? "শর্ট কোর্স" : "Short course"}</span>}
        </span>

        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold leading-snug text-gray-900 transition-colors group-hover:text-[#EA580C]">
          {course.title}
        </h3>

        {meta.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {meta.map(({ Icon, text }) => (
              <span key={text} className="flex items-center gap-1.5 rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600">
                <Icon aria-hidden="true" className="text-sm text-[#41bfb8]" />
                {text}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-sm font-semibold text-gray-900">{isBn ? "বিস্তারিত দেখুন" : "View details"}</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-900 text-white transition-all duration-300 group-hover:-rotate-45 group-hover:bg-[#EA580C]">
            <LuArrowRight aria-hidden="true" className="text-base" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
