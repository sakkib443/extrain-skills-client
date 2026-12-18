"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LuArrowRight, LuBadgeCheck, LuCalendarDays, LuLayoutDashboard, LuLibrary, LuLockOpen, LuPartyPopper, LuPlay } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";

const safeId = (value) => (/^[a-f0-9]{24}$/i.test(value || "") ? value : "");

function CheckoutSuccessContent() {
  const params = useSearchParams();
  const { language } = useLanguage();
  const bn = language === "bn";
  const bengali = bn ? "hind-siliguri" : "";

  const course = params.get("course") || "";
  const free = params.get("free") === "1";
  const courseId = safeId(params.get("id"));
  const recorded = (params.get("type") || "").toLowerCase() === "recorded";

  // Where "start" leads: the lessons of a recorded course, otherwise the class schedule
  const start = courseId && recorded ? { href: `/learn/${courseId}`, Icon: LuPlay, text: bn ? "ক্লাস শুরু করুন" : "Start learning" } : { href: "/dashboard/user/schedule", Icon: LuCalendarDays, text: bn ? "ক্লাসের সময়সূচি দেখুন" : "See class schedule" };

  const steps = [
    { Icon: LuBadgeCheck, title: bn ? "এনরোল সম্পন্ন" : "You are enrolled", text: free ? (bn ? "কোনো পেমেন্ট লাগেনি" : "No payment needed") : bn ? "পেমেন্ট সম্পন্ন হয়েছে" : "Payment received" },
    { Icon: LuLockOpen, title: bn ? "কোর্স খুলে গেছে" : "Course unlocked", text: bn ? "সব লেসন আপনার জন্য খোলা" : "Every lesson is open for you" },
    { Icon: LuLayoutDashboard, title: bn ? "ড্যাশবোর্ডে পাবেন" : "Find it on your dashboard", text: bn ? "অগ্রগতি সেখানেই দেখুন" : "Track your progress there" },
  ];

  return (
    <main className={`relative overflow-hidden bg-gradient-to-br from-[#eef9f8] via-white to-[#FFF3E8] px-4 py-12 sm:py-20 ${bengali}`}>
      <span aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#41bfb8]/20 blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#EA580C]/15 blur-3xl" />

      <div className="relative mx-auto max-w-2xl">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-2xl shadow-teal-900/5 sm:p-10">
          <div className="relative mx-auto mb-6 h-20 w-20">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/25" />
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-200">
              <LuPartyPopper size={36} aria-hidden="true" />
            </span>
          </div>

          <h1 className="outfit text-3xl font-extrabold text-gray-900 sm:text-4xl">{bn ? "ধন্যবাদ! আপনি এনরোল হয়েছেন" : "Thank you! You are enrolled"}</h1>
          {course && (
            <p className="mx-auto mt-3 max-w-md text-base text-gray-600">
              {bn ? "আপনার কোর্স" : "Your course"}: <strong className="font-bold text-[#0b7f79]">{course}</strong>
            </p>
          )}
          {free && (
            <span className="mt-4 inline-block rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-700">{bn ? "ফ্রি কোর্স" : "Free course"}</span>
          )}
          <p className="mx-auto mt-4 max-w-md text-gray-500">{bn ? "এখনই ক্লাস শুরু করতে পারেন, অথবা পরে ড্যাশবোর্ড থেকে যেকোনো সময় ফিরে আসুন।" : "Start the lessons right now, or come back any time from your dashboard."}</p>

          <ul className="mt-8 grid gap-3 text-left sm:grid-cols-3">
            {steps.map(({ Icon, title, text }) => (
              <li key={title} className="rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200/70">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-lg text-[#0b7f79] shadow-sm"><Icon aria-hidden="true" /></span>
                <p className="mt-3 text-sm font-bold text-gray-800">{title}</p>
                <p className="mt-0.5 text-xs text-gray-500">{text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href={start.href} className="inline-flex items-center justify-center gap-2 rounded-md bg-[#EA580C] px-7 py-3.5 font-bold text-white shadow-lg shadow-[#EA580C]/25 transition-colors hover:bg-[#C2410C]">
              <start.Icon aria-hidden="true" /> {start.text} <LuArrowRight aria-hidden="true" />
            </Link>
            <Link href="/dashboard/user" className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-7 py-3.5 font-bold text-gray-700 transition-colors hover:border-[#0b7f79] hover:text-[#0b7f79]">
              <LuLayoutDashboard aria-hidden="true" /> {bn ? "ড্যাশবোর্ডে যান" : "Go to dashboard"}
            </Link>
          </div>

          <Link href="/courses" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-[#0b7f79]">
            <LuLibrary aria-hidden="true" /> {bn ? "আরও কোর্স দেখুন" : "Browse more courses"}
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutSuccess() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-teal-100 border-t-teal-500" /></div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
