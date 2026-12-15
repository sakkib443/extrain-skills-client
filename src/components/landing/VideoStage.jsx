"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import TigerCub from "./TigerCub";

// The painted forest behind the cub
const Scene = ({ id }) => (
  <>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FF9A5A" />
        <stop offset=".55" stopColor="#FFD08C" />
        <stop offset="1" stopColor="#FFF0CF" />
      </linearGradient>
      <linearGradient id={`${id}-hill`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#57C39A" />
        <stop offset="1" stopColor="#0E7C6B" />
      </linearGradient>
      <radialGradient id={`${id}-leaf`} cx=".35" cy=".25" r=".9">
        <stop offset="0" stopColor="#7BE0B0" />
        <stop offset="1" stopColor="#0B6E60" />
      </radialGradient>
    </defs>
    <rect width="640" height="400" fill={`url(#${id}-sky)`} />
    <circle cx="500" cy="104" r="46" fill="#FFF6DC" />
    <circle cx="500" cy="104" r="72" fill="#FFF6DC" opacity=".3" />
    <path d="M0 270Q130 180 290 250T640 220V400H0Z" fill="#8AD6AE" />
    <path d="M0 320Q170 250 340 312T640 290V400H0Z" fill={`url(#${id}-hill)`} />
    {[[70, 292, 1], [140, 316, 0.7], [560, 278, 1.1], [486, 304, 0.7]].map(([x, y, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x="-8" y="-20" width="16" height="60" rx="7" fill="#8A4B23" />
        <circle cx="0" cy="-58" r="46" fill={`url(#${id}-leaf)`} />
        <circle cx="-28" cy="-34" r="28" fill={`url(#${id}-leaf)`} />
        <circle cx="30" cy="-32" r="26" fill={`url(#${id}-leaf)`} />
      </g>
    ))}
    <ellipse cx="320" cy="366" rx="112" ry="15" fill="#064a41" opacity=".4" />
  </>
);

const Script = ({ bn, label }) => {
  const lines = bn
    ? ["দৃশ্য ১: বনের ভেতর সকাল", "ছোট্ট বাঘ হাত নেড়ে বলে,", "“বন্ধু, আজ কোথায় যাবে?”"]
    : ["Scene 1: morning in the forest", "A little tiger waves and says,", "“Friend, where are we going today?”"];
  return (
    <>
      <rect x="-36" width="712" height="400" fill="#EDF7F5" />
      <rect x="110" y="62" width="420" height="276" rx="14" fill="#fff" stroke="#E6E0CF" />
      <rect x="110" y="62" width="420" height="50" rx="14" fill="#FFE9A3" />
      <rect x="110" y="96" width="420" height="16" fill="#FFE9A3" />
      <text x="136" y="95" fontSize="20" fontWeight="700" fill="#061b1b">{label}</text>
      {lines.map((text, i) => (
        <text key={text} x="136" y={162 + i * 46} fontSize="22" fontWeight={i === 2 ? 700 : 500} fill={i === 2 ? "#C2410C" : "#16302f"}>{text}</text>
      ))}
      <rect x="136" y="276" width="250" height="9" rx="4.500" fill="#e2dccb" />
      <rect x="136" y="298" width="170" height="9" rx="4.500" fill="#e2dccb" />
      <rect x="412" y="272" width="2.500" height="22" fill="#C2410C"><animate attributeName="opacity" values="1;1;0;0" dur="1s" repeatCount="indefinite" /></rect>
    </>
  );
};

const Model = () => (
  <>
    <rect x="-36" width="712" height="400" fill="#EDF7F5" />
    <g stroke="#BFE0DB" strokeWidth="1">
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${320 + (i - 6) * 34} 250L${320 + (i - 6) * 120} 400`} />)}
      {[250, 264, 284, 312, 350].map((y) => <path key={y} d={`M0 ${y}H640`} />)}
    </g>
    <g transform="translate(320 214)"><TigerCub wire id="wire" /></g>
    <g strokeWidth="3.500" strokeLinecap="round" fontSize="15" fontWeight="700">
      <path d="M60 350V306" stroke="#2FAE62" /><path d="M60 350H104" stroke="#E8623F" /><path d="M60 350L34 372" stroke="#3B8FE0" />
      <g stroke="none"><text x="55" y="298" fill="#2FAE62">Y</text><text x="110" y="355" fill="#E8623F">X</text><text x="20" y="386" fill="#3B8FE0">Z</text></g>
    </g>
  </>
);

const Edit = ({ bn }) => (
  <>
    <rect x="-36" width="712" height="400" fill="#F4F8F8" />
    <svg x="140" y="16" width="360" height="225" viewBox="0 0 640 400"><Scene id="edit" /><g transform="translate(320 214)"><TigerCub id="edit-cub" /></g>
      <rect x="150" y="334" width="340" height="46" rx="8" fill="#061b1b" opacity=".82" />
      <text x="320" y="365" fontSize="25" fontWeight="700" fill="#FFD23F" textAnchor="middle">{bn ? "বন্ধু, আজ কোথায় যাবে?" : "Friend, where are we going?"}</text>
    </svg>
    <rect x="-36" y="256" width="712" height="144" fill="#fff" />
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x={62 + i * 134} y="274" width="128" height="40" rx="6" fill={["#FFC9A3", "#FFDCC2", "#FFC9A3", "#FFDCC2"][i]} /><circle cx={84 + i * 134} cy="294" r="9" fill="#F08A3C" /></g>)}
    <rect x="62" y="322" width="262" height="24" rx="6" fill="#FFE48A" /><rect x="332" y="322" width="196" height="24" rx="6" fill="#FFEFB8" />
    <rect x="62" y="354" width="530" height="30" rx="6" fill="#BFE8E4" />
    {Array.from({ length: 52 }, (_, i) => { const h = 6 + ((i * 37) % 17); return <rect key={i} x={70 + i * 10} y={369 - h / 2} width="4" height={h} rx="2" fill="#2f9d94" />; })}
    {["T", "♪"].map((c, i) => <text key={c} x="30" y={[340, 375][i]} fontSize="17" fontWeight="700" fill="#6f8f8d">{c}</text>)}
    <path d="M22 286h20v16h-20z" fill="none" stroke="#6f8f8d" strokeWidth="2.500" />
    <g><animateTransform attributeName="transform" type="translate" values="0 0;430 0" dur="4.5s" repeatCount="indefinite" /><path d="M110 264V392" stroke="#33494a" strokeWidth="2.500" /><path d="M102 258h16v9l-8 8-8-8z" fill="#33494a" /></g>
  </>
);

const Post = ({ bn }) => (
  <>
    <rect x="-36" width="712" height="400" fill="#EAF1FB" />
    <rect x="130" y="18" width="380" height="366" rx="16" fill="#fff" />
    <circle cx="164" cy="50" r="18" fill="#FFE3C2" />
    <g transform="translate(164 57) scale(.15)"><TigerCub id="dp" /></g>
    <text x="194" y="46" fontSize="17" fontWeight="700" fill="#0b1f1f">{bn ? "আপনার ফেসবুক পেজ" : "Your Facebook page"}</text>
    <text x="194" y="64" fontSize="13" fill="#64787a">{bn ? "এইমাত্র" : "Just now"}</text>
    <svg x="130" y="82" width="380" height="238" viewBox="0 0 640 400"><Scene id="post" /><g transform="translate(320 214)"><TigerCub id="post-cub" /></g></svg>
    <circle cx="320" cy="201" r="30" fill="#061b1b" opacity=".6" /><path d="M311 186v30l25-15z" fill="#fff" />
    <rect x="130" y="314" width="380" height="6" fill="#d8e3e2" /><rect x="130" y="314" width="120" height="6" fill="#EA580C"><animate attributeName="width" values="0;380" dur="4.5s" repeatCount="indefinite" /></rect>
    <g fontSize="15" fontWeight="600" fill="#48605f" textAnchor="middle">
      {(bn ? ["লাইক", "কমেন্ট", "শেয়ার"] : ["Like", "Comment", "Share"]).map((w, i) => <text key={w} x={200 + i * 120} y="358">{w}</text>)}
    </g>
    {[0, 1, 2].map((i) => (
      <g key={i} opacity="0">
        <animateTransform attributeName="transform" type="translate" values={`${470 + i * 14} 320;${486 - i * 26} 120`} dur="3s" begin={`${i * 0.9}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;1;1;0" dur="3s" begin={`${i * 0.9}s`} repeatCount="indefinite" />
        <circle r="17" fill={i === 1 ? "#1877F2" : "#F0385B"} />
        {i === 1 ? <path d="M-8-1h4v9h-4zM-2 8V-1L2-9q4 0 3 4l-1 4h5q2 1 1 3l-2 5q-1 1-3 1z" fill="#fff" /> : <path d="M0 8C-13-1-7-9 0-3 7-9 13-1 0 8Z" fill="#fff" />}
      </g>
    ))}
  </>
);

const VIEWS = [Script, Model, Edit, Post];

// A short looping film: the same cub goes from script to 3D model, edit and Facebook post
const VideoStage = ({ steps, bn }) => {
  const [active, setActive] = useState(0);
  const still = useReducedMotion();

  useEffect(() => {
    if (still) return undefined;
    const timer = setInterval(() => setActive((i) => (i + 1) % VIEWS.length), 4200);
    return () => clearInterval(timer);
  }, [still]);

  return (
    <div className="absolute inset-0">
      {VIEWS.map((View, i) => (
        <svg
          key={steps[i]}
          viewBox="-36 0 712 400"
          role="img"
          aria-label={steps[i]}
          aria-hidden={i !== active}
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${i === active ? "opacity-100" : "opacity-0"}`}
        >
          <View bn={bn} label={steps[0]} />
        </svg>
      ))}
      <p className="absolute left-3 top-3 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-[#16302f] shadow-sm sm:left-4 sm:top-4 sm:text-base">
        {bn ? "০১২৩৪"[active + 1] : active + 1}. {steps[active]}
      </p>
    </div>
  );
};

export default VideoStage;
