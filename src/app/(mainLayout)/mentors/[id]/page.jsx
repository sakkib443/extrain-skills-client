"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { HiOutlineBriefcase, HiOutlineAcademicCap, HiOutlineSparkles } from "react-icons/hi2";
import { LuArrowLeft, LuArrowRight, LuMail, LuPhone, LuBadgeCheck, LuUsers, LuBookOpen } from "react-icons/lu";
import { FaWhatsapp, FaLinkedinIn, FaFacebookF, FaYoutube } from "react-icons/fa";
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

  const { years, students } = mentor.training_experience || {};
  const stats = [
    { Icon: LuBadgeCheck, value: years && `${years}+`, label: t("mentorDetails.yearsExperience") },
    { Icon: LuUsers, value: students && `${students}+`, label: t("mentorDetails.studentsTrained") },
    { Icon: LuBookOpen, value: mentor.specialized_area?.length || 0, label: t("mentorDetails.specializations") },
  ].filter((stat) => stat.value);
  const lists = [
    { Icon: HiOutlineAcademicCap, title: t("mentorDetails.education"), items: mentor.education_qualification },
    { Icon: HiOutlineBriefcase, title: t("mentorDetails.workExperience"), items: mentor.work_experience },
  ].filter((list) => list.items?.length);
  const whatsapp = `https://wa.me/88${mentor.phone || "01711946614"}?text=${encodeURIComponent(`Hello ${mentor.name}, I want to learn from you.`)}`;
  const socials = [
    { Icon: FaLinkedinIn, name: "LinkedIn", href: mentor.linkedin, color: "text-[#0A66C2] hover:bg-[#0A66C2]" },
    { Icon: FaFacebookF, name: "Facebook", href: mentor.facebook, color: "text-[#1877F2] hover:bg-[#1877F2]" },
    { Icon: FaYoutube, name: "YouTube", href: mentor.youtube, color: "text-[#FF0000] hover:bg-[#FF0000]" },
  ];
  const card = "rounded-md border border-gray-200 bg-white p-5 lg:p-6";

  const cardTitle = (Icon, title) => (
    <h2 className={`mb-4 flex items-center gap-3 text-xl font-bold text-gray-900 ${bengaliClass}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#FFF7ED] text-xl text-[#EA580C]">
        <Icon aria-hidden="true" />
      </span>
      {title}
    </h2>
  );

  return (
    <div className="min-h-screen bg-[#f5faf9] pb-12">
      <div className="container mx-auto px-4 pt-4 sm:px-6 lg:px-8">
        {/* Banner */}
        <div className="relative h-44 overflow-hidden rounded-md bg-gray-200 sm:h-56 lg:h-[22rem]">
          <Image
            fill
            priority
            src={mentor.banner || "/images/mentor-banner.webp"}
            alt={mentor.banner ? `${mentor.name} with students` : "A packed seminar hall listening to a speaker"}
            sizes="(min-width: 1024px) 88rem, 100vw"
            className={`object-cover ${mentor.banner ? "object-center" : "object-[center_28%]"}`}
          />
          <Link
            href="/mentors"
            className={`absolute left-4 top-4 inline-flex items-center gap-2 rounded-md bg-white/95 px-3.5 py-2 text-sm font-semibold text-gray-800 shadow transition-colors hover:text-[#EA580C] ${bengaliClass}`}
          >
            <LuArrowLeft aria-hidden="true" />
            {t("mentorDetails.backToMentors")}
          </Link>
        </div>

        {/* Profile, overlapping the banner */}
        <header className="relative mx-auto -mt-14 rounded-md border border-gray-200 bg-white px-5 pb-5 shadow-[0_20px_45px_-28px_rgba(6,27,27,0.4)] lg:mx-6 lg:-mt-16 lg:px-8">
          <div className="flex flex-col items-center gap-4 text-center lg:flex-row lg:items-end lg:text-left">
            <div className="relative -mt-16 h-44 w-44 shrink-0 overflow-hidden rounded-full border-4 border-white bg-[#eef7f6] shadow-lg ring-2 ring-[#EA580C]/70 lg:-mt-[4.5rem] lg:h-52 lg:w-52">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mentor.image} alt={mentor.name} className="h-full w-full object-cover object-top" />
            </div>

            <div className="min-w-0 flex-1 lg:pt-5">
              <h1 className="outfit text-3xl font-bold text-gray-900 lg:text-4xl">{mentor.name}</h1>
              <p className="mt-1 text-lg font-semibold text-[#EA580C]">
                {mentor.designation}
                {mentor.subject && <span className="font-medium text-gray-500"> · {mentor.subject}</span>}
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2 lg:justify-start">
                {mentor.specialized_area?.map((area) => (
                  <span key={area} className="rounded-md bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-center gap-3">
              {/* Social profiles */}
              <ul className="flex gap-2.5">
                {socials.map(({ Icon, name, href, color }) => {
                  const circle = `flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-lg ${color}`;
                  return (
                    <li key={name}>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={name}
                          title={name}
                          className={`${circle} transition-all hover:-translate-y-0.5 hover:border-transparent hover:text-white hover:shadow-md`}
                        >
                          <Icon aria-hidden="true" />
                        </a>
                      ) : (
                        // no link saved yet: the icon is shown but cannot be clicked
                        <span aria-label={name} title={name} className={`${circle} pointer-events-none`}>
                          <Icon aria-hidden="true" />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex shrink-0 items-center gap-2 rounded-md bg-[#25D366] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#1EBE5A] ${bengaliClass}`}
              >
                <FaWhatsapp aria-hidden="true" className="text-lg" />
                {t("mentorDetails.contactWhatsapp")}
              </a>
            </div>
          </div>

          <dl className="mt-5 flex divide-x divide-gray-200 border-t border-gray-100 pt-4">
            {stats.map(({ Icon, value, label }) => (
              <div key={label} className="flex flex-1 flex-col items-center justify-center gap-1 px-2 text-center sm:flex-row sm:gap-3 sm:text-left">
                <Icon aria-hidden="true" className="text-2xl text-[#0b7f79]" />
                <div className="flex flex-col-reverse">
                  <dt className={`text-xs text-gray-500 sm:text-sm ${bengaliClass}`}>{label}</dt>
                  <dd className="text-xl font-bold text-gray-900 lg:text-2xl">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </header>

        {/* Details */}
        <div className="mt-5 grid items-start gap-5 lg:mx-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-5">
            <section className={card}>
              {cardTitle(LuUsers, language === "bn" ? "পরিচিতি" : "About")}
              <p className="leading-relaxed text-gray-600">{mentor.details}</p>
            </section>

            <div className="grid gap-5 empty:hidden md:grid-cols-2">
              {lists.map(({ Icon, title, items }) => (
                <section key={title} className={`${card} md:only:col-span-2`}>
                  {cardTitle(Icon, title)}
                  {/* Timeline */}
                  <ul className="ml-1.5 space-y-4 border-l-2 border-gray-100">
                    {items?.map((item) => (
                      <li key={item} className="relative pl-5 text-sm leading-relaxed text-gray-700">
                        <span aria-hidden="true" className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-[#EA580C] bg-white" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            {mentor.lifeJourney && (
              <section className={card}>
                {cardTitle(HiOutlineSparkles, t("mentorDetails.lifeJourney"))}
                <p className="whitespace-pre-line leading-relaxed text-gray-600">{mentor.lifeJourney}</p>
              </section>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <section className={card}>
              {cardTitle(LuPhone, language === "bn" ? "যোগাযোগ" : "Contact")}
              <ul className="space-y-3 text-sm text-gray-700">
                {mentor.phone && (
                  <li>
                    <a href={`tel:${mentor.phone}`} className="flex items-center gap-3 hover:text-[#EA580C]">
                      <LuPhone aria-hidden="true" className="shrink-0 text-base text-[#0b7f79]" />
                      {mentor.phone}
                    </a>
                  </li>
                )}
                {mentor.email && (
                  <li>
                    <a href={`mailto:${mentor.email}`} className="flex items-center gap-3 break-all hover:text-[#EA580C]">
                      <LuMail aria-hidden="true" className="shrink-0 text-base text-[#0b7f79]" />
                      {mentor.email}
                    </a>
                  </li>
                )}
              </ul>
            </section>

            <Link href="/courses" className="group flex items-center justify-between gap-3 rounded-md bg-[#0b3a38] p-5 text-white">
              <span className={`text-base font-semibold ${bengaliClass}`}>{language === "bn" ? "আমাদের কোর্সগুলো দেখুন" : "See our courses"}</span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#EA580C]">
                <LuArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default SingleMentor;
