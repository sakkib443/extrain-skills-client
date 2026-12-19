"use client";

import Link from "next/link";
import { HiOutlineAcademicCap, HiOutlineBriefcase, HiOutlineSparkles } from "react-icons/hi2";
import { LuArrowLeft, LuArrowRight, LuArrowUpRight, LuImages, LuMail, LuPhone } from "react-icons/lu";
import MentorPhotos from "@/components/landing/MentorPhotos";
import landingText from "@/components/landing/aiVideoContent";
import { useLanguage } from "@/context/LanguageContext";
import { courseHref } from "@/lib/courseLink";
import { MentorTop } from "./MentorProfile";
import { SAKIBUL as ME } from "./sakibulHasan";

const WRAP = "container mx-auto px-4 sm:px-6 lg:px-8";
const H2 = "text-2xl font-bold text-[#0b3a38] lg:text-3xl";
const CARD = "rounded-md border border-gray-200 bg-white p-5 lg:p-6";
const LINE = "ml-1.5 space-y-4 border-l-2 border-gray-100";

const Title = ({ Icon, children }) => (
  <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-gray-900">
    <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#FFF7ED] text-xl text-[#EA580C]"><Icon aria-hidden="true" /></span>
    {children}
  </h2>
);
const Dot = () => <span aria-hidden="true" className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-[#EA580C] bg-white" />;

// Sheikh Sakibul Hasan's own page; the other mentors share MentorPage
export default function SakibulPage({ mentor, courses }) {
  const { language } = useLanguage();
  const bn = language === "bn";
  const c = bn ? ME.bn : ME.en;
  const landing = landingText[bn ? "bn" : "en"];
  const half = Math.ceil(ME.work.length / 2);

  return (
    <div className="bg-white">
      <div className="bg-[#f5faf9] pb-8 lg:pb-10">
        <div className={`${WRAP} pt-4`}>
          <MentorTop
            mentor={{ ...mentor, name: bn ? ME.nameBn : ME.name, specialized_area: ME.specialized_area.slice(0, 6) }}
            coverAlt={`${ME.name} speaking to a full auditorium of students`}
            otherName={bn ? ME.name : ME.nameBn}
            corner={
              <Link href="/mentors" className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-md bg-white/95 px-3.5 py-2 text-sm font-semibold text-gray-800 shadow transition-colors hover:text-[#EA580C]">
                <LuArrowLeft aria-hidden="true" /> {c.back}
              </Link>
            }
          />

          <div className="mt-5 grid gap-5 lg:mx-6 lg:grid-cols-[1fr_2fr]">
            <section className={CARD}>
              <Title Icon={HiOutlineAcademicCap}>{c.education}</Title>
              <ul className={LINE}>
                {ME.education.map((name) => <li key={name} className="relative pl-5 font-semibold text-gray-900"><Dot />{name}</li>)}
              </ul>
              <h3 className="mt-6 border-t border-gray-100 pt-5 font-bold text-gray-900">{c.skills}</h3>
              <p className="mt-1.5 leading-relaxed text-gray-600">{ME.specialized_area.join(", ")}</p>
            </section>

            <section className={CARD}>
              <Title Icon={HiOutlineBriefcase}>{c.work}</Title>
              {/* Two timelines side by side; on phones they follow each other */}
              <div className="grid gap-y-4 md:grid-cols-2 md:gap-x-8">
                {[ME.work.slice(0, half), ME.work.slice(half)].map((part) => (
                  <ul key={part[0][0]} className={LINE}>
                    {part.map(([place, role, href]) => (
                      <li key={place} className="relative pl-5">
                        <Dot />
                        <h3 className="font-semibold leading-snug text-gray-900">{place}</h3>
                        <p className="text-sm leading-relaxed text-gray-600">{role}</p>
                        {href && (
                          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${c.profile}: ${place}`} className="group mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-[#e8f6f5] px-3 py-1.5 text-sm font-semibold text-[#0b6b66] transition-colors hover:bg-[#0b7f79] hover:text-white">
                            {c.profile} <LuArrowUpRight aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </section>
          </div>

          <section className={`${CARD} mt-5 lg:mx-6`}>
            <Title Icon={LuImages}>{c.photos}</Title>
            <MentorPhotos photos={ME.photos.map(([file, text]) => [file, `${ME.name} ${text}`])} words={landing.gallery} />
          </section>

          <div className="mt-5 grid items-start gap-5 lg:mx-6 lg:grid-cols-[2fr_1fr]">
            <section className={CARD}>
              <Title Icon={HiOutlineSparkles}>{c.story}</Title>
              <div className="space-y-3 leading-[1.8] text-gray-700">
                {c.journey.map((text) => <p key={text}>{text}</p>)}
              </div>
            </section>
            {(mentor.phone || mentor.email) && (
              <section className={CARD}>
                <Title Icon={LuPhone}>{c.contact}</Title>
                <ul className="text-gray-700">
                  {mentor.phone && <li><a href={`tel:${mentor.phone}`} className="inline-flex items-center gap-2.5 py-1 hover:text-[#0b7f79]"><LuPhone aria-hidden="true" className="text-[#0b7f79]" />{mentor.phone}</a></li>}
                  {mentor.email && <li><a href={`mailto:${mentor.email}`} className="inline-flex items-center gap-2.5 break-all py-1 hover:text-[#0b7f79]"><LuMail aria-hidden="true" className="shrink-0 text-[#0b7f79]" />{mentor.email}</a></li>}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>

      {courses.length > 0 && (
        <section className={`${WRAP} py-10 lg:py-14`}>
            <h2 className={H2}>{c.courses}</h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:gap-6">
              {courses.map((course) => (
                <li key={course._id}>
                  <Link href={courseHref(course)} className="group flex h-full items-center gap-4 rounded-md border border-gray-200 p-3 transition-colors hover:border-[#41bfb8] lg:gap-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={course.image} alt="" loading="lazy" width={208} height={117} className="aspect-video w-32 shrink-0 rounded object-cover sm:w-52" />
                    <span className="min-w-0 flex-1 text-base font-bold leading-snug text-gray-900 group-hover:text-[#0b7f79] lg:text-xl">{course.title}</span>
                    <LuArrowRight aria-hidden="true" className="mr-1 hidden shrink-0 text-xl text-[#EA580C] transition-transform group-hover:translate-x-1 sm:block" />
                  </Link>
                </li>
              ))}
            </ul>
        </section>
      )}
    </div>
  );
}
