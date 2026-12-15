"use client";

import { motion } from "framer-motion";
import { LuTarget, LuTrendingUp, LuBookOpen, LuUsers } from "react-icons/lu";
import SectionDecor from "@/components/Home/SectionDecor";
import SectionHeading from "@/components/Home/SectionHeading";
import { useLanguage } from "@/context/LanguageContext";

const ITEMS = [
  { Icon: LuTrendingUp, title: "globalLeadership", text: "globalLeadershipDesc" },
  { Icon: LuTarget, title: "employmentGoals", text: "employmentGoalsDesc" },
  { Icon: LuBookOpen, title: "practicalSkills", text: "practicalSkillsDesc" },
  { Icon: LuUsers, title: "careerPaths", text: "careerPathsDesc" },
];

const Mission = () => {
  const { t, language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  return (
    <section className="relative overflow-hidden bg-white py-10 lg:py-14">
      <SectionDecor flip />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading Icon={LuTarget} badge={t("aboutPage.missionBadge")} title1={t("aboutPage.missionTitle1")} title2={t("aboutPage.missionTitle2")} />

        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {ITEMS.map(({ Icon, title, text }, i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative overflow-hidden rounded-md border border-gray-200 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl"
            >
              {/* Accent line that grows on hover */}
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#41bfb8] to-[#EA580C] transition-transform duration-500 group-hover:scale-x-100" />
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-[#eef7f6] text-2xl text-[#0b7f79] transition-colors duration-300 group-hover:bg-[#EA580C] group-hover:text-white">
                <Icon aria-hidden="true" />
              </span>
              <h3 className={`outfit mb-2 text-lg font-bold text-gray-800 ${bengaliClass}`}>{t(`aboutPage.${title}`)}</h3>
              <p className={`text-sm leading-relaxed text-gray-600 ${bengaliClass}`}>{t(`aboutPage.${text}`)}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Mission;
