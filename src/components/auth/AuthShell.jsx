"use client";

import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { LuArrowRight, LuCircleAlert, LuCirclePlay, LuEye, LuEyeOff, LuHeadphones, LuLoader, LuLock, LuVideo } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";
import SectionDecor from "@/components/Home/SectionDecor";

const WHATSAPP = "https://wa.me/8801711946614";

const WORDS = {
  en: {
    points: [
      [LuVideo, "Live online classes", "Learn directly with the mentor"],
      [LuCirclePlay, "Your courses in one place", "Open them from your dashboard any time"],
      [LuHeadphones, "Help when you are stuck", "Our team answers your questions"],
    ],
    or: "or",
    google: "Continue with Google",
    help: "Need help? Message us on WhatsApp",
    show: "Show password",
    hide: "Hide password",
  },
  bn: {
    points: [
      [LuVideo, "লাইভ অনলাইন ক্লাস", "মেন্টরের কাছে সরাসরি শিখুন"],
      [LuCirclePlay, "সব কোর্স এক জায়গায়", "ড্যাশবোর্ড থেকে যেকোনো সময় দেখুন"],
      [LuHeadphones, "আটকে গেলে সাপোর্ট", "আপনার প্রশ্নের উত্তর দেবে আমাদের টিম"],
    ],
    or: "অথবা",
    google: "গুগল দিয়ে চালিয়ে যান",
    help: "সাহায্য লাগবে? হোয়াটসঅ্যাপে মেসেজ দিন",
    show: "পাসওয়ার্ড দেখুন",
    hide: "পাসওয়ার্ড লুকান",
  },
};

const useWords = () => WORDS[useLanguage().language === "bn" ? "bn" : "en"];

// Shared frame of the sign in and sign up pages: a welcome panel on PC, the form on every screen
const AuthShell = ({ panelTitle, panelAccent, panelText, title, subtitle, children }) => {
  const { language } = useLanguage();
  const words = useWords();

  return (
    <main className={`relative overflow-hidden bg-gradient-to-br from-[#eef9f8] via-[#f8fcfb] to-[#FFF3E8] py-6 sm:py-10 lg:py-14 ${language === "bn" ? "hind-siliguri" : ""}`}>
      <SectionDecor />
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-md overflow-hidden rounded-md border border-gray-200 bg-white shadow-2xl lg:max-w-5xl lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative hidden flex-col justify-center overflow-hidden bg-[#0b3a38] p-10 text-white lg:flex">
            <span aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#41bfb8]/25 blur-3xl" />
            <span aria-hidden="true" className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#EA580C]/25 blur-3xl" />
            <div className="relative">
              <h2 className="outfit text-3xl font-bold leading-snug">
                {panelTitle} <span className="text-[#FDBA74]">{panelAccent}</span>
              </h2>
              <p className="mt-3 leading-relaxed text-white/80">{panelText}</p>
              <ul className="mt-8 space-y-5">
                {words.points.map(([Icon, head, text]) => (
                  <li key={head} className="flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white/10 text-xl text-[#7fe0da]">
                      <Icon aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-semibold">{head}</span>
                      <span className="block text-sm text-white/75">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="p-5 sm:p-8 lg:p-10">
            <h1 className="outfit text-2xl font-bold leading-snug text-gray-900 sm:text-3xl">{title}</h1>
            <p className="mt-1 text-sm text-gray-600 sm:text-base">{subtitle}</p>
            <div className="mt-5 sm:mt-6">{children}</div>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-[#0b7f79] hover:underline">
              <FaWhatsapp aria-hidden="true" className="text-lg text-[#128C4B]" /> {words.help}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
};

export const Field = ({ label, hint, Icon, children, ...input }) => (
  <div>
    <label htmlFor={input.id} className="text-sm font-medium text-gray-700">
      {label} {hint && <span className="font-normal text-gray-500">{hint}</span>}
    </label>
    <div className="relative mt-1">
      <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#0b7f79]" />
      <input
        {...input}
        className={`block w-full rounded-md border border-gray-300 bg-white py-2.5 pl-10 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 ${children ? "pr-12" : "pr-3.5"}`}
      />
      {children}
    </div>
  </div>
);

export const PasswordField = (props) => {
  const words = useWords();
  const [shown, setShown] = useState(false);
  return (
    <Field {...props} Icon={LuLock} type={shown ? "text" : "password"}>
      <button
        type="button"
        onClick={() => setShown(!shown)}
        aria-label={shown ? words.hide : words.show}
        className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-lg text-gray-500 hover:text-[#0b7f79]"
      >
        {shown ? <LuEyeOff aria-hidden="true" /> : <LuEye aria-hidden="true" />}
      </button>
    </Field>
  );
};

export const ErrorNote = ({ children }) =>
  children ? (
    <p role="alert" className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-[#B91C1C]">
      <LuCircleAlert aria-hidden="true" className="mt-0.5 shrink-0 text-base" /> {children}
    </p>
  ) : null;

export const SubmitButton = ({ busy, children }) => (
  <button type="submit" disabled={busy} className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#EA580C] px-5 py-3 text-base font-semibold text-white shadow-lg transition-colors hover:bg-[#C2410C] disabled:cursor-wait disabled:opacity-70">
    {children} {busy ? <LuLoader aria-hidden="true" className="animate-spin" /> : <LuArrowRight aria-hidden="true" />}
  </button>
);

export const GoogleButton = ({ onClick, disabled }) => {
  const words = useWords();
  return (
    <>
      <div className="my-4 flex items-center gap-3 text-sm text-gray-500 before:h-px before:flex-1 before:bg-gray-200 after:h-px after:flex-1 after:bg-gray-200">{words.or}</div>
      <button type="button" onClick={onClick} disabled={disabled} className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-md border border-gray-300 bg-white px-5 py-2.5 font-medium text-gray-800 transition-colors hover:bg-gray-50 disabled:opacity-60">
        <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        {words.google}
      </button>
    </>
  );
};

export default AuthShell;
