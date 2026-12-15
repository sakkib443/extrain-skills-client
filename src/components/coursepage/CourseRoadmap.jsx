"use client";

import { motion } from "framer-motion";
import { LuClapperboard, LuScissors, LuFlag, LuSettings, LuUpload, LuWallet, LuSparkles } from "react-icons/lu";

// One icon per step, in the order the steps usually run
const ICONS = [LuSparkles, LuClapperboard, LuScissors, LuFlag, LuSettings, LuUpload, LuWallet];

// The whole journey of a course, as numbered steps (course.roadmap)
const CourseRoadmap = ({ steps, bn }) => (
  <div>
    <h3 className="outfit text-2xl font-bold text-gray-900">{bn ? "পুরো প্রসেস: ভিডিও থেকে আয়" : "The full process: from video to earning"}</h3>
    <p className="mt-1 text-sm text-gray-500">{bn ? "ধাপে ধাপে যা যা শিখবেন" : "Everything you will do, step by step"}</p>

    <ol className="mt-6">
      {steps.map((step, i) => {
        const Icon = ICONS[i % ICONS.length];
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
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-6 top-12 h-[calc(100%-3rem)] w-0.5 bg-gradient-to-b from-[#41bfb8]/60 to-[#EA580C]/40" />}
            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#FFF3E8] text-xl text-[#EA580C] transition-colors group-hover:bg-[#EA580C] group-hover:text-white">
              <Icon aria-hidden="true" />
            </span>
            <div className="flex-1 rounded-md border border-gray-200 bg-gradient-to-br from-white to-[#f5faf9] p-4 transition-shadow group-hover:shadow-md">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0b7f79]">
                {bn ? "ধাপ" : "Step"} {i + 1}
              </p>
              <h4 className="outfit text-lg font-bold text-gray-900">{step.title}</h4>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{step.text}</p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  </div>
);

export default CourseRoadmap;
