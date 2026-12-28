"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { FaWhatsapp } from "react-icons/fa";
import { LuArrowRight, LuBriefcase, LuCheck, LuHash, LuLoader, LuMail, LuMapPin, LuMessageSquare, LuPhone, LuSmartphone, LuUser, LuWallet } from "react-icons/lu";
import API_BASE_URL from "@/config/api";
import { priceLabel, toNumber } from "@/lib/coursePrice";
import { fetchCoursesData } from "@/redux/CourseSlice";

const WHATSAPP = "https://wa.me/8801711946614";
const SUPPORT = "01711946614";
const bnDigits = (value) => String(value).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const taka = (n) => `${bnDigits(Number(n || 0).toLocaleString("en-IN"))} টাকা`;
// Bangla digits, spaces, dashes and the country code are all fine
const cleanPhone = (value) =>
  value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/[^0-9]/g, "").replace(/^88(?=01)/, "");
const cleanNumber = (value) => value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/[^0-9]/g, "");

const PAID_VIA = [
  ["bkash", "বিকাশ"],
  ["nagad", "নগদ"],
  ["rocket", "রকেট"],
  ["bank", "ব্যাংক"],
  ["cash", "হাতে নগদ"],
];

const FIELDS = [
  { name: "name", label: "আপনার পুরো নাম", Icon: LuUser, autoComplete: "name", required: true },
  { name: "phone", label: "ফোন নম্বর (হোয়াটসঅ্যাপ নম্বর)", Icon: LuPhone, type: "tel", autoComplete: "tel", placeholder: "01XXXXXXXXX", required: true },
  { name: "email", label: "ইমেইল", Icon: LuMail, type: "email", autoComplete: "email", placeholder: "name@example.com", required: true },
  { name: "location", label: "ঠিকানা (জেলা / এলাকা)", Icon: LuMapPin, autoComplete: "address-level2", required: true },
  { name: "profession", label: "পেশা (ছাত্র, চাকরিজীবী, ব্যবসায়ী…)", Icon: LuBriefcase },
];

const PAY_FIELDS = [
  { name: "paidAmount", label: "কত টাকা পাঠিয়েছেন", Icon: LuWallet, inputMode: "numeric", placeholder: "যেমন: 399", required: true },
  { name: "sentFrom", label: "যে নম্বর থেকে টাকা পাঠিয়েছেন", Icon: LuSmartphone, type: "tel", placeholder: "01XXXXXXXXX", cash: false },
  { name: "transactionId", label: "ট্রানজেকশন আইডি (TrxID)", Icon: LuHash, autoComplete: "off", cash: false },
];

const INPUT =
  "block w-full rounded-md border border-gray-300 bg-white py-2.5 pl-10 pr-3.5 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20";

const Field = ({ name, label, Icon, required, value, onChange, ...input }) => (
  <label className="block">
    <span className="text-sm font-medium text-gray-700">
      {label} {required ? <span className="text-[#EA580C]">*</span> : <span className="text-xs font-normal text-gray-400">(ঐচ্ছিক)</span>}
    </span>
    <span className="relative mt-1 block">
      <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#0b7f79]" />
      <input {...input} id={`admission-${name}`} name={name} required={required} value={value} onChange={onChange} className={INPUT} />
    </span>
  </label>
);

