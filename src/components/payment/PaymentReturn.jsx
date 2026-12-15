"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { LuArrowRight, LuCheck, LuCopy, LuLoader, LuRotateCcw, LuShieldCheck, LuX } from "react-icons/lu";
import API_BASE_URL from "@/config/api";
import { useLanguage } from "@/context/LanguageContext";

const WHATSAPP = "https://wa.me/8801711946614";

const WORDS = {
  bn: {
    checking: "আপনার পেমেন্ট মিলিয়ে দেখা হচ্ছে…",
    confirmed: { title: "আপনার অর্ডার কনফার্ম করা হয়েছে!", text: "পেমেন্ট আমরা পেয়েছি। কোর্সটা আপনার অ্যাকাউন্টে চালু হয়ে গেছে।" },
    failed: {
      title: "পেমেন্ট সম্পন্ন হয়নি",
      text: "আপনার তথ্য সেভ আছে, আবার চেষ্টা করতে পারেন। টাকা কেটে গিয়ে থাকলে হোয়াটসঅ্যাপ-এ জানান, আমরা দেখে দেব।",
    },
    cancelled: { title: "পেমেন্ট বাতিল করেছেন", text: "কোনো টাকা কাটা হয়নি। চাইলে এখনই আবার পেমেন্ট করতে পারেন।" },
    unknown: { title: "এই পেমেন্টটা খুঁজে পাইনি", text: "লিংকটা হয়তো পুরোনো। পেমেন্ট করে থাকলে হোয়াটসঅ্যাপ-এ জানান, আমরা দেখে দেব।" },
    receipt: { course: "কোর্স", paid: "পেমেন্ট", via: "পেমেন্টের মাধ্যম", date: "সময়", ref: "ট্রানজেকশন আইডি" },
    loggedInNew: (id) => `আপনি লগইন হয়ে গেছেন। পরে লগইনের জন্য আইডি আর পাসওয়ার্ড দুটোই আপনার ফোন নম্বর${id ? `: ${id}` : ""}। প্রোফাইল থেকে পাসওয়ার্ড বদলে নিতে পারবেন।`,
    loggedIn: "কোর্সটা আপনার অ্যাকাউন্টে যোগ হয়ে গেছে।",
    loginNew: (id) => `আপনার স্টুডেন্ট অ্যাকাউন্ট তৈরি হয়েছে। আইডি আর পাসওয়ার্ড দুটোই আপনার ফোন নম্বর${id ? `: ${id}` : ""}।`,
    loginExisting: "এই ফোন নম্বর বা ইমেইলে আপনার আগের অ্যাকাউন্ট আছে। সেটা দিয়ে লগইন করলেই কোর্স পাবেন।",
    dashboard: "ড্যাশবোর্ডে যান",
    loginToDashboard: "লগইন করে ড্যাশবোর্ডে যান",
    retry: "আবার পেমেন্ট করুন",
    help: "হোয়াটসঅ্যাপ-এ সাহায্য নিন",
    secure: "SSLCommerz-এর মাধ্যমে নিরাপদ পেমেন্ট",
    copy: "কপি",
    copied: "কপি হয়েছে",
    helpText: (ref) => `আসসালামু আলাইকুম, আমার কোর্স পেমেন্ট নিয়ে সাহায্য দরকার।${ref ? ` ট্রানজেকশন আইডি: ${ref}` : ""}`,
  },
  en: {
    checking: "Checking your payment…",
    confirmed: { title: "Your order is confirmed!", text: "We have your payment. The course is now open in your account." },
    failed: {
      title: "The payment did not go through",
      text: "Your details are saved, so you can try again. If money was taken, message us on WhatsApp and we will sort it out.",
    },
    cancelled: { title: "You cancelled the payment", text: "No money was taken. You can pay again right now if you like." },
    unknown: { title: "We could not find this payment", text: "The link may be old. If you paid, message us on WhatsApp and we will check." },
    receipt: { course: "Course", paid: "Paid", via: "Paid with", date: "Time", ref: "Transaction ID" },
    loggedInNew: (id) => `You are logged in. Next time, log in with your phone number${id ? ` (${id})` : ""} as both your ID and your password. You can change the password from your profile.`,
    loggedIn: "The course has been added to your account.",
    loginNew: (id) => `Your student account is ready. Your phone number${id ? ` (${id})` : ""} is both your ID and your password.`,
    loginExisting: "You already have an account with this phone number or email. Log in with it to see your course.",
    dashboard: "Go to dashboard",
    loginToDashboard: "Log in and go to dashboard",
    retry: "Pay again",
    help: "Get help on WhatsApp",
    secure: "Secure payment through SSLCommerz",
    copy: "Copy",
    copied: "Copied",
    helpText: (ref) => `Hello, I need help with my course payment.${ref ? ` Transaction ID: ${ref}` : ""}`,
  },
};

// Only a path on this website
const localPath = (path) => (path && /^\/[a-z0-9\-/]*$/i.test(path) ? path : "");

