"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { LuArrowUpRight, LuBuilding2 } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";
import SectionDecor from "@/components/Home/SectionDecor";
import SectionHeading from "@/components/Home/SectionHeading";

// `mark` logos are square icons rather than full wordmarks
const CONCERNS = [
  {
    name: "Extrain Web",
    logo: "/images/Extrain Logo-06.png",
    href: "https://www.extrainweb.com",
    tag: { en: "Web & Software", bn: "ওয়েব ও সফটওয়্যার" },
    text: { en: "Custom websites, e-commerce, software and SEO for growing businesses.", bn: "ব্যবসার জন্য কাস্টম ওয়েবসাইট, ই-কমার্স, সফটওয়্যার আর এসইও।" },
  },
  {
    name: "Best IELTS BD",
    logo: "/images/concerns/best-ielts.png",
    mark: true,
    href: "https://bestieltsbd.com",
    tag: { en: "IELTS Mock Test", bn: "আইইএলটিএস মক টেস্ট" },
    text: { en: "Online IELTS mock tests in the real computer-based format, with instant band score.", bn: "আসল কম্পিউটার-বেসড ফরম্যাটে অনলাইন আইইএলটিএস মক টেস্ট, সাথে সাথে ব্যান্ড স্কোর।" },
  },
  {
    name: "E-Jobs IT",
    logo: "/images/concerns/ejobs-it.png",
    href: "https://ejobsit.com",
    tag: { en: "IT Training & Software", bn: "আইটি ট্রেনিং ও সফটওয়্যার" },
    text: { en: "IT training courses, ready-made software, templates and app development.", bn: "আইটি ট্রেনিং কোর্স, রেডিমেড সফটওয়্যার, টেমপ্লেট আর অ্যাপ ডেভেলপমেন্ট।" },
  },
  {
    name: "Azadi 24",
    logo: "/images/concerns/azadi24.png",
    mark: true,
    href: "https://azadi24.com",
    tag: { en: "Bangla Voice Typing", bn: "বাংলা ভয়েস টাইপিং" },
    text: { en: "Windows software that types Bangla as you speak, in any app.", bn: "মুখে বললেই যেকোনো অ্যাপে বাংলা লেখে, উইন্ডোজের জন্য সফটওয়্যার।" },
  },
];

const rise = (delay) => ({
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] } },
});

const Concerns = () => {
  const { t, language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const bengaliClass = lang === "bn" ? "hind-siliguri" : "";

  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.15 });

  return (
    <section className="relative overflow-hidden bg-white py-10 lg:py-14">
      <SectionDecor flip />
      {/* Same width as the header */}
      <motion.div ref={sectionRef} initial="hidden" animate={isInView ? "visible" : "hidden"} className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          Icon={LuBuilding2}
          badge={t("concerns.badge")}
          title1={t("concerns.title1")}
          title2={t("concerns.title2")}
          subtitle={t("concerns.subtitle")}
        />

        {/* Companies: four across, logo beside the name */}
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {CONCERNS.map(({ name, logo, mark, href, tag, text }, i) => (
            <motion.li key={name} variants={rise(0.15 + i * 0.1)}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-md border border-gray-200 bg-white p-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#EA580C]/40 hover:shadow-xl"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-md border border-gray-100 bg-[#f7fcfb] p-2">
                    <Image
                      src={logo}
                      alt=""
                      width={120}
                      height={60}
                      className={`object-contain transition-transform duration-300 group-hover:scale-105 ${
                        mark ? "h-11 w-11 rounded-md" : "max-h-full w-auto max-w-full"
                      }`}
                    />
                  </span>
                  <span className="min-w-0 text-base font-bold leading-tight text-gray-800 lg:text-lg">{name}</span>
                </span>

                <span className={`mt-4 block flex-1 text-sm leading-relaxed text-gray-500 ${bengaliClass}`}>{text[lang]}</span>

                <span className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                  <span className={`text-sm font-semibold text-[#EA580C] ${bengaliClass}`}>{tag[lang]}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#eef5f5] text-[#0b3a38] transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#EA580C] group-hover:text-white">
                    <LuArrowUpRight aria-hidden="true" className="text-lg" />
                  </span>
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
};

export default Concerns;
