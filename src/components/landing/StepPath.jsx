"use client";

import { Children } from "react";
import { motion, useReducedMotion } from "framer-motion";

const TURN = { right: 0, down: 90, left: 180 };
// Where the arrow sits: in the gap on that side of the card
const SPOT = {
  right: "left-full top-1/2 -translate-y-1/2",
  left: "right-full top-1/2 -translate-y-1/2",
  down: "left-1/2 top-full -translate-x-1/2",
};

// Fat cartoon arrow with a dark outline that keeps nudging towards the next step
const Arrow = ({ to, color, className }) => {
  const still = useReducedMotion();
  return (
    <span aria-hidden="true" className={`absolute z-10 h-7 w-7 sm:h-14 sm:w-14 items-center justify-center ${SPOT[to]} ${className}`}>
      <span style={{ transform: `rotate(${TURN[to]}deg)` }}>
        <motion.svg viewBox="0 0 44 36" className="w-7 sm:w-11" animate={still ? undefined : { x: ["-6%", "8%", "-6%"] }} transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}>
          <path d="M4 12.500Q13 10 22 12V5L40 18 22 31V24Q13 22 4 24.500Q7 18 4 12.500Z" fill={color} stroke="#231F52" strokeWidth="2.800" strokeLinejoin="round" />
          <path d="M9 15.500Q15 14 21 15.500" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.200" strokeLinecap="round" />
        </motion.svg>
      </span>
    </span>
  );
};

// The path snakes: first row left to right, next row right to left, so every arrow points at the next card
const place = (i, columns) => {
  const row = Math.floor(i / columns);
  const step = i % columns;
  const forward = row % 2 === 0;
  return {
    row: row + 1,
    column: forward ? step + 1 : columns - step,
    to: step === columns - 1 ? "down" : forward ? "right" : "left",
  };
};

// Lays its children out as one path: two columns on phones and tablets, four on desktops
const StepPath = ({ children, colors }) => {
  const cards = Children.toArray(children);
  return (
    <ol className="grid grid-cols-2 gap-7 sm:gap-14 lg:grid-cols-4">
      {cards.map((card, i) => {
        const two = place(i, 2);
        const four = place(i, 4);
        const color = colors[i % colors.length];
        return (
          <li
            key={card.key}
            style={{ "--r2": two.row, "--c2": two.column, "--r4": four.row, "--c4": four.column }}
            className="relative min-w-0 [grid-column:var(--c2)] [grid-row:var(--r2)] lg:[grid-column:var(--c4)] lg:[grid-row:var(--r4)]"
          >
            {card}
            {i < cards.length - 1 && (
              <>
                <Arrow to={two.to} color={color} className="flex lg:hidden" />
                <Arrow to={four.to} color={color} className="hidden lg:flex" />
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default StepPath;
