"use client";

import Image from "next/image";
import { motion } from "framer-motion";

/**
 * The four moving pictures of the "How It Works" steps. Every scene is a square stage; its parts are
 * separate transparent pictures from /images/how-it-works, placed in % of the stage, so each part can
 * move on its own. `play` false (off screen, or reduced motion) shows the finished, still picture.
 */
const DIR = "/images/how-it-works";
const INK = "#231F52";
const SIZE = {
  "boy-choosing": [512, 600], "card-code": [320, 290], "card-design": [320, 289], "card-marketing": [320, 290],
  "girl-thumbs-up": [469, 600], "phone-form": [338, 600], "badge-check": [320, 320],
  "boy-headphones": [600, 550], "live-class": [600, 489], "play-button": [320, 320],
  certificate: [577, 600], cap: [320, 235], medal: [227, 320],
};
const REST = { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 };

/* `children` are drawn on top of the picture and move with it. */
function Part({ name, at, play, move, time, origin = "50% 50%", children }) {
  const [w, h] = SIZE[name];
  return (
    <motion.div
      className="absolute will-change-transform"
      style={{ ...at, transformOrigin: origin }}
      initial={false}
      animate={play ? move : REST}
      transition={play ? { repeat: Infinity, ease: "easeInOut", ...time } : { duration: 0.4 }}
    >
      <Image src={`${DIR}/${name}.webp`} alt="" width={w} height={h} loading="eager" unoptimized draggable={false} className="block h-auto w-full select-none" />
      {children}
    </motion.div>
  );
}

/* Small four-point star; it twinkles. */
function Spark({ at, play, delay = 0, color }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="absolute"
      style={at}
      initial={false}
      animate={play ? { scale: [0.35, 1, 0.35], rotate: [0, 45, 90], opacity: [0.2, 1, 0.2] } : REST}
      transition={play ? { duration: 2.2, repeat: Infinity, ease: "easeInOut", delay } : { duration: 0.3 }}
    >
      <path d="M12 1.5c1.1 6 3.5 8.9 10.5 10.5-7 1.6-9.4 4.5-10.5 10.5C10.9 16.5 8.5 13.6 1.5 12 8.5 10.4 10.9 7.5 12 1.5Z" fill={color} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
    </motion.svg>
  );
}

