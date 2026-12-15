"use client";

import { useEffect, useRef, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { LuArrowRight, LuCheck, LuClipboardPen, LuCopy, LuHeadphones, LuTrendingUp, LuVideo, LuLoader, LuLock, LuMail, LuMapPin, LuPhone, LuUser, LuLockOpen, LuWallet } from "react-icons/lu";
import API_BASE_URL from "@/config/api";
import OfferPrice from "./OfferPrice";

const HOW_ICONS = { form: LuClipboardPen, pay: LuWallet, access: LuLockOpen, live: LuVideo, support: LuHeadphones, earn: LuTrendingUp };
// Anek Bangla, set up by the landing page, keeps Bangla ১ readable in big numbers
const NUMBER = "[font-family:var(--font-number)]";

const PAY_NUMBER = "01711946614";
const WHATSAPP = "https://wa.me/8801711946614";
const FIELDS = [
  { name: "name", Icon: LuUser, type: "text", autoComplete: "name" },
  { name: "phone", Icon: LuPhone, type: "tel", autoComplete: "tel", placeholder: "01XXXXXXXXX" },
  { name: "email", Icon: LuMail, type: "email", autoComplete: "email", placeholder: "name@example.com" },
  { name: "location", Icon: LuMapPin, type: "text", autoComplete: "address-level2" },
];

// Bangla digits, spaces, dashes and the country code are all fine
const cleanPhone = (value) =>
  value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/[^0-9]/g, "").replace(/^88(?=01)/, "");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// One id per browser, so typing updates the same saved form instead of adding new ones
const formKey = () => {
  let key = localStorage.getItem("order-form-key");
  if (!key) {
    key = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem("order-form-key", key);
  }
  return key;
};