// Admission for people who already paid the office by hand. Reached only by the link the office shares:
// nothing on the site points here. Sending it opens the student account and an order that waits under
// Orders as "To verify" until the office finds the money and confirms it.
export default function AdmissionForm() {
  const dispatch = useDispatch();
  const course = useSelector((state) => state.courses?.courses)?.find(({ slug }) => slug?.startsWith("quick-earning"));
  const [form, setForm] = useState({ name: "", phone: "", email: "", location: "", profession: "", paidVia: "bkash", paidAmount: "", sentFrom: "", transactionId: "", note: "" });
  const [fee, setFee] = useState(null); // what the course costs now, with the coupon put on by itself
  const [status, setStatus] = useState("idle"); // idle, sending, done
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    dispatch(fetchCoursesData());
  }, [dispatch]);

  const courseId = course ? String(course.id ?? course._id) : "";
  useEffect(() => {
    if (!courseId) return;
    fetch(`${API_BASE_URL}/coupons/check`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courseId }) })
      .then((r) => r.json())
      .then(({ data }) => setFee(data?.amount ? data.amount : toNumber(priceLabel(course))))
      .catch(() => setFee(toNumber(priceLabel(course))));
  }, [courseId, course]);

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const cash = form.paidVia === "cash";

  const submit = async (e) => {
    e.preventDefault();
    const phone = cleanPhone(form.phone);
    if (!/^01[3-9]\d{8}$/.test(phone)) return setError("১১ সংখ্যার সঠিক ফোন নম্বর লিখুন।");
    const paidAmount = Number(cleanNumber(form.paidAmount));
    if (!paidAmount) return setError("কত টাকা পাঠিয়েছেন, সেটা লিখুন।");
    if (!cash && !form.transactionId.trim()) return setError("ট্রানজেকশন আইডিটা লিখুন। মেসেজে TrxID লেখা থাকে।");
    setError("");
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE_URL}/orders/admission`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone,
          email: form.email.trim(),
          location: form.location.trim(),
          courseId,
          profession: form.profession.trim(),
          paidVia: form.paidVia,
          paidAmount,
          sentFrom: cash ? "" : cleanPhone(form.sentFrom),
          transactionId: cash ? "" : form.transactionId.trim().toUpperCase(),
          note: form.note.trim(),
        }),
      });
      const data = await res.json();
      if (!data.success) throw data;
      if (data.data.session?.token) {
        localStorage.setItem("token", data.data.session.token);
        localStorage.setItem("user", JSON.stringify(data.data.session.user));
      }
      setResult(data.data);
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatus("idle");
      setError(
        err?.code === "enrolled"
          ? "এই ফোন নম্বর বা ইমেইলে আপনি আগে থেকেই কোর্সে ভর্তি আছেন। সমস্যা হলে হোয়াটসঅ্যাপে জানান।"
          : "ফর্মটা পাঠানো যায়নি। আবার চেষ্টা করুন, অথবা হোয়াটসঅ্যাপে জানান।"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF3E8] via-[#fffaf5] to-[#eef9f8] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl overflow-hidden rounded-md border border-gray-200 bg-white shadow-2xl">
        <div className="border-b border-gray-200 bg-gradient-to-br from-[#eef9f8] to-[#FFF3E8] px-5 py-6 text-center sm:px-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-medium text-[#0b7f79] shadow-sm">
            <LuCheck aria-hidden="true" /> ভর্তি কনফার্মেশন ফর্ম
          </p>
          <h1 className="outfit mt-3 text-2xl font-bold leading-snug text-gray-900 sm:text-3xl">এআই কার্টুন ভিডিও অ্যানিমেশন দিয়ে আয়</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
            যাঁরা ইতিমধ্যে বিকাশ, নগদ বা হাতে টাকা দিয়েছেন, তাঁদের জন্য। ফর্মটা পূরণ করলে আপনার অ্যাকাউন্ট খুলে যাবে, আর টাকা মিলিয়ে আমরা আপনার ভর্তি কনফার্ম করব।
          </p>
          {fee ? <p className="mt-3 text-sm font-semibold text-[#C2410C]">কোর্স ফি: {taka(fee)}</p> : null}
        </div>

        {status === "done" ? (
          <div role="status" className="px-5 py-8 sm:px-8">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0b7f79] text-3xl text-white"><LuCheck aria-hidden="true" /></span>
            <h2 className="outfit mt-4 text-center text-2xl font-semibold text-gray-900">আপনার ভর্তির তথ্য আমরা পেয়েছি</h2>
            <p className="mt-2 text-center leading-relaxed text-gray-600">টাকা মিলিয়ে দেখে আমরা খুব তাড়াতাড়ি আপনার ভর্তি কনফার্ম করব। কনফার্ম হলে আপনার অ্যাকাউন্টে কোর্সটি চালু হয়ে যাবে।</p>
            {result && (
              <p className="mt-5 rounded-md border border-[#41bfb8]/30 bg-[#E6F7F5] px-4 py-3 text-sm leading-relaxed text-gray-800">
                {result.account === "created"
                  ? `আপনার স্টুডেন্ট অ্যাকাউন্ট তৈরি হয়ে গেছে। আইডি আর পাসওয়ার্ড দুটোই আপনার ফোন নম্বর: ${bnDigits(result.loginId)}। লগইন করে প্রোফাইল থেকে পাসওয়ার্ড বদলে নিন।`
                  : "এই ফোন নম্বর বা ইমেইলে আপনার আগে থেকেই অ্যাকাউন্ট আছে। সেটা দিয়েই লগইন করবেন।"}
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={`${WHATSAPP}?text=${encodeURIComponent("আসসালামু আলাইকুম, আমি ভর্তির ফর্ম পূরণ করেছি। আমার ভর্তি কনফার্ম করে দিন।")}`} target="_blank" rel="noopener noreferrer" className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#128C4B] px-5 py-3 font-semibold text-white hover:bg-[#0e7540]">
                <FaWhatsapp aria-hidden="true" className="text-xl" /> হোয়াটসঅ্যাপে জানান
              </a>
              {result?.session?.token && (
                <Link href="/dashboard/user" className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-[#0b7f79]/30 px-5 py-3 font-semibold text-[#0b7f79] hover:bg-[#0b7f79]/5">
                  ড্যাশবোর্ডে যান <LuArrowRight aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-6 px-5 py-6 sm:px-8">
            <fieldset className="space-y-3">
              <legend className="mb-1 text-lg font-semibold text-gray-900">১. আপনার তথ্য</legend>
              {FIELDS.map(({ name, ...f }) => (
                <Field key={name} name={name} {...f} value={form[name]} onChange={set(name)} />
              ))}
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="mb-1 text-lg font-semibold text-gray-900">২. টাকা দেওয়ার তথ্য</legend>
              <div>
                <span className="text-sm font-medium text-gray-700">কীভাবে টাকা দিয়েছেন <span className="text-[#EA580C]">*</span></span>
                <div className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {PAID_VIA.map(([value, label]) => (
                    <label key={value} className={`cursor-pointer rounded-md border px-2 py-2.5 text-center text-sm font-medium transition ${form.paidVia === value ? "border-[#EA580C] bg-[#FFF3E8] text-[#C2410C]" : "border-gray-300 text-gray-700 hover:border-gray-400"}`}>
                      <input type="radio" name="paidVia" value={value} checked={form.paidVia === value} onChange={set("paidVia")} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
              {PAY_FIELDS.filter((f) => !(cash && f.cash === false)).map(({ name, cash: _onlyOnline, ...f }) => (
                <Field key={name} name={name} {...f} required={f.required || (!cash && name === "transactionId")} value={form[name]} onChange={set(name)} />
              ))}
              <label className="block">
                <span className="text-sm font-medium text-gray-700">আর কিছু বলতে চাইলে <span className="text-xs font-normal text-gray-400">(ঐচ্ছিক)</span></span>
                <span className="relative mt-1 block">
                  <LuMessageSquare aria-hidden="true" className="pointer-events-none absolute left-3 top-3 text-lg text-[#0b7f79]" />
                  <textarea name="note" rows={3} maxLength={500} value={form.note} onChange={set("note")} className={`${INPUT} resize-y`} />
                </span>
              </label>
            </fieldset>

            {error && <p role="alert" className="text-sm font-medium text-[#B91C1C]">{error}</p>}
            <button type="submit" disabled={status !== "idle" || !courseId} className="flex w-full items-center justify-center gap-2 rounded-md bg-[#EA580C] px-6 py-3.5 text-lg font-semibold text-white shadow-lg transition-colors hover:bg-[#C2410C] disabled:opacity-70">
              {status === "sending" ? <LuLoader aria-hidden="true" className="animate-spin" /> : null}
              ভর্তি কনফার্ম করুন <LuArrowRight aria-hidden="true" />
            </button>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-sm font-medium text-[#128C4B]">
              <FaWhatsapp aria-hidden="true" className="text-lg" /> কোনো সমস্যা হলে হোয়াটসঅ্যাপ করুন: {bnDigits(SUPPORT)}
            </a>
          </form>
        )}
      </div>
    </div>
  );
}