/* 1. He looks over the floating courses; the pointer comes in and picks the middle one. */
export function ChooseScene({ play }) {
  const D = 4;
  const float = (delay) => ({ duration: 2, delay });
  return (
    <>
      <Part name="boy-choosing" at={{ left: "0%", bottom: "3%", width: "66%" }} origin="50% 100%" play={play} move={{ rotate: [0, 1.4, 0], scale: [1, 1.012, 1] }} time={{ duration: 3 }} />
      <Part name="card-code" at={{ right: "4%", top: "1%", width: "31%" }} play={play} move={{ y: [0, -4, 0] }} time={float(0)} />
      <Part name="card-marketing" at={{ right: "4%", top: "66%", width: "31%" }} play={play} move={{ y: [0, 4, 0] }} time={float(0.5)} />
      <Part
        name="card-design"
        at={{ right: "4%", top: "33.5%", width: "31%" }}
        play={play}
        move={{ scale: [1, 1, 0.92, 1.24, 1.24, 1], rotate: [0, 0, 0, -4, -4, 0] }}
        time={{ duration: D, times: [0, 0.32, 0.38, 0.48, 0.82, 0.94] }}
      />
      <motion.svg
        viewBox="0 0 24 24"
        className="absolute w-[17%] drop-shadow-sm"
        style={{ right: "-1%", top: "49%", transformOrigin: "20% 10%" }}
        initial={false}
        animate={play ? { x: ["70%", "0%", "0%", "0%", "0%", "70%"], y: ["130%", "0%", "0%", "0%", "0%", "130%"], scale: [1, 1, 0.78, 1, 1, 1], opacity: [0, 1, 1, 1, 1, 0] } : REST}
        transition={play ? { duration: D, times: [0, 0.3, 0.37, 0.46, 0.82, 1], repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
      >
        <path d="M4 2.5 20.5 10.200 13.300 12.900 10 20.500Z" fill="#FF6B7A" stroke={INK} strokeWidth="1.800" strokeLinejoin="round" />
      </motion.svg>
      <Spark at={{ left: "3%", top: "12%", width: "11%" }} play={play} color="#FFC233" />
    </>
  );
}

/* 2. The sign-up form on the phone fills itself in, the button is pressed, the tick lands. */
const FIELDS = [
  { top: "42.3%", width: "44%", at: 0.08 },
  { top: "53.5%", width: "34%", at: 0.22 },
  { top: "64.7%", width: "40%", at: 0.36 },
];
export function EnrollScene({ play }) {
  const D = 4.4;
  return (
    <>
      <Part name="girl-thumbs-up" at={{ left: "0%", bottom: "2%", width: "60%" }} origin="45% 100%" play={play} move={{ rotate: [0, -1.6, 0, 1.2, 0] }} time={{ duration: D }} />
      <Part name="phone-form" at={{ right: "1%", top: "4%", width: "44%" }} play={play} move={{ y: [0, -4, 0] }} time={{ duration: D }}>
        {FIELDS.map((f) => (
          <motion.span
            key={f.top}
            className="absolute h-[2.6%] -translate-y-1/2 rounded-full bg-[#6C4DF6]"
            style={{ left: "23%", top: f.top, width: f.width, transformOrigin: "0% 50%" }}
            initial={false}
            animate={play ? { scaleX: [0, 0, 1, 1, 0] } : { scaleX: 1 }}
            transition={play ? { duration: D, times: [0, f.at, f.at + 0.11, 0.95, 1], repeat: Infinity, ease: "linear" } : { duration: 0 }}
          />
        ))}
        <motion.span
          className="absolute rounded-full border-2"
          style={{ left: "15.5%", top: "75.3%", width: "69%", height: "8.6%", borderColor: INK, backgroundColor: "#2FD3A0" }}
          initial={false}
          animate={play ? { opacity: [0, 0, 1, 1, 0], scale: [1, 1, 0.9, 1, 1] } : { opacity: 1, scale: 1 }}
          transition={play ? { duration: D, times: [0, 0.51, 0.55, 0.95, 1], repeat: Infinity, ease: "easeOut" } : { duration: 0 }}
        />
      </Part>
      <Part
        name="badge-check"
        at={{ right: "-2%", bottom: "2%", width: "29%" }}
        play={play}
        move={{ scale: [0, 0, 1.2, 1, 1, 0], rotate: [-40, -40, 8, 0, 0, 0] }}
        time={{ duration: D, times: [0, 0.57, 0.66, 0.72, 0.95, 1] }}
      />
      <Spark at={{ left: "2%", top: "6%", width: "11%" }} play={play} delay={0.7} color="#37B6FF" />
    </>
  );
}

/* 3. He nods along to a live class; the class video runs and the play button pulses. */
export function StartScene({ play }) {
  const D = 5;
  return (
    <>
      <Part name="live-class" at={{ right: "-2%", top: "2%", width: "62%" }} play={play} move={{ y: [0, -4, 0] }} time={{ duration: 3 }}>
        <span className="absolute overflow-hidden rounded-full border-[1.5px] bg-[#E4DEFF]" style={{ left: "5.5%", top: "90%", width: "89%", height: "5.4%", borderColor: INK }}>
          <motion.span
            className="block h-full bg-[#FF6B7A]"
            style={{ transformOrigin: "0% 50%" }}
            initial={false}
            animate={play ? { scaleX: [0.08, 1] } : { scaleX: 0.6 }}
            transition={play ? { duration: D, repeat: Infinity, ease: "linear" } : { duration: 0 }}
          />
        </span>
        <motion.span
          className="absolute aspect-square w-[5%] rounded-full bg-[#FF6B7A]"
          style={{ right: "5%", top: "4.5%" }}
          initial={false}
          animate={play ? { opacity: [1, 0.15, 1] } : { opacity: 1 }}
          transition={play ? { duration: 1.2, repeat: Infinity } : { duration: 0 }}
        />
      </Part>
      <Part name="boy-headphones" at={{ left: "-3%", bottom: "2%", width: "75%" }} origin="45% 100%" play={play} move={{ rotate: [-1.6, 1.6, -1.6], y: [0, 1.5, 0, 1.5, 0] }} time={{ duration: 1.6 }} />
      <div className="absolute aspect-square w-[25%]" style={{ right: "0%", bottom: "8%" }}>
        {[0, 1].map((n) => (
          <motion.span
            key={n}
            className="absolute inset-0 rounded-full bg-[#FF6B7A]"
            initial={false}
            animate={play ? { scale: [1, 1.6], opacity: [0.45, 0] } : { opacity: 0 }}
            transition={play ? { duration: 2, repeat: Infinity, ease: "easeOut", delay: n } : { duration: 0 }}
          />
        ))}
        <Part name="play-button" at={{ inset: 0 }} play={play} move={{ scale: [1, 1.1, 1] }} time={{ duration: 1 }} />
      </div>
      <Spark at={{ left: "8%", top: "10%", width: "11%" }} play={play} delay={0.4} color="#FFC233" />
    </>
  );
}

/* 4. The graduation cap drops onto the certificate and the medal swings on its ribbon. */
export function CertificateScene({ play }) {
  return (
    <>
      <Part name="certificate" at={{ left: "5%", top: "15%", width: "78%" }} play={play} move={{ rotate: [0, -1.5, 0], y: [0, -3, 0] }} time={{ duration: 4 }} />
      <Part
        name="cap"
        at={{ right: "1%", top: "2%", width: "52%" }}
        play={play}
        move={{ y: ["-34%", "0%", "-9%", "0%", "0%", "-34%"], rotate: [-14, 0, 4, 0, 0, -14], opacity: [0, 1, 1, 1, 1, 0] }}
        time={{ duration: 4, times: [0, 0.14, 0.2, 0.27, 0.93, 1] }}
      />
      <Part name="medal" at={{ right: "4%", bottom: "2%", width: "33%" }} origin="50% 0%" play={play} move={{ rotate: [-11, 11, -11] }} time={{ duration: 2 }} />
      <Spark at={{ left: "1%", top: "6%", width: "12%" }} play={play} delay={0.3} color="#FF6B7A" />
      <Spark at={{ left: "18%", bottom: "2%", width: "9%" }} play={play} delay={1.2} color="#2FD3A0" />
    </>
  );
}
