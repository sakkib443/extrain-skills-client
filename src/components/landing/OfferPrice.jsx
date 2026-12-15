"use client";

import { motion, useReducedMotion } from "framer-motion";
import { priceLabel, toNumber } from "@/lib/coursePrice";

// One loop: the old price gets crossed out, then the new price pops
const LOOP = { duration: 4, repeat: Infinity, ease: "easeInOut" };

const burst = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 41 : 49;
  const a = (i / 32) * Math.PI * 2;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");

// Four-point sparkle next to the price
const Spark = ({ className, delay, still }) => (
  <motion.svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    className={`absolute ${className}`}
    animate={still ? undefined : { scale: [0, 1, 0], rotate: [0, 90] }}
    transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.2, delay }}
  >
    <path d="M10 0Q11 9 20 10 11 11 10 20 9 11 0 10 9 9 10 0Z" fill="#FFB020" />
  </motion.svg>
);

// "A 5,000 taka course for only 399". Falls back to the plain fee when there is no offer.
const OfferPrice = ({ course, words, bn }) => {
  const still = useReducedMotion();
  const num = (n) => new Intl.NumberFormat(bn ? "bn-BD" : "en-US").format(n);
  const now = toNumber(priceLabel(course));
  const before = toNumber(course.fee);

  if (before <= now) {
    return (
      <p>
        <span className="block text-xs font-medium text-gray-500">{words.fee}</span>
        <span className="outfit text-2xl leading-none text-gray-900">{words.money(num(now))}</span>
      </p>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Discount badge */}
      <motion.div
        className="relative h-14 w-14 shrink-0"
        animate={still ? undefined : { scale: [1, 1, 1.1, 1], rotate: [0, 0, -8, 0] }}
        transition={{ ...LOOP, times: [0, 0.3, 0.42, 0.55] }}
      >
        <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin_16s_linear_infinite] drop-shadow-md motion-reduce:animate-none">
          <polygon points={burst} fill="#EA580C" />
          <circle cx="50" cy="50" r="35" fill="none" stroke="#FFD9A8" strokeWidth="1.500" strokeDasharray="3 4" />
        </svg>
        <p className="relative flex h-full flex-col items-center justify-center text-white">
          <span className="outfit text-sm leading-none">{num(Math.floor(((before - now) / before) * 100))}%</span>
          <span className="mt-0.5 text-[0.65rem] font-medium leading-none">{words.off}</span>
        </p>
      </motion.div>

      <div className="min-w-0">
        <p className="whitespace-nowrap text-sm font-medium text-gray-600">
          <s className="relative inline-block whitespace-nowrap text-gray-500 no-underline">
            {words.money(num(before))}
            <motion.span
              aria-hidden="true"
              className="absolute -left-1 -right-1 top-1/2 h-0.5 origin-left -rotate-6 rounded-full bg-[#DC2626]"
              animate={still ? undefined : { scaleX: [0, 1, 1, 0] }}
              transition={{ ...LOOP, times: [0, 0.2, 0.96, 1] }}
            />
          </s>
          {words.worth}
        </p>
        <p className="relative mt-0.5 inline-flex items-baseline gap-x-1.5 pr-4">
          <span className="text-sm font-semibold text-[#0b7f79]">{words.only}</span>
          <motion.span
            className="outfit inline-block origin-left whitespace-nowrap text-2xl leading-none text-[#EA580C]"
            animate={still ? undefined : { scale: [1, 1, 1.12, 1] }}
            transition={{ ...LOOP, times: [0, 0.22, 0.34, 0.46] }}
          >
            {words.money(num(now))}
          </motion.span>
          <Spark className="-top-1 right-0 h-3.5 w-3.5" delay={0.9} still={still} />
        </p>
      </div>
    </div>
  );
};

export default OfferPrice;
