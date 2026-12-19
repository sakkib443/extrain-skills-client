"use client";

import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import MentorProfile from "./MentorProfile";
import { useLanguage } from "@/context/LanguageContext";

export default function MentorPage({ mentor, courses }) {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-[#f5faf9] pb-12">
      <div className="container mx-auto px-4 pt-4 sm:px-6 lg:px-8">
        <MentorProfile mentor={mentor} courses={courses} corner={
          <Link href="/mentors" className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-md bg-white/95 px-3.5 py-2 text-sm font-semibold text-gray-800 shadow transition-colors hover:text-[#EA580C]">
            <LuArrowLeft aria-hidden="true" />
            {t("mentorDetails.backToMentors")}
          </Link>
        } />
      </div>
    </div>
  );
}