// SSLCommerz names the channel like "BKASH-BKash" or "VISA-Dutch Bangla"
const CARDS = { VISA: "Visa", MASTER: "Mastercard", AMEX: "Amex", UNIONPAY: "UnionPay" };
const channelOf = (cardType) => {
  if (!cardType || /^DEMO/i.test(cardType)) return "";
  const [code, ...rest] = String(cardType).split("-");
  const name = rest.join("-").trim();
  if (CARDS[code]) return `${CARDS[code]}${name ? ` (${name})` : ""}`;
  return (name || code).replace(/^bkash$/i, "bKash").replace(/^nagad$/i, "Nagad").replace(/^rocket$/i, "Rocket");
};

const PaymentReturn = () => {
  const { language } = useLanguage();
  const bn = language === "bn";
  const w = WORDS[bn ? "bn" : "en"];
  const params = useSearchParams();
  const status = ["success", "failed", "cancelled"].includes(params.get("status")) ? params.get("status") : "failed";
  const ref = params.get("ref") || "";
  const back = localPath(params.get("back"));

  // The page never trusts its own address: "confirmed" shows only when the server says this payment is paid
  const [receipt, setReceipt] = useState(null); // null while asking, false when not found
  const [login, setLogin] = useState(""); // "new" (logged in by this order), "already", or ""
  const [saved, setSaved] = useState(null); // what the order form kept before the payment page
  const [copied, setCopied] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // The one-time login code may be used only once, even when React runs this twice in development
    if (started.current) return;
    started.current = true;
    let kept = null;
    try {
      kept = JSON.parse(sessionStorage.getItem("order-payment"));
    } catch {
      kept = null;
    }
    const code = params.get("code");
    const hadToken = Boolean(localStorage.getItem("token"));

    (async () => {
      setSaved(kept);
      if (!ref) {
        setReceipt(false);
        return;
      }
      const r = await fetch(`${API_BASE_URL}/orders/receipt/${encodeURIComponent(ref)}`).then((res) => res.json()).catch(() => null);

      if (hadToken) {
        setLogin("already");
      } else if (code && r?.data?.status === "paid") {
        // A new account made by this order: the one-time code logs the buyer in
        const s = await fetch(`${API_BASE_URL}/orders/session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ref, code }),
        }).then((res) => res.json()).catch(() => null);
        if (s?.success && s.data?.token) {
          localStorage.setItem("token", s.data.token);
          localStorage.setItem("user", JSON.stringify(s.data.user));
          window.dispatchEvent(new Event("auth-change"));
          setLogin("new");
        }
      }
      setReceipt(r?.success ? r.data : false);
      // Paid: the order form starts empty next time
      if (r?.data?.status === "paid") {
        sessionStorage.removeItem("order-form");
        localStorage.removeItem("order-form-key");
      }

      // The code works once; take it out of the address so it is not left in the history
      if (code) {
        const clean = new URLSearchParams(window.location.search);
        clean.delete("code");
        window.history.replaceState(null, "", `${window.location.pathname}?${clean}`);
      }
    })();
    // Runs once, for the address the payment page sent the buyer to
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const digits = (value) => (bn ? String(value).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]) : String(value));
  const money = (n) => `৳${new Intl.NumberFormat(bn ? "bn-BD" : "en-US").format(n || 0)}`;
  const when = (d) => new Date(d).toLocaleString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });

  const checking = receipt === null;
  const confirmed = status === "success" && receipt && receipt.status === "paid";
  // A payment that came back "success" but is not paid on the server is shown as not found
  const state = confirmed ? "confirmed" : status === "success" ? "unknown" : status;
  const loginId = saved?.loginId ? digits(saved.loginId) : "";
  const loggedIn = login === "new" || login === "already";

  const copy = async () => {
    await navigator.clipboard?.writeText(ref);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const helpLink = (
    <a
      href={`${WHATSAPP}?text=${encodeURIComponent(w.helpText(ref))}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 rounded-md border border-[#128C4B]/30 px-6 py-3 font-semibold text-[#128C4B] transition-colors hover:bg-[#128C4B]/5"
    >
      <FaWhatsapp aria-hidden="true" className="text-xl" /> {w.help}
    </a>
  );

  if (checking) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gradient-to-br from-[#eef9f8] via-[#fffaf5] to-[#FFF3E8] px-4">
        <p role="status" className="flex items-center gap-3 text-gray-600">
          <LuLoader aria-hidden="true" className="animate-spin text-xl text-[#0b7f79]" /> {w.checking}
        </p>
      </main>
    );
  }

  if (confirmed) {
    const rows = [
      [w.receipt.course, receipt.courseTitle],
      [w.receipt.paid, money(receipt.amount)],
      [w.receipt.via, channelOf(receipt.cardType)],
      [w.receipt.date, receipt.paidAt ? when(receipt.paidAt) : ""],
    ].filter(([, v]) => v);

    let note = w.loggedIn;
    if (login === "new") note = w.loggedInNew(loginId);
    else if (!loggedIn) note = receipt.account === "created" ? w.loginNew(loginId) : w.loginExisting;

    return (
      <main className="relative overflow-hidden bg-gradient-to-br from-[#eef9f8] via-[#fffaf5] to-[#FFF3E8] px-4 py-12 sm:py-20">
        {/* Soft light behind the card */}
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-[#41bfb8]/20 blur-3xl" />

        <div role="status" className="pr-rise relative mx-auto max-w-xl overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-2xl">
          <div className="h-1.5 bg-gradient-to-r from-[#0b7f79] via-[#41bfb8] to-[#EA580C]" />
          <div className="px-6 pb-7 pt-9 text-center sm:px-10">
            <span className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <span aria-hidden="true" className="pr-ring absolute inset-0 rounded-full bg-[#0b7f79]/25" />
              <span className="pr-pop relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#0b7f79] to-[#41bfb8] text-4xl text-white shadow-lg shadow-[#0b7f79]/30">
                <LuCheck aria-hidden="true" strokeWidth={3} />
              </span>
            </span>
            <h1 className="outfit mt-6 text-2xl font-bold leading-snug text-gray-900 sm:text-3xl">{w.confirmed.title}</h1>
            <p className="mx-auto mt-2 max-w-md leading-relaxed text-gray-600">{w.confirmed.text}</p>
          </div>

          <dl className="mx-6 divide-y divide-gray-100 rounded-lg border border-gray-200 bg-gray-50/60 text-sm sm:mx-10">
            {rows.map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4 px-4 py-3">
                <dt className="shrink-0 text-gray-500">{label}</dt>
                <dd className="text-right font-semibold text-gray-900">{value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="shrink-0 text-gray-500">{w.receipt.ref}</dt>
              <dd className="flex min-w-0 items-center gap-1.5">
                <span className="truncate font-mono text-[13px] text-gray-800">{ref}</span>
                <button
                  type="button"
                  onClick={copy}
                  aria-label={copied ? w.copied : w.copy}
                  title={copied ? w.copied : w.copy}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-gray-400 transition hover:bg-white hover:text-gray-700"
                >
                  {copied ? <LuCheck aria-hidden="true" className="text-[#0b7f79]" /> : <LuCopy aria-hidden="true" />}
                </button>
              </dd>
            </div>
          </dl>

          <p className="mx-6 mt-4 rounded-lg bg-[#E6F7F5] px-4 py-3 text-sm leading-relaxed text-gray-800 sm:mx-10">{note}</p>

          <div className="grid gap-3 px-6 pb-7 pt-6 sm:px-10">
            <Link
              href={loggedIn ? "/dashboard/user" : "/login?redirect=/dashboard/user"}
              className="group inline-flex items-center justify-center gap-2 rounded-md bg-[#EA580C] px-6 py-3.5 text-lg font-semibold text-white shadow-lg shadow-[#EA580C]/25 transition-colors hover:bg-[#C2410C]"
            >
              {loggedIn ? w.dashboard : w.loginToDashboard}
              <LuArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            {helpLink}
          </div>

          <p className="flex items-center justify-center gap-1.5 border-t border-gray-100 py-3 text-xs text-gray-500">
            <LuShieldCheck aria-hidden="true" className="text-[#0b7f79]" /> {w.secure}
          </p>
        </div>

        <style>{`
          .pr-rise { animation: prRise 500ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
          .pr-pop { animation: prPop 450ms 150ms cubic-bezier(0.2, 0.9, 0.3, 1.4) both; }
          .pr-ring { animation: prRing 1.6s 250ms ease-out both; }
          @keyframes prRise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
          @keyframes prPop { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: scale(1); } }
          @keyframes prRing { 0% { opacity: 0; transform: scale(0.7); } 35% { opacity: 1; } 100% { opacity: 0; transform: scale(1.9); } }
          @media (prefers-reduced-motion: reduce) { .pr-rise, .pr-pop, .pr-ring { animation: none; } .pr-ring { opacity: 0; } }
        `}</style>
      </main>
    );
  }

  // Not paid: cancelled, failed, or a link that does not match a payment
  return (
    <main className="bg-gradient-to-br from-[#FFF3E8] via-[#fffaf5] to-[#eef9f8] px-4 py-14 sm:py-20">
      <div role="status" className="mx-auto max-w-lg rounded-xl border border-gray-200 bg-white p-6 text-center shadow-2xl sm:p-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EA580C] text-3xl text-white shadow-lg">
          <LuX aria-hidden="true" />
        </span>
        <h1 className="outfit mt-5 text-2xl font-semibold leading-snug text-gray-900 sm:text-3xl">{w[state].title}</h1>
        <p className="mt-2 leading-relaxed text-gray-600">{w[state].text}</p>
        {ref && (
          <p className="mt-4 text-xs text-gray-500">
            {w.receipt.ref}: <span className="break-all font-mono">{ref}</span>
          </p>
        )}
        <div className="mt-6 grid gap-3">
          {state !== "unknown" && (
            <Link href={`${back || "/courses"}#checkout`} className="inline-flex items-center justify-center gap-2 rounded-md bg-[#EA580C] px-6 py-3.5 text-lg font-semibold text-white shadow-lg transition-colors hover:bg-[#C2410C]">
              <LuRotateCcw aria-hidden="true" /> {w.retry}
            </Link>
          )}
          {helpLink}
        </div>
      </div>
    </main>
  );
};

export default PaymentReturn;
