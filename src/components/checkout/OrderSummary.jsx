"use client";

import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { LuArrowRight, LuCheck, LuLoader, LuLock, LuRotateCcw } from "react-icons/lu";
import { BUSINESS, LEGAL_PAGES } from "@/config/business";

// The price, the agreement and the pay button
const OrderSummary = ({ course, price, fullPrice, money, digits, method, agreed, onAgree, agreeError, error, processing, onPay, bn }) => {
  const saved = fullPrice - price;
  const policies = LEGAL_PAGES.map((page, i) => (
    <span key={page.href}>
      {i === 1 ? ", " : i === 2 ? (bn ? " ও " : " and ") : ""}
      <Link href={page.href} target="_blank" className="text-[#0b7f79] underline decoration-[#0b7f79]/30 underline-offset-2 hover:decoration-[#0b7f79]">
        {bn ? page.bn : page.en}
      </Link>
    </span>
  ));

  return (
    <aside className="overflow-hidden rounded-md border border-gray-200 bg-white shadow-xl shadow-teal-900/5 lg:sticky lg:top-24">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0b3b3a] to-[#0b7f79] px-5 py-4 text-white">
        <span aria-hidden="true" className="absolute -right-10 -top-14 h-36 w-36 rounded-full border-[18px] border-white/5" />
        <h2 className="text-[13px] font-normal text-white/85">{bn ? "মোট দিতে হবে" : "Total to pay"}</h2>
        <p className="mt-1 flex flex-wrap items-end gap-x-3 gap-y-1">
          <span className="text-3xl font-semibold leading-none">{money(price)}</span>
          {saved > 0 && <s className="text-base leading-tight text-white/75">{money(fullPrice)}</s>}
        </p>
        {saved > 0 && (
          <p className="mt-2.5 inline-block rounded-full bg-[#EA580C] px-2.5 py-0.5 text-[13px] font-medium">
            {bn ? `${digits(Math.floor((saved / fullPrice) * 100))}% ছাড়, ${money(saved)} বাঁচল` : `${Math.floor((saved / fullPrice) * 100)}% off, you save ${money(saved)}`}
          </p>
        )}
      </div>

      <div className="p-5">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-600">{bn ? "কোর্স ফি" : "Course fee"}</dt>
            <dd className="font-medium text-gray-900">{money(Math.max(fullPrice, price))}</dd>
          </div>
          {saved > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-gray-600">{bn ? "ছাড়" : "Discount"}</dt>
              <dd className="font-medium text-[#15803D]">− {money(saved)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4 border-t border-dashed border-gray-300 pt-2.5 text-base font-semibold text-gray-900">
            <dt>{bn ? "সর্বমোট" : "Total"}</dt>
            <dd>{money(price)}</dd>
          </div>
        </dl>

        <label className={`mt-4 flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2.5 text-[13px] leading-relaxed text-gray-700 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#41bfb8] ${agreeError ? "border-[#DC2626] bg-red-50" : "border-gray-200 bg-gray-50"}`}>
          <input type="checkbox" checked={agreed} onChange={(e) => onAgree(e.target.checked)} className="sr-only" />
          <span aria-hidden="true" className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border-2 text-xs text-white ${agreed ? "border-[#0b7f79] bg-[#0b7f79]" : "border-gray-400 bg-white"}`}>
            {agreed && <LuCheck />}
          </span>
          <span>{bn ? <>আমি {policies} মেনে নিচ্ছি</> : <>I agree to the {policies}</>}</span>
        </label>

        {(agreeError || error) && (
          <p role="alert" className="mt-2 text-[13px] text-[#B91C1C]">{agreeError || error}</p>
        )}

        <button
          type="button"
          onClick={onPay}
          disabled={processing}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-[#EA580C] px-4 py-3 text-base font-semibold text-white shadow-md shadow-[#EA580C]/20 transition-colors hover:bg-[#C2410C] disabled:opacity-70"
        >
          {processing ? (
            <><LuLoader aria-hidden="true" className="animate-spin" /> {bn ? "একটু অপেক্ষা করুন…" : "Please wait…"}</>
          ) : (
            <>
              {method === "bkash" ? (bn ? "বিকাশে পেমেন্ট করুন" : "Pay with bKash") : bn ? "পেমেন্টের তথ্য জমা দিন" : "Submit payment details"}
              <LuArrowRight aria-hidden="true" />
            </>
          )}
        </button>

        <ul className="mt-3.5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-gray-600">
          <li className="flex items-center gap-1.5"><LuLock aria-hidden="true" className="text-[#0b7f79]" /> {bn ? "নিরাপদ পেমেন্ট" : "Secure payment"}</li>
          <li>
            <Link href="/refund-policy" target="_blank" className="flex items-center gap-1.5 hover:text-[#0b7f79]">
              <LuRotateCcw aria-hidden="true" className="text-[#0b7f79]" /> {bn ? "৭ দিনের রিফান্ড পলিসি" : "7-day refund policy"}
            </Link>
          </li>
        </ul>

        <a
          href={`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(bn ? `আমি "${course.title}" কোর্সের পেমেন্ট করতে চাই।` : `I want to pay for the "${course.title}" course.`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 rounded-md border border-[#128C4B]/30 px-3 py-2 text-[13px] font-medium text-[#128C4B] transition-colors hover:bg-[#128C4B]/5"
        >
          <FaWhatsapp aria-hidden="true" className="text-lg" /> {bn ? "সাহায্য দরকার? হোয়াটসঅ্যাপ করুন" : "Need help paying? WhatsApp us"}
        </a>
      </div>
    </aside>
  );
};

export default OrderSummary;
