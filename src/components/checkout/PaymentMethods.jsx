"use client";

import { useState } from "react";
import { LuCheck, LuCopy, LuHash, LuPhone, LuSend, LuZap } from "react-icons/lu";
import { BUSINESS } from "@/config/business";

// Send Money goes to the same number in all three. The server stores the wallet by its name.
export const WALLETS = [
  { id: "bkash", name: "bKash", logo: "/payments/bkash.webp" },
  { id: "nagad", name: "Nagad", logo: "/payments/nagad.webp" },
  { id: "rocket", name: "Rocket", logo: "/payments/rocket.webp" },
];

const field =
  "block w-full rounded-md border bg-white py-2.5 pl-9 pr-3 text-base sm:text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0b7f79] focus:ring-2 focus:ring-[#41bfb8]/25";

const Logo = ({ src, className = "h-10 w-14" }) => (
  <span className={`flex shrink-0 items-center justify-center rounded-md border border-gray-200 bg-white p-1.5 ${className}`}>
    <img src={src} alt="" className="max-h-full max-w-full object-contain" />
  </span>
);

const Step = ({ number, title, children }) => (
  <li className="relative pl-9">
    <span className="absolute left-0 top-0 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#0b7f79] text-xs font-semibold text-white">{number}</span>
    <h4 className="text-[15px] font-semibold leading-6 text-gray-900">{title}</h4>
    <div className="mt-2.5">{children}</div>
  </li>
);