// Order form of the landing page. What is typed is saved under Incomplete Orders as soon as there is a
// phone number or an email; the order button places the order and opens a student account.
const LandingCheckout = ({ course, words, price, digits, offer, bn }) => {
  const [form, setForm] = useState({ name: "", phone: "", email: "", location: "" });
  const [status, setStatus] = useState("idle"); // idle, sending, done
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [account, setAccount] = useState(null); // { account: "created" | "exists", loginId }
  const lastSaved = useRef("");

  // Save the form about a second after typing stops
  useEffect(() => {
    if (status !== "idle" || !(cleanPhone(form.phone).length === 11 || EMAIL.test(form.email.trim()))) return;
    const body = JSON.stringify({ key: formKey(), ...form, phone: cleanPhone(form.phone), courseId: String(course.id ?? course._id) });
    if (body === lastSaved.current) return;
    const timer = setTimeout(() => {
      lastSaved.current = body;
      fetch(`${API_BASE_URL}/orders/capture`, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }, 1000);
    return () => clearTimeout(timer);
  }, [form, status, course]);

  const submit = async (e) => {
    e.preventDefault();
    const phone = cleanPhone(form.phone);
    if (!/^01[3-9]\d{8}$/.test(phone)) {
      setError(words.phoneError);
      return;
    }
    setError("");
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE_URL}/orders/place`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: formKey(),
          name: form.name.trim(),
          phone,
          email: form.email.trim(),
          location: form.location.trim(),
          courseId: String(course.id ?? course._id),
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setAccount(data.data);
      localStorage.removeItem("order-form-key");
      setStatus("done");
    } catch {
      setStatus("idle");
      setError(words.sendError);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(PAY_NUMBER);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-md border border-gray-200 bg-white shadow-2xl lg:max-w-none lg:grid-cols-2">
      {/* What they are buying and how joining works */}
      <div className="flex flex-col justify-center border-b border-gray-200 bg-[#f5faf9] p-3 sm:p-4 lg:border-b-0 lg:border-r lg:bg-gradient-to-br lg:from-[#eef9f8] lg:via-[#f5faf9] lg:to-[#FFF3E8] lg:p-8">
        {/* PC: a short heading, each step with a line of text, and a WhatsApp help card */}
        <div className="hidden lg:block">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-medium text-[#0b7f79] shadow-sm">
            <LuCheck aria-hidden="true" /> {words.courseName}
          </p>
          <h3 className="outfit mt-3 text-[2.15rem] [&.outfit.outfit]:!font-bold leading-snug text-gray-900">{words.howHead}</h3>
          <ol className="relative mt-5 space-y-3 before:absolute before:bottom-5 before:left-5 before:top-5 before:w-0.5 before:bg-gradient-to-b before:from-[#EA580C]/40 before:to-[#41bfb8]/40">
            {words.how.map(([icon, title], i) => {
              const Icon = HOW_ICONS[icon];
              return (
                <li key={icon} className="relative flex items-center gap-4">
                  <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#EA580C] text-lg text-white shadow-md">
                    <Icon aria-hidden="true" />
                  </span>
                  <span className="flex-1 rounded-md border border-gray-200 bg-white px-4 py-2.5 shadow-sm">
                    <span className="flex items-baseline gap-2">
                      <span className={`${NUMBER} text-sm text-[#EA580C]`}>{digits(i + 1)}.</span>
                      <span className="font-semibold text-gray-900">{title}</span>
                    </span>
                    <span className="block text-sm text-gray-600">{words.howText[icon]}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex items-center gap-3 rounded-md border border-[#128C4B]/25 bg-white px-4 py-3 shadow-sm transition-colors hover:border-[#128C4B]/50"
          >
            <FaWhatsapp aria-hidden="true" className="shrink-0 text-3xl text-[#128C4B]" />
            <span className="flex-1">
              <span className="block font-semibold text-gray-900">{words.helpTitle}</span>
              <span className="block text-sm text-gray-600">{words.helpText}</span>
            </span>
            <span className={`${NUMBER} font-semibold text-[#128C4B]`}>{digits(PAY_NUMBER)}</span>
          </a>
        </div>

        {/* Phones and tablets: the six small step tiles */}
        <ol className="grid grid-cols-3 gap-1.5 sm:gap-2 lg:hidden">
          {words.how.map(([icon, title], i) => {
            const Icon = HOW_ICONS[icon];
            return (
              <li key={icon} className="relative flex flex-col items-center rounded-md border border-gray-200 bg-white px-1 pb-2 pt-3 text-center shadow-sm">
                <span className={`${NUMBER} absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#EA580C] pt-px text-xs text-white`}>{digits(i + 1)}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF3E8] text-lg text-[#C2410C]">
                  <Icon aria-hidden="true" />
                </span>
                <span className="mt-1.5 text-xs font-medium leading-tight text-gray-900 sm:text-[0.8rem]">{title}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {status === "done" ? (
        <div role="status" className="flex flex-col justify-center p-6 lg:p-8">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0b7f79] text-3xl text-white"><LuCheck aria-hidden="true" /></span>
          <h3 className="outfit mt-4 text-2xl font-semibold leading-snug text-gray-900">{words.doneTitle}</h3>
          <p className="mt-2 leading-relaxed text-gray-600">{words.donePay(price)}</p>
          {account && (
            <p className="mt-4 rounded-md border border-[#41bfb8]/30 bg-[#E6F7F5] px-4 py-3 text-sm leading-relaxed text-gray-800">
              {account.account === "created" ? words.accountCreated(digits(account.loginId)) : words.accountExists}
            </p>
          )}
          <div className="mt-5 flex items-center justify-between gap-4 rounded-md border-2 border-dashed border-[#f2b58f] px-5 py-4">
            <span>
              <span className="block text-sm text-gray-500">{words.payVia}</span>
              <span className="text-2xl font-semibold tracking-wide">{PAY_NUMBER}</span>
            </span>
            <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-md bg-[#FFF3E8] px-4 py-2.5 text-sm font-medium text-[#C2410C]">
              {copied ? <LuCheck aria-hidden="true" /> : <LuCopy aria-hidden="true" />} {copied ? words.copied : words.copy}
            </button>
          </div>
          <a
            href={`${WHATSAPP}?text=${encodeURIComponent(words.whatsappText(words.courseName))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-[#128C4B] px-6 py-3.5 text-lg font-semibold text-white transition-colors hover:bg-[#0e7540]"
          >
            <FaWhatsapp aria-hidden="true" className="text-2xl" /> {words.sendProof}
          </a>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col justify-center gap-2.5 p-4 sm:gap-3 sm:p-5 lg:p-8">
          <h3 className="outfit mb-0.5 text-center text-lg leading-snug text-gray-900 sm:text-2xl lg:mb-2 lg:text-left lg:text-[2.15rem] lg:[&.outfit.outfit]:!font-bold">{words.formTitle}</h3>
          {FIELDS.map(({ name, Icon, ...input }) => (
            <label key={name} className="block">
              <span className="text-[0.8rem] font-medium text-gray-600 sm:text-sm">{words.fields[name]}</span>
              <span className="relative mt-1 block">
                <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#0b7f79]" />
                <input
                  {...input}
                  id={`order-${name}`}
                  name={name}
                  required
                  value={form[name]}
                  onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                  className="block w-full rounded-md border border-gray-300 bg-white py-2.5 pl-10 pr-3.5 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                />
              </span>
            </label>
          ))}
          {/* The same animated offer as the hero, right above the button */}
          <div className="flex items-center justify-between gap-2 rounded-md border border-[#EA580C]/25 bg-gradient-to-r from-[#FFF3E8] to-white px-3 py-2">
            <span className="text-sm font-medium text-gray-700">{words.total}</span>
            <OfferPrice course={course} words={offer} bn={bn} />
          </div>
          {error && <p role="alert" className="text-sm font-medium text-[#B91C1C]">{error}</p>}
          <button type="submit" disabled={status === "sending"} className="flex w-full items-center justify-center gap-2 rounded-md bg-[#EA580C] px-4 py-3 text-base font-semibold text-white shadow-lg transition-colors hover:bg-[#C2410C] disabled:opacity-70 sm:px-6 sm:py-3.5 sm:text-lg">
            {status === "sending" ? <LuLoader aria-hidden="true" className="animate-spin" /> : null}
            {words.submit} <LuArrowRight aria-hidden="true" />
          </button>
          <p className="flex items-center justify-center gap-1.5 text-center text-sm text-gray-600">
            <LuLock aria-hidden="true" className="shrink-0 text-[#0b7f79]" /> {words.formNote}
          </p>
        </form>
      )}
    </div>
  );
};

export default LandingCheckout;
