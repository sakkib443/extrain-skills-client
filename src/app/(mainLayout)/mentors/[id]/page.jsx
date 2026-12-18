"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { LuArrowLeft, LuUsers } from "react-icons/lu";
import MentorProfile from "@/components/Mentors/MentorProfile";
import { useLanguage } from "@/context/LanguageContext";

const SingleMentor = () => {
  const { id } = useParams();
  const [mentor, setMentor] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t, language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  useEffect(() => {
    if (!id) return;

    fetch(`${(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000')}/api/mentors/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load mentor");
        return res.json();
      })
      .then((result) => {
        if (result.success && result.data) {
          setMentor(result.data);
          window.scrollTo(0, 0);
        } else {
          setError("Mentor not found");
        }
      })
      .catch((err) => {
        console.error("Error fetching mentor:", err);
        setError("Failed to load mentor profile.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#41bfb8] mb-4"></div>
          <h3 className={`text-lg font-medium text-gray-800 outfit ${bengaliClass}`}>{t("mentorDetails.loading")}</h3>
          <p className={`text-gray-500 text-sm work ${bengaliClass}`}>{t("mentorDetails.pleaseWait")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-md shadow-lg p-8 text-center border border-gray-200">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LuUsers className="w-8 h-8 text-red-500" />
          </div>
          <h2 className={`text-2xl font-bold text-gray-800 outfit mb-2 ${bengaliClass}`}>{t("mentorDetails.mentorNotFound")}</h2>
          <p className="text-gray-500 work mb-6">{error}</p>
          <Link
            href="/mentors"
            className={`inline-flex items-center gap-2 bg-[#41bfb8] hover:bg-[#38a89d] text-white font-medium py-2.5 px-6 rounded-md transition-colors ${bengaliClass}`}
          >
            <LuArrowLeft />
            {t("mentorDetails.backToMentors")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5faf9] pb-12">
      <div className="container mx-auto px-4 pt-4 sm:px-6 lg:px-8">
        <MentorProfile mentor={mentor} corner={
          <Link
            href="/mentors"
            className={`absolute left-4 top-4 inline-flex items-center gap-2 rounded-md bg-white/95 px-3.5 py-2 text-sm font-semibold text-gray-800 shadow transition-colors hover:text-[#EA580C] ${bengaliClass}`}
          >
            <LuArrowLeft aria-hidden="true" />
            {t("mentorDetails.backToMentors")}
          </Link>
        } />
      </div>
    </div>
  );
};

export default SingleMentor;