// The two ways to pay: bKash's own payment page, or Send Money followed by the transaction details
const PaymentMethods = ({ method, onMethod, form, onForm, errors, amount, digits, bn }) => {
  const [copied, setCopied] = useState(false);
  const wallet = WALLETS.find((w) => w.id === form.paymentType) || WALLETS[0];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BUSINESS.payNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the number is on screen to type */
    }
  };

  const methods = [
    { id: "bkash", title: bn ? "বিকাশ পেমেন্ট" : "bKash payment", text: bn ? "সাথে সাথে কোর্স চালু" : "Course opens right away", logos: ["/payments/bkash.webp"], badge: bn ? "সবচেয়ে সহজ" : "Easiest" },
    { id: "manual", title: bn ? "সেন্ড মানি" : "Send Money", text: bn ? "টাকা পাঠিয়ে তথ্য দিন" : "Send, then enter the details", logos: WALLETS.map((w) => w.logo) },
  ];

  const inputs = [
    { name: "senderNumber", Icon: LuPhone, type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "01XXXXXXXXX", label: bn ? "যে নম্বর থেকে পাঠিয়েছেন" : "Number you sent from" },
    { name: "transactionId", Icon: LuHash, type: "text", autoComplete: "off", placeholder: "TXN8K4F2J9D", label: bn ? "ট্রানজেকশন আইডি (TrxID)" : "Transaction ID (TrxID)" },
  ];

  return (
    <>
      <div role="radiogroup" aria-label={bn ? "পেমেন্টের মাধ্যম" : "Payment method"} className="grid gap-3 sm:grid-cols-2">
        {methods.map((m) => {
          const on = method === m.id;
          return (
            <label
              key={m.id}
              className={`relative flex cursor-pointer flex-col gap-2.5 rounded-md border p-3.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#41bfb8] has-[:focus-visible]:ring-offset-2 ${
                on ? "border-[#0b7f79] bg-[#f1faf9] ring-1 ring-[#0b7f79]" : "border-gray-200 bg-white hover:border-[#41bfb8]"
              }`}
            >
              <input type="radio" name="payment-method" value={m.id} checked={on} onChange={() => onMethod(m.id)} className="sr-only" />
              <span className="flex items-center gap-2">
                {m.logos.map((src) => <Logo key={src} src={src} />)}
                <span className={`ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-xs text-white ${on ? "border-[#0b7f79] bg-[#0b7f79]" : "border-gray-300"}`}>
                  {on && <LuCheck aria-hidden="true" />}
                </span>
              </span>
              <span>
                <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-gray-900">
                  {m.title}
                  {m.badge && <span className="rounded-full bg-[#FFF3E8] px-2 py-0.5 text-xs font-medium text-[#C2410C]">{m.badge}</span>}
                </span>
                <span className="block text-[13px] text-gray-600">{m.text}</span>
              </span>
            </label>
          );
        })}
      </div>

      {method === "bkash" ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-md bg-[#f1faf9] px-3.5 py-3 text-[13px] leading-relaxed text-gray-700">
          <LuZap aria-hidden="true" className="mt-0.5 shrink-0 text-base text-[#0b7f79]" />
          <p>
            {bn
              ? "পেমেন্ট বাটনে চাপ দিলে বিকাশের নিজের পেজ খুলবে। সেখানে নম্বর, OTP আর পিন দিলেই পেমেন্ট শেষ।"
              : "The pay button opens bKash's own page. Enter your number, OTP and PIN there to finish."}
          </p>
        </div>
      ) : (
        <ol className="relative mt-5 space-y-5 before:absolute before:bottom-4 before:left-3 before:top-3 before:w-px before:bg-gray-200">
          <Step number={digits(1)} title={bn ? `${amount} সেন্ড মানি করুন` : `Send ${amount}`}>
            <div className="mb-3 flex flex-wrap gap-2">
              {WALLETS.map((w) => {
                const on = wallet.id === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onForm({ paymentType: w.id })}
                    className={`flex items-center gap-2 rounded-md border px-2.5 py-1 text-[13px] font-medium transition ${on ? "border-[#0b7f79] bg-[#f1faf9] text-[#0b7f79]" : "border-gray-300 bg-white text-gray-600 hover:border-[#41bfb8]"}`}
                  >
                    <img src={w.logo} alt="" className="h-7 w-9 object-contain mix-blend-multiply" /> <span className="sr-only sm:not-sr-only">{w.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-[#EA580C]/50 bg-[#FFFaf5] px-3.5 py-2.5">
              <span>
                <span className="block text-[13px] text-gray-600">{bn ? `${wallet.name} নম্বর` : `${wallet.name} number`}</span>
                <span className="text-lg font-semibold tracking-wide text-gray-900">{BUSINESS.payNumber}</span>
              </span>
              <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-md bg-[#FFF3E8] px-3 py-2 text-[13px] font-medium text-[#C2410C] transition-colors hover:bg-[#ffe7d1]">
                {copied ? <LuCheck aria-hidden="true" /> : <LuCopy aria-hidden="true" />}
                <span aria-live="polite">{copied ? (bn ? "কপি হয়েছে" : "Copied") : bn ? "নম্বর কপি" : "Copy number"}</span>
              </button>
            </div>
          </Step>

          <Step number={digits(2)} title={bn ? "পাঠানোর তথ্য দিন" : "Enter the details"}>
            <div className="grid gap-4 sm:grid-cols-2">
              {inputs.map(({ name, Icon, label, ...input }) => (
                <label key={name} className="block">
                  <span className="text-[13px] font-medium text-gray-700">{label}</span>
                  <span className="relative mt-1 block">
                    <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-[#0b7f79]" />
                    <input
                      {...input}
                      id={`checkout-${name}`}
                      value={form[name]}
                      onChange={(e) => onForm({ [name]: e.target.value })}
                      aria-invalid={Boolean(errors[name])}
                      aria-describedby={errors[name] ? `checkout-${name}-error` : undefined}
                      className={`${field} ${errors[name] ? "border-[#DC2626]" : "border-gray-300"}`}
                    />
                  </span>
                  {errors[name] && <span id={`checkout-${name}-error`} className="mt-1 block text-[13px] text-[#B91C1C]">{errors[name]}</span>}
                </label>
              ))}
            </div>
            <p className="mt-2.5 flex items-start gap-2 text-[13px] text-gray-600">
              <LuSend aria-hidden="true" className="mt-0.5 shrink-0 text-[#0b7f79]" />
              {bn ? "আমরা পেমেন্ট মিলিয়ে দেখে কোর্স চালু করে দেব।" : "We check the payment, then open your course."}
            </p>
          </Step>
        </ol>
      )}
    </>
  );
};

export default PaymentMethods;
