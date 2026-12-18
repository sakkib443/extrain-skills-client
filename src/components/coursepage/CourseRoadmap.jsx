"use client";

import { motion } from "framer-motion";
import { LuClapperboard, LuScissors, LuFlag, LuSettings, LuUpload, LuWallet, LuSparkles, LuCode, LuPalette, LuLayoutTemplate, LuRocket } from "react-icons/lu";

// One icon per step, in the order the steps usually run
const ICONS = [LuSparkles, LuClapperboard, LuScissors, LuFlag, LuSettings, LuUpload, LuWallet];
// Courses that are not about making videos get icons that fit any subject
const GENERAL_ICONS = [LuCode, LuPalette, LuLayoutTemplate, LuSettings, LuRocket, LuFlag];

// The whole journey of a course, as numbered steps (course.roadmap)
const CourseRoadmap = ({ steps, bn, general = false }) => (
  <div>
    <h3 className="outfit text-xl font-bold text-gray-900">
      {general ? (bn ? "কোর্সের ধাপসমূহ" : "Your path through the course") : bn ? "পুরো প্রসেস: ভিডিও থেকে আয়" : "The full process: from video to earning"}
    </h3>
    <p className="mt-1 text-sm text-gray-500">{bn ? "ধাপে ধাপে যা যা শিখবেন" : "Everything you will do, step by step"}</p>

    <ol className="mt-4">
      {steps.map((step, i) => {
        const Icon = (general ? GENERAL_ICONS : ICONS)[i % (general ? GENERAL_ICONS : ICONS).length];
        return (
          <motion.li
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.4 }}
            className="group relative flex gap-4 pb-4 last:pb-0"
          >
            {/* Line joining the steps */}
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-5 top-10 h-[calc(100%-2.5rem)] w-0.5 bg-gradient-to-b from-[#41bfb8]/60 to-[#EA580C]/40" />}
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#FFF3E8] text-lg text-[#EA580C] transition-colors group-hover:bg-[#EA580C] group-hover:text-white">
              <Icon aria-hidden="true" />
            </span>
            <div className="flex-1 rounded-md border border-gray-200 bg-white p-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0b7f79]">
                {bn ? "ধাপ" : "Step"} {i + 1}
              </p>
              <h4 className="outfit text-base font-semibold text-gray-900">{step.title}</h4>
              <p className="mt-0.5 text-sm leading-relaxed text-gray-600">{step.text}</p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  </div>
);

export default CourseRoadmap;
