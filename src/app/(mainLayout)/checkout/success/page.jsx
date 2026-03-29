"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiCheckCircle, FiBookOpen, FiHome } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const courseName = searchParams.get("course") || "Course";
  const { language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fffe] via-white to-[#f5f5ff] flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        {/* Success Animation */}
        <div className="relative mx-auto w-24 h-24 mb-8">
          <div className="absolute inset-0 bg-green-400/20 rounded-full animate-ping"></div>
          <div className="relative w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-xl shadow-green-200">
            <FiCheckCircle className="text-white" size={48} />
          </div>
        </div>

        <h1 className={`text-3xl lg:text-4xl font-extrabold outfit text-gray-900 mb-3 ${bengaliClass}`}>
          {language === "bn" ? "🎉 সফলভাবে এনরোল হয়েছে!" : "🎉 Enrollment Successful!"}
        </h1>

        <p className={`text-gray-500 text-lg mb-2 ${bengaliClass}`}>
          {language === "bn" ? "আপনি সফলভাবে এনরোল হয়েছেন" : "You have been successfully enrolled in"}
        </p>
        <p className="text-xl font-bold text-[#41bfb8] outfit mb-8">{decodeURIComponent(courseName)}</p>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-8">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-800 outfit">✅</p>
              <p className={`text-xs text-gray-500 mt-1 ${bengaliClass}`}>
                {language === "bn" ? "পেমেন্ট সম্পন্ন" : "Payment Done"}
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 outfit">📚</p>
              <p className={`text-xs text-gray-500 mt-1 ${bengaliClass}`}>
                {language === "bn" ? "কোর্স অ্যাক্সেস" : "Course Activated"}
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800 outfit">🚀</p>
              <p className={`text-xs text-gray-500 mt-1 ${bengaliClass}`}>
                {language === "bn" ? "শুরু করুন!" : "Start Learning!"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/dashboard/user"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            <FiBookOpen />
            <span className={bengaliClass}>
              {language === "bn" ? "ড্যাশবোর্ডে যান" : "Go to Dashboard"}
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white border-2 border-gray-200 text-gray-700 font-bold rounded-xl hover:border-gray-300 transition-all"
          >
            <FiHome />
            <span className={bengaliClass}>
              {language === "bn" ? "হোমপেজে যান" : "Go to Home"}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccess() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-teal-100 border-t-teal-500 rounded-full animate-spin"></div></div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
