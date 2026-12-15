"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { CertificateScene, ChooseScene, EnrollScene, StartScene } from "@/components/Home/StepScenes";

const STEPS = [
  { key: "choose", Scene: ChooseScene, glow: "#FFEFC4", color: "#5B3FE0" },
  { key: "enroll", Scene: EnrollScene, glow: "#D9D1FF", color: "#D12F55" },
  { key: "start", Scene: StartScene, glow: "#CDEBFF", color: "#0B6FB8" },
  { key: "certificate", Scene: CertificateScene, glow: "#FFD9DE", color: "#A85400" },
];
const STEP_MS = 3600;

const HowItWorks = () => {
  const { t, language } = useLanguage();
  const isBn = language === "bn";
  const bengaliClass = isBn ? "hind-siliguri" : "";
  const num = (n) => new Intl.NumberFormat(isBn ? "bn-BD" : "en-US").format(n);

  const ref = useRef(null);
  const isInView = useInView(ref, { amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // The pictures move whenever the section is on screen; `running` is only the step highlight
  const play = isInView && !reduceMotion;
  const running = play && !paused;

  // Light up the steps one by one while the section is on screen
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setActive((i) => (i + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(timer);
  }, [running, active]);

  return (
    <section ref={ref} aria-label={`${t("howItWorks.title1")}${t("howItWorks.title2")}`} className="bg-white py-10 lg:py-14">
      <div className="mx-auto max-w-[70rem] px-4">
        <ol className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4 lg:gap-12" onMouseLeave={() => setPaused(false)}>
          {STEPS.map(({ key, Scene, glow, color }, i) => {
            const isActive = i === active;
            return (
              <li
                key={key}
                className={`relative flex flex-col items-center rounded-xl border bg-white px-3 pb-5 pt-7 text-center transition-[border-color,box-shadow] duration-500 ${
                  isActive ? "shadow-[0_18px_40px_-18px_rgba(6,27,27,0.28)]" : "border-gray-200"
                }`}
                style={isActive ? { borderColor: color } : undefined}
                onMouseEnter={() => {
                  setPaused(true);
                  setActive(i);
                }}
              >
                {/* Arrow to the next step, drawn like the pictures: fat, filled, dark outline */}
                {i < STEPS.length - 1 && (
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 40 32"
                    className="absolute -right-[42px] top-[34%] z-10 hidden w-9 lg:block"
                    initial={false}
                    animate={isActive && play ? { x: [0, 5, 0] } : { x: 0 }}
                    transition={isActive && play ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
                  >
                    <path
                      d="M4 11h16V4.500L36 16 20 27.500V21H4Z"
                      fill={isActive ? color : "#FFC233"}
                      stroke="#231F52"
                      strokeWidth="2.500"
                      strokeLinejoin="round"
                      className="transition-[fill] duration-500"
                    />
                  </motion.svg>
                )}

                {/* Step number, sitting on the top edge of the card */}
                <p
                  className={`absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-5 py-1.5 text-base font-bold leading-tight text-white ${bengaliClass}`}
                  style={{ backgroundColor: color }}
                >
                  {t("howItWorks.step")} {num(i + 1)}
                </p>

                <div aria-hidden="true" className="relative aspect-square w-full max-w-[10.3rem]">
                  <span className="absolute inset-[6%] rounded-full" style={{ backgroundColor: glow }} />
                  <Scene play={play} />
                </div>

                <h3 className={`mt-3 text-base font-bold leading-snug text-[#1e293b] lg:text-lg ${bengaliClass}`}>{t(`howItWorks.${key}.title`)}</h3>
                <p className={`mt-1 max-w-[14.4rem] text-[13px] leading-relaxed text-gray-600 ${bengaliClass}`}>
                  {t(`howItWorks.${key}.text`)}
                </p>

                {/* Fills while the step is on */}
                <span aria-hidden="true" className="absolute inset-x-6 bottom-0 h-[3px] overflow-hidden rounded-full">
                  {isActive && (
                    <motion.span
                      key={running ? "run" : "hold"}
                      className="block h-full origin-left rounded-full"
                      style={{ backgroundColor: color }}
                      initial={{ scaleX: running ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: STEP_MS / 1000, ease: "linear" }}
                    />
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
