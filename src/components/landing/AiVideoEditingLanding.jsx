"use client";

import { mentorHref } from "@/lib/mentors";
import { useEffect, useRef, useState } from "react";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import Link from "next/link";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { FaWhatsapp } from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import {
  LuArrowRight, LuBriefcase, LuCheck, LuClapperboard, LuFacebook, LuFlag, LuGraduationCap, LuCalendarDays, LuFlame, LuListChecks, LuYoutube,
  LuMail, LuMessageCircleQuestion, LuPlus, LuRoute, LuScissors, LuSettings, LuShoppingCart, LuSmartphone, LuSparkles,
  LuStore, LuUpload, LuWallet, LuWifi, LuX,
} from "react-icons/lu";
import SectionDecor from "@/components/Home/SectionDecor";
import SectionHeading from "@/components/Home/SectionHeading";
import { useLanguage } from "@/context/LanguageContext";
import { fetchCoursesData } from "@/redux/CourseSlice";
import { fetchMentorsData } from "@/redux/mentorSlice";
import { priceLabel, toNumber } from "@/lib/coursePrice";
import content from "./aiVideoContent";
import LandingCheckout from "./LandingCheckout";
import CourseIncludes from "./CourseIncludes";
import MentorPhotos from "./MentorPhotos";
import OfferPrice from "./OfferPrice";
import IntroVideo from "./IntroVideo";
import StepPath from "./StepPath";

// Every text style of the site reads --font-anek, so setting it here changes the font of this page only.
// Used for Bangla; English keeps the site font.
const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-anek",
});
// Hind Siliguri's ১ is hard to read, so big Bangla numbers use Anek Bangla
const numberFont = Anek_Bangla({ subsets: ["bengali", "latin"], weight: ["600"], variable: "--font-number" });

const WHATSAPP = "https://wa.me/8801711946614";
const SUPPORT_NUMBER = "01711946614";
const CONTAINER = "container relative mx-auto px-4 sm:px-6 lg:px-8";
// Sections after the hero: on PC the whole block is drawn a little smaller so each one fits the screen. Phones stay as they are.
const SECTION_BOX = `${CONTAINER} lg:[zoom:0.85]`;
// Phones keep their gap under each heading; PC sits the content closer
const HEAD_GAP = "mb-8 lg:mb-4";
const CARD = "rounded-md border border-gray-200 bg-white shadow-sm";
const BUTTON =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#EA580C] font-semibold text-white shadow-lg transition-colors hover:bg-[#C2410C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]";

// Icon and soft colour of each step, in the order the steps run
const STEP_STYLES = [
  [LuSparkles, "#FFF3E8", "#EA580C"],
  [LuClapperboard, "#E6F7F5", "#0b7f79"],
  [LuScissors, "#F1ECFF", "#6D4AE0"],
  [LuFlag, "#E8F1FF", "#1D6FD8"],
  [LuSettings, "#FFF6DB", "#A66A00"],
  [LuUpload, "#FFEAF0", "#CF2F5C"],
  [LuWallet, "#E7F8EC", "#1B8A43"],
];
const EARN_STYLES = [
  [LuFacebook, "#E8F1FF", "#1D6FD8"],
  [LuYoutube, "#FFE9E9", "#DC2626"],
  [LuStore, "#FFF3E8", "#EA580C"],
  [LuBriefcase, "#E6F7F5", "#0b7f79"],
];

const NEED_ICONS = { experience: LuGraduationCap, device: LuSmartphone, internet: LuWifi, facebook: LuFacebook, gmail: LuMail, page: LuFlag };
const NEED_STYLES = {
  must: [LuCheck, "#0b7f79", "#FFFFFF"],
  yes: [LuCheck, "#E6F7F5", "#0b7f79"],
  no: [LuX, "#FFF3E8", "#C2410C"],
};

const youtubeId = (url = "") => url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5, delay },
});

