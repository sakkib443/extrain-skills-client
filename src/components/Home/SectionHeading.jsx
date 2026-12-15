"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

// One heading style for every home page section
const SectionHeading = ({ Icon, badge, title1, title2, subtitle, gap = "mb-8 lg:mb-10" }) => {
  const { language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`mx-auto max-w-2xl text-center ${gap}`}
    >
      <span className="mb-3 inline-flex items-center gap-2 rounded-md border border-[#41bfb8]/25 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm">
        <Icon aria-hidden="true" className="text-lg text-[#41bfb8]" />
        <span className={bengaliClass}>{badge}</span>
      </span>
      <h2 className={`outfit text-2xl font-bold text-gray-800 sm:text-3xl lg:text-[2.25rem] ${bengaliClass}`}>
        {title1}
        <span className="text-[#EA580C]">{title2}</span>
      </h2>
      {subtitle && <p className={`mt-3 text-sm leading-relaxed text-gray-600 sm:text-base ${bengaliClass}`}>{subtitle}</p>}
    </motion.div>
  );
};

export default SectionHeading;
