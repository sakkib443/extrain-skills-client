"use client";

import { useState } from "react";
import { LuArrowUpRight } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";

const IELTS_URL = "https://bestieltsbd.com";

// Upright tab on the right edge; clicking it slides out the link to Best IELTS BD
const FloatingLanguageButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { language } = useLanguage();
  const isBn = language === "bn";
  const fontClass = isBn ? "hind-siliguri" : "outfit";

  return (
    <>
      <div className={`fixed right-0 top-1/2 z-50 hidden -translate-y-1/2 items-center lg:flex ${fontClass}`}>
        <div className={`overflow-hidden py-3 transition-all duration-500 ease-in-out ${isOpen ? "max-w-[20rem] pr-2 opacity-100" : "invisible max-w-0 opacity-0"}`}>
          <a
            href={IELTS_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsOpen(false)}
            className="group flex items-center gap-2 whitespace-nowrap rounded-md border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-900 shadow-xl transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
          >
            {isBn ? "ভিজিট করুন Best IELTS BD" : "Visit Best IELTS BD"}
            <LuArrowUpRight aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        <button type="button" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen}>
          <span
            className="animated-gradient-btn block cursor-pointer rounded-l-lg px-3 py-2 text-white shadow-lg transition-all duration-300 hover:px-4 hover:shadow-xl"
            style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
          >
            <span className="whitespace-nowrap text-xs font-bold uppercase tracking-wider">{isBn ? "আইইএলটিএস" : "Best IELTS"}</span>
          </span>
        </button>
      </div>

      <style jsx>{`
        .animated-gradient-btn {
          background: linear-gradient(180deg, #41bfb8, #38a89d, #ea580c, #c2410c, #41bfb8);
          background-size: 100% 400%;
          animation: gradientFlow 12s ease infinite;
        }

        @keyframes gradientFlow {
          0% {
            background-position: 0% 0%;
          }
          50% {
            background-position: 0% 100%;
          }
          100% {
            background-position: 0% 0%;
          }
        }
      `}</style>
    </>
  );
};

export default FloatingLanguageButton;
