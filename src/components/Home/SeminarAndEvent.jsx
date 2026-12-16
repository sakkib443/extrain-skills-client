"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { LuAlarmClockMinus, LuArrowRight, LuBriefcaseBusiness, LuLaptop, LuLifeBuoy, LuVideo } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";
import SectionDecor from "@/components/Home/SectionDecor";
import SectionHeading from "@/components/Home/SectionHeading";

// The first photo is the large one
const PHOTOS = [
  { src: "/images/events/training-session.webp", alt: "Trainer presenting a project workflow to students", position: "center" },
  { src: "/images/events/batch-lab.webp", alt: "A batch of students with their trainer in the computer lab", position: "center 60%" },
  { src: "/images/events/batch-classroom.webp", alt: "Students and trainer at the end of a batch", position: "center 70%" },
];

const ACTIONS = [
  { title: "practice", text: "practiceDesc", href: "/courses", Icon: LuLaptop },
  { title: "career", text: "careerDesc", href: "/contact", Icon: LuBriefcaseBusiness },
];

// What every course gives, shown in the dark box beside the two links
const POINTS = [
  { label: "liveClasses", Icon: LuVideo },
  { label: "realProjects", Icon: LuLaptop },
  { label: "support", Icon: LuLifeBuoy },
];

const rise = (delay) => ({
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] } },
});

const SeminarAndEvent = () => {
  const { t, language } = useLanguage();
  const isBn = language === "bn";
  const bengaliClass = isBn ? "hind-siliguri" : "";

  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.15 });

  return (
    <section className="relative overflow-hidden bg-[#f5faf9] py-10 lg:py-14">
      <SectionDecor />
      <motion.div
        ref={sectionRef}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="container relative mx-auto px-4 sm:px-6 lg:px-8"
      >
        <SectionHeading
          Icon={LuAlarmClockMinus}
          badge={t("seminarEvent.badge")}
          title1={t("seminarEvent.title1")}
          title2={t("seminarEvent.title2")}
          subtitle={t("seminarEvent.description")}
        />

        {/* Gallery */}
        <motion.div variants={rise(0.15)} className="grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr] lg:grid-rows-2 lg:gap-4">
          {PHOTOS.map(({ src, alt, position }, i) => (
            <div
              key={src}
              className={`group relative overflow-hidden rounded-md bg-gray-100 ${
                i === 0 ? "col-span-2 aspect-[16/10] lg:col-span-1 lg:row-span-2 lg:aspect-auto" : "aspect-[4/3] lg:aspect-[16/10]"
              }`}
            >
              <Image
                fill
                src={src}
                alt={alt}
                sizes={i === 0 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ objectPosition: position }}
              />
            </div>
          ))}
        </motion.div>

        {/* Actions and numbers */}
        <motion.div variants={rise(0.3)} className="mt-3 grid gap-3 md:grid-cols-2 lg:mt-4 lg:grid-cols-3 lg:gap-4">
          {ACTIONS.map(({ title, text, href, Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex items-center gap-4 rounded-md border border-gray-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#EA580C]/40 hover:shadow-xl"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#FFF7ED] text-2xl text-[#EA580C]">
                <Icon aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className={`block text-lg font-semibold text-gray-800 ${bengaliClass}`}>{t(`seminarEvent.${title}`)}</span>
                <span className={`block text-sm text-gray-500 ${bengaliClass}`}>{t(`seminarEvent.${text}`)}</span>
              </span>
              <LuArrowRight aria-hidden="true" className="text-xl text-gray-400 transition-all group-hover:translate-x-1 group-hover:text-[#EA580C]" />
            </Link>
          ))}

          <dl className="grid grid-cols-3 items-center rounded-md bg-[#0b3a38] p-5 text-center text-white md:col-span-2 lg:col-span-1">
            {POINTS.map(({ label, Icon }) => (
              <div key={label} className="flex flex-col-reverse items-center gap-1.5 px-1">
                <dt className={`text-xs text-white/80 ${bengaliClass}`}>{t(`seminarEvent.${label}`)}</dt>
                <dd className="text-2xl text-[#FB8A3C]"><Icon aria-hidden="true" /></dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default SeminarAndEvent;