const AiVideoEditingLanding = () => {
  const { language } = useLanguage();
  const bn = language === "bn";
  const c = content[bn ? "bn" : "en"];
  const dispatch = useDispatch();
  const course = useSelector((state) => state.courses?.courses)?.find(({ slug }) => slug?.startsWith("quick-earning"));
  const mentor = useSelector((state) => state.mentors?.mentors)?.find(({ _id, id }) => course?.mentor && [_id, id].includes(course.mentor));

  const heroBuy = useRef(null);
  const checkout = useRef(null);
  const [visible, setVisible] = useState({ hero: true, checkout: false });

  useEffect(() => {
    dispatch(fetchCoursesData());
    dispatch(fetchMentorsData());
  }, [dispatch]);

  // The floating bar rests while the hero button or the order form is already on screen
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) =>
        setVisible((now) => ({ ...now, [target === checkout.current ? "checkout" : "hero"]: isIntersecting })));
    });
    observer.observe(heroBuy.current);
    observer.observe(checkout.current);
    return () => observer.disconnect();
  }, []);

  const goToCheckout = (e) => {
    e.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    checkout.current.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    // Not on phones, where the keyboard would cover the form
    if (window.matchMedia("(pointer: fine)").matches) document.getElementById("order-name")?.focus({ preventScroll: true });
  };

  const digits = (value) => (bn ? String(value).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]) : String(value));
  // "৩৯৯ টাকা" / "৳399", the same wording as the offer block
  const money = (value) => c.offer.money(digits(toNumber(value).toLocaleString(bn ? "en-IN" : "en-US")));
  const price = course && money(priceLabel(course));
  const oldPrice = course?.offerPrice && course.offerPrice !== course.fee ? money(course.fee) : null;
  // Steps are the ones written in the course details; Bangla has its own wording of the same list
  const steps = bn && (!course?.roadmap?.length || course.roadmap.length === c.journey.length)
    ? c.journey
    : (course?.roadmap || []).map(({ title, text }) => [title, text]);
  const video = youtubeId(course?.previewVideo);
  const mentorWords = c.mentors[mentor?.name] || {};
  const floatingHidden = visible.hero || visible.checkout;

  const getCourse = (className, label = c.admit) => (
    <a href="#checkout" onClick={goToCheckout} className={`${BUTTON} ${className}`}>
      {label} <LuArrowRight aria-hidden="true" />
    </a>
  );

  return (
    <div className={`overflow-hidden bg-white [&_.outfit]:!font-semibold [&_h2.outfit]:!font-bold [&_h2.outfit]:!text-[1.625rem] sm:[&_h2.outfit]:!text-[2rem] lg:[&_h2.outfit]:!text-[2.375rem] ${numberFont.variable} ${bn ? `${hind.className} ${hind.variable}` : ""}`}>
      {/* Hero. Phones: title, video, price and button fill the first screen, the details follow.
          Desktop: words on the left, video and price on the right. */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#eef9f8] via-[#f8fcfb] to-[#FFF3E8] pb-10 pt-4 sm:pt-8 lg:py-14">
        <SectionDecor />
        <div className={`${CONTAINER} grid gap-y-3 sm:gap-y-5 lg:grid-cols-[1.05fr_1fr] lg:gap-x-12 lg:gap-y-0`}>
          <div className="hero-rise text-center lg:self-end lg:text-left">
            <p className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#41bfb8]/30 bg-white px-3 py-1 text-xs font-medium text-[#0b7f79] shadow-sm">
              <LuGraduationCap aria-hidden="true" className="text-sm" /> {c.subtitle}
            </p>
            {/* Two lines: the promise, then the result */}
            <h1 className={`mt-2 font-bold lg:mt-4 text-gray-900 ${bn ? "text-[clamp(1.4rem,6.5vw,2.6rem)] leading-[1.4] lg:text-[2.45rem] xl:text-[2.65rem]" : "text-[clamp(1.55rem,6.9vw,2.95rem)] leading-[1.15] tracking-[-0.02em] lg:text-[2.3rem] xl:text-[2.5rem]"}`}>
              <span className="block">{c.title}</span>
              <span className="block text-[#EA580C]">{c.titleAccent}</span>
            </h1>
          </div>

          <div className="overflow-hidden rounded-md border border-gray-200 bg-white shadow-2xl lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            {/* Phones: the video takes the height left on the first screen (372px is everything else), up to a full square, so the buy button ends that screen */}
            <div className="relative w-full overflow-hidden max-md:h-[clamp(192px,calc(100svh-372px),calc(100vw-34px))] md:aspect-video">
              {video ? (
                <iframe
                  src={`https://www.youtube.com/embed/${video}?rel=0`}
                  title={`${c.title} ${c.titleAccent}`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              ) : (
                <IntroVideo label={`${c.title} ${c.titleAccent}`} soundOn={bn ? "সাউন্ড চালু করুন" : "Turn sound on"} closeLabel={bn ? "ভিডিও বন্ধ করুন" : "Close video"} />
              )}
            </div>
            <div ref={heroBuy} className="flex flex-col items-center justify-between gap-2.5 px-4 py-3 sm:flex-row sm:gap-3">
              {course && <OfferPrice course={course} words={c.offer} bn={bn} />}
              {getCourse("w-full px-6 py-3 sm:w-auto", c.admitFirst)}
            </div>
          </div>

          <div className="mt-4 text-center lg:col-start-1 lg:row-start-2 lg:self-start lg:text-left">
            <p className="mx-auto max-w-xl leading-relaxed text-gray-600 lg:mx-0 lg:text-lg">{c.intro}</p>
            <div className="mx-auto mt-5 max-w-xl lg:mx-0 lg:mt-6">
              <CourseIncludes items={c.includes} />
              <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#EA580C]/25 bg-[#FFF3E8] px-4 py-1.5 text-sm font-medium text-[#C2410C]">
                <LuCalendarDays aria-hidden="true" className="text-base" /> {c.startDate}
              </p>
            </div>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-3 rounded-full border border-[#25D366]/50 bg-white py-1.5 pl-1.5 pr-5 shadow-sm transition-colors hover:bg-[#E9FBF0] lg:mt-7">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-xl text-white"><FaWhatsapp aria-hidden="true" /></span>
              <span className="text-left leading-tight">
                <span className="block text-xs font-medium text-gray-500">{c.supportLabel}</span>
                <span className="font-semibold text-[#128C4B]">{digits(SUPPORT_NUMBER)}</span>
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* The full process */}
      <section className="relative overflow-hidden bg-white py-10 lg:py-11">
        <div className={SECTION_BOX}>
          <SectionHeading Icon={LuRoute} {...c.journeyHead} gap={HEAD_GAP} />
          <StepPath colors={STEP_STYLES.map(([, , color]) => color)}>
            {steps.map(([title, text], i) => {
              const [Icon, tint, color] = STEP_STYLES[i % STEP_STYLES.length];
              return (
                <motion.div key={title} {...rise((i % 4) * 0.08)} className={`${CARD} h-full p-3 sm:p-5 transition-shadow duration-300 hover:shadow-xl`}>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-md text-xl sm:h-12 sm:w-12 sm:text-2xl" style={{ backgroundColor: tint, color }}>
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="rounded-full px-2.5 py-1 text-xs font-semibold sm:px-3" style={{ backgroundColor: tint, color }}>
                      {c.step} {digits(i + 1)}
                    </span>
                  </div>
                  <h3 className="outfit mt-3 text-base font-semibold leading-snug text-gray-900 sm:mt-4 sm:text-lg">{title}</h3>
                  <p className="mt-1 text-[0.8rem] leading-normal text-gray-600 sm:mt-1.5 sm:text-sm sm:leading-relaxed">{text}</p>
                </motion.div>
              );
            })}
            {/* The path ends at the price and button */}
            <motion.div key="order" {...rise(0.24)} className="flex h-full flex-col justify-between gap-3 rounded-md border border-[#EA580C]/25 bg-[#FFF3E8] p-3 sm:gap-5 sm:p-5">
              <p className="outfit text-base font-semibold leading-snug text-gray-900 sm:text-lg">{c.ready}</p>
              <div className="space-y-4">
                {price && (
                  <p className="flex flex-wrap items-end gap-x-2">
                    <span className="text-2xl leading-none text-[#EA580C] [font-family:var(--font-number)] sm:text-3xl">{price}</span>
                    {oldPrice && <s className="text-gray-400 [font-family:var(--font-number)]">{oldPrice}</s>}
                  </p>
                )}
                {getCourse("w-full px-2 py-2.5 text-sm sm:px-5 sm:py-3 sm:text-base")}
              </div>
            </motion.div>
          </StepPath>
        </div>
      </section>

      {/* What a student needs, and does not need, to join */}
      <section className="relative overflow-hidden bg-[#f5faf9] py-10 lg:py-11">
        <SectionDecor flip />
        <div className={SECTION_BOX}>
          <SectionHeading Icon={LuListChecks} {...c.needHead} gap={HEAD_GAP} />
          <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:gap-5 lg:flex lg:max-w-none lg:flex-wrap lg:justify-center lg:gap-3">
            {/* The one thing that matters most, across the full row */}
            <motion.li {...rise()} className="col-span-full flex flex-col lg:w-full items-center gap-4 rounded-md border border-[#EA580C]/30 bg-gradient-to-r from-[#FFF3E8] to-white p-5 text-center shadow-md sm:flex-row sm:p-6 sm:text-left">
              <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#EA580C] text-3xl text-white">
                <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[#EA580C]/30 [animation-duration:2.5s] motion-reduce:animate-none" />
                <LuFlame aria-hidden="true" className="relative" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#C2410C]">{c.needFirst.label}</p>
                <h3 className="outfit mt-0.5 text-xl leading-snug text-gray-900 sm:text-2xl">{c.needFirst.title}</h3>
                <p className="mt-1 text-sm text-gray-600 sm:text-base">{c.needFirst.text}</p>
              </div>
              <ul className="flex flex-wrap justify-center gap-2 sm:max-w-[17rem] sm:justify-end">
                {c.needFirst.points.map((point) => (
                  <li key={point} className="inline-flex items-center gap-1.5 rounded-full border border-[#EA580C]/25 bg-white px-3 py-1 text-sm text-gray-800">
                    <LuCheck aria-hidden="true" className="text-[#EA580C]" /> {point}
                  </li>
                ))}
              </ul>
            </motion.li>
            {c.needs.map(([icon, answer, title], i) => {
              const Icon = NEED_ICONS[icon];
              const [Mark, tint, color] = NEED_STYLES[answer];
              return (
                <motion.li key={icon} {...rise((i % 3) * 0.08)} className={`${CARD} flex flex-col items-center px-2 py-3 text-center transition-shadow duration-300 hover:shadow-xl sm:p-5 lg:px-5 lg:py-4`}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full text-xl sm:h-12 sm:w-12 sm:text-2xl" style={{ backgroundColor: tint, color }}>
                    <Icon aria-hidden="true" />
                  </span>
                  <h3 className="outfit my-2 whitespace-nowrap text-[0.9rem] leading-snug text-gray-900 sm:text-lg">{title}</h3>
                  <p className="mt-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ backgroundColor: tint, color }}>
                    <Mark aria-hidden="true" className="text-sm" /> {c.needLabels[answer]}
                  </p>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Earning */}
      <section className="relative overflow-hidden bg-white py-10 lg:py-11">
        <div className={SECTION_BOX}>
          <SectionHeading Icon={LuWallet} {...c.earnHead} gap={HEAD_GAP} />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {c.earn.map((title, i) => {
              const [Icon, tint, color] = EARN_STYLES[i];
              return (
                <motion.div key={title} {...rise(i * 0.1)} className={`${CARD} px-2 py-4 text-center sm:p-6 transition-shadow duration-300 hover:shadow-xl`}>
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full text-2xl sm:h-16 sm:w-16 sm:text-3xl" style={{ backgroundColor: tint, color }}>
                    <Icon aria-hidden="true" />
                  </span>
                  <h3 className="outfit mt-2 whitespace-nowrap text-[0.9rem] sm:mt-4 sm:text-lg font-semibold text-gray-900">{title}</h3>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mentor */}
      {mentor && (
        <section className="relative overflow-hidden bg-[#f5faf9] py-10 lg:py-11">
          <SectionDecor />
          <div className={SECTION_BOX}>
            <SectionHeading Icon={LuGraduationCap} {...c.mentorHead} gap={HEAD_GAP} />
            <motion.div {...rise()} className="relative mx-auto max-w-4xl">
              <span aria-hidden="true" className="absolute -inset-2 animate-pulse rounded-2xl bg-gradient-to-tr from-teal-500 to-amber-500 opacity-25 blur-lg [animation-duration:3s] motion-reduce:animate-none" />
              <div className="relative rounded-md bg-white p-5 shadow-xl sm:p-6 lg:p-8">
                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left lg:gap-8">
                  <div className="relative shrink-0">
                    <span aria-hidden="true" className="absolute -inset-2 animate-pulse rounded-[2rem] bg-gradient-to-tr from-teal-500 to-amber-500 opacity-50 blur-md [animation-duration:3s] motion-reduce:animate-none" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mentor.image} alt={mentorWords.name || mentor.name} className="relative h-44 w-44 rounded-[1.75rem] border-4 border-white object-cover object-top shadow-2xl" />
                  </div>
                  <div>
                    <h3 className="outfit flex items-center justify-center gap-2 text-2xl text-gray-900 sm:justify-start lg:text-3xl">
                      {mentorWords.name || mentor.name}
                      <MdVerified aria-hidden="true" className="shrink-0 text-xl text-blue-500" />
                    </h3>
                    <p className="mt-1 text-lg font-medium text-[#0b7f79]">{mentorWords.designation || mentor.designation}</p>
                    <p className="mt-2 line-clamp-3 leading-relaxed text-gray-600">{mentorWords.details || mentor.details}</p>
                    <Link
                      href={mentorHref(mentor)}
                      className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#0b7f79] px-5 py-2 text-sm font-medium text-[#0b7f79] transition-colors hover:bg-[#0b7f79] hover:text-white"
                    >
                      {c.mentorLink} <LuArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                {mentorWords.photos && (
                  <div className="mt-5">
                    <MentorPhotos photos={mentorWords.photos} words={c.gallery} />
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Checkout, right on this page */}
      <section id="checkout" ref={checkout} className="relative scroll-mt-20 overflow-hidden bg-gradient-to-br from-[#FFF3E8] via-[#fffaf5] to-[#eef9f8] py-10 lg:py-11">
        <div className={SECTION_BOX}>
          <SectionHeading Icon={LuShoppingCart} {...c.checkoutHead} gap={HEAD_GAP} />
          {course && (
            <LandingCheckout
              course={course}
              words={c.checkout}
              price={price}
              digits={digits}
              offer={c.offer}
              bn={bn}
            />
          )}
        </div>
      </section>

      {/* Questions */}
      <section className="relative overflow-hidden bg-white py-10 lg:py-11">
        <div className={SECTION_BOX}>
          <SectionHeading Icon={LuMessageCircleQuestion} {...c.faqHead} gap={HEAD_GAP} />
          <div className="mx-auto max-w-3xl space-y-3">
            {c.faq.map(([question, answer], i) => (
              <details key={question} open={i === 0} className={`group ${CARD} transition-colors open:border-[#EA580C]/40`}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold leading-snug text-gray-900 [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF3E8] text-[#EA580C] transition-transform duration-200 group-open:rotate-45">
                    <LuPlus aria-hidden="true" />
                  </span>
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-gray-600">{answer}</p>
              </details>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
            <p className="font-medium text-gray-700">{c.askMore}</p>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border border-[#25D366] bg-white px-5 py-2.5 font-semibold text-[#128C4B] transition-colors hover:bg-[#E9FBF0]">
              <FaWhatsapp aria-hidden="true" className="text-xl text-[#25D366]" /> {c.whatsapp}: {digits(SUPPORT_NUMBER)}
            </a>
          </div>
        </div>
      </section>

      {/* Support on WhatsApp, always a tap away, above the floating buy button */}
      <a
        href={WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${c.whatsapp}: ${SUPPORT_NUMBER}`}
        title={`${c.whatsapp}: ${SUPPORT_NUMBER}`}
        className="fixed bottom-[4.25rem] left-3 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-[1.7rem] text-white shadow-2xl ring-4 ring-white transition-transform hover:scale-105 sm:bottom-20 md:bottom-[5.75rem] md:left-6 md:h-14 md:w-14 md:text-3xl"
      >
        <FaWhatsapp aria-hidden="true" />
      </a>

      {/* Floating buy button in the bottom left corner; the intro video floats in the bottom right */}
      {course && (
        <div
          inert={floatingHidden}
          className={`fixed bottom-4 left-3 z-30 transition duration-300 md:bottom-6 md:left-6 ${
            floatingHidden ? "translate-y-[150%] opacity-0" : "translate-y-0 opacity-100"
          }`}
        >
          {getCourse("buy-nudge px-4 py-2.5 text-sm shadow-2xl sm:px-5 sm:py-3 sm:text-base")}
        </div>
      )}
    </div>
  );
};

export default AiVideoEditingLanding;
