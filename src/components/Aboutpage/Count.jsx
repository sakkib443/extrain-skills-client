"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import * as FaIcons from "react-icons/fa";
import * as HiIcons from "react-icons/hi";
import { useLanguage } from "@/context/LanguageContext";

const BN_LABELS = {
  "Successful Students": "সফল শিক্ষার্থী",
  "Expert Freelancers": "দক্ষ ফ্রিল্যান্সার",
  "Skilled Job Holders": "দক্ষ চাকরিজীবী",
  "Industry Expert": "ইন্ডাস্ট্রি এক্সপার্ট",
  "Success Ratio": "সাফল্যের হার",
  Companies: "কোম্পানি",
};

// Counts up once, when it scrolls into view
const Counter = ({ target, suffix = "" }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(0, Number(target) || 0, { duration: 1.8, onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
};

const Count = () => {
  const [counters, setCounters] = useState([]);
  const { language } = useLanguage();
  const isBn = language === "bn";

  useEffect(() => {
    fetch("/Data/Count.json")
      .then((res) => res.json())
      .then((data) => setCounters(data))
      .catch((err) => console.error("Failed to load count.json", err));
  }, []);

  return (
    <section className="bg-[#f5faf9] py-10 lg:py-12">
      <ul className="container mx-auto grid grid-cols-2 gap-4 px-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-6 lg:px-8">
        {counters.map((item) => {
          const Icon = FaIcons[item.icon] || HiIcons[item.icon] || FaIcons.FaRegQuestionCircle;
          return (
            <li
              key={item.label}
              className="group rounded-md border border-gray-200 bg-white p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#EA580C]/40 hover:shadow-lg"
            >
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-[#FFF7ED] text-2xl text-[#EA580C] transition-colors group-hover:bg-[#EA580C] group-hover:text-white">
                <Icon aria-hidden="true" />
              </span>
              <p className="outfit text-2xl font-bold text-gray-900">
                <Counter target={item.count} suffix={item.suffix} />
              </p>
              <p className={`mt-1 text-sm text-gray-500 ${isBn ? "hind-siliguri" : ""}`}>{isBn ? BN_LABELS[item.label] || item.label : item.label}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default Count;
