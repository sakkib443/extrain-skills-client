"use client";

import { priceLabel, toNumber } from "@/lib/coursePrice";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import {
  FiShoppingCart, FiCheck, FiArrowLeft, FiClock, FiVideo,
  FiBookOpen, FiAward, FiShield, FiLoader, FiCopy, FiUpload
} from "react-icons/fi";
import { FaWhatsapp, FaStar } from "react-icons/fa";
import { LuBookOpen, LuUsers, LuClock } from "react-icons/lu";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") + "/api";

export default function CheckoutPage() {
  const params = useParams();
  const courseId = params.courseid;
  const router = useRouter();
  const { t, language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("bkash");
  const [processing, setProcessing] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [copied, setCopied] = useState(false);

  // Manual payment form
  const [manualForm, setManualForm] = useState({
    senderNumber: "",
    transactionId: "",
    paymentType: "bkash",
    screenshot: null,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await fetch(`${API}/courses`);
        const data = await res.json();
        if (data.success) {
          const found = data.data.find((c) => c.id == courseId);
          setCourse(found);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [courseId]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCheckout = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push(`/login?redirect=${encodeURIComponent(`/checkout/${courseId}`)}`);
      return;
    }

    setProcessing(true);
    const feeNum = toNumber(priceLabel(course));

    try {
      if (paymentMethod === "bkash") {
        const res = await fetch(`${API}/payment/bkash/initiate`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ courseId: course._id, amount: feeNum }),
        });
        const data = await res.json();
        if (data.success && data.data) {
          if (data.data.isDemo) {
            const execRes = await fetch(`${API}/payment/bkash/demo-complete`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ paymentID: data.data.paymentID, courseId: course._id, amount: feeNum }),
            });
            const execData = await execRes.json();
            if (execData.success) {
              router.push(`/checkout/success?course=${encodeURIComponent(course.title)}`);
            } else {
              alert(execData.message || "Payment failed");
            }
          } else if (data.data.bkashURL) {
            window.location.href = data.data.bkashURL;
          }
        } else {
          alert(data.message || "Payment initiation failed");
        }
      } else if (paymentMethod === "manual") {
        // Manual payment submission
        if (!manualForm.senderNumber || !manualForm.transactionId) {
          alert(language === "bn" ? "সব তথ্য দিন" : "Please fill all fields");
          setProcessing(false);
          return;
        }

        const res = await fetch(`${API}/payment/manual/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            courseId: course._id,
            amount: feeNum,
            courseName: course.title,
            senderNumber: manualForm.senderNumber,
            transactionId: manualForm.transactionId,
            paymentType: manualForm.paymentType,
          }),
        });
        const data = await res.json();
        if (data.success) {
          router.push(`/checkout/success?course=${encodeURIComponent(course.title)}`);
        } else {
          alert(data.message || "Submission failed. Please contact support.");
        }
      }
    } catch (err) {
      alert("Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-teal-100 border-t-teal-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Not Found</h2>
          <Link href="/courses" className="text-[#41bfb8] hover:underline">Browse Courses</Link>
        </div>
      </div>
    );
  }

  const feeNum = toNumber(priceLabel(course));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafb] via-white to-[#f0fffe]">
      {/* Sticky Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30">
        <div className="container mx-auto px-4 lg:px-8 py-3">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition group"
            >
              <FiArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className={`font-medium text-sm ${bengaliClass}`}>
                {language === "bn" ? "ফিরে যান" : "Back to Course"}
              </span>
            </button>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-green-600">
                <FiShield size={15} />
                <span className="text-xs font-semibold">SSL Secured</span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-gray-500">
                <FiCheck size={15} />
                <span className="text-xs font-semibold">Money Back Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 lg:px-8 py-6 lg:py-10">
        <div className="max-w-7xl mx-auto">

          {/* Page Title */}
          <div className="mb-6">
            <h1 className={`text-2xl lg:text-3xl font-bold outfit text-gray-900 ${bengaliClass}`}>
              {language === "bn" ? "চেকআউট" : "Checkout"}
            </h1>
            <p className={`text-gray-400 mt-1 text-sm ${bengaliClass}`}>
              {language === "bn" ? "কোর্সে এনরোল করতে পেমেন্ট সম্পন্ন করুন" : "Complete your payment to get instant access"}
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">

            {/* ═══════ LEFT COLUMN ═══════ */}
            <div className="lg:col-span-8 space-y-5">

              {/* Course Summary Card */}
              <div className="bg-white rounded-md border border-gray-200 p-5">
                <div className="flex gap-4">
                  <div className="w-28 h-20 rounded-md overflow-hidden flex-shrink-0 border border-gray-100">
                    <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold text-white bg-[#EA580C] px-2 py-0.5 rounded">
                        {course.type}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <FaStar className="text-amber-400" size={10} /> {course.rating}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 outfit line-clamp-2 leading-snug">{course.title}</h3>
                    <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><LuClock size={12} /> {course.durationMonth || 3} months</span>
                      <span className="flex items-center gap-1"><FiVideo size={12} /> {course.lectures || 40}+ lectures</span>
                      <span className="flex items-center gap-1"><LuUsers size={12} /> {course.totalStudentsEnroll || 50}+ enrolled</span>
                    </div>
                  </div>
                  <div className="hidden sm:block text-right flex-shrink-0">
                    <p className="text-xl font-extrabold text-[#41bfb8] outfit">{priceLabel(course)}</p>
                  </div>
                </div>
              </div>

              {/* What You Get */}
              <div className="bg-white rounded-md border border-gray-200 p-5">
                <h3 className={`text-sm font-bold text-gray-800 mb-3 uppercase tracking-wide ${bengaliClass}`}>
                  {language === "bn" ? "কোর্সে যা পাবেন" : "What You'll Get"}
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {[
                    { icon: FiVideo, text: `${course.lectures || 40}+ Live Classes` },
                    { icon: LuClock, text: `${course.durationMonth || 3} Month Access` },
                    { icon: FiBookOpen, text: `${course.totalExam || 10}+ Exams` },
                    { icon: FiAward, text: "Certificate" },
                    { icon: LuUsers, text: "Community Access" },
                    { icon: FiShoppingCart, text: `${course.totalProject || 5}+ Projects` },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2.5 p-2.5 rounded-md bg-gray-50 border border-gray-100">
                      <item.icon className="text-[#41bfb8] flex-shrink-0" size={15} />
                      <span className="text-xs font-medium text-gray-600">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ═══ Payment Method Selection ═══ */}
              <div className="bg-white rounded-md border border-gray-200 p-5">
                <h3 className={`text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide ${bengaliClass}`}>
                  {language === "bn" ? "পেমেন্ট মেথড নির্বাচন করুন" : "Select Payment Method"}
                </h3>

                {/* Method Tabs */}
                <div className="flex gap-3 mb-5">
                  {[
                    { id: "bkash", name: "bKash", desc: "Instant Payment", emoji: "🫰", color: "#E2136E" },
                    { id: "manual", name: "Manual", desc: "Send & Submit Info", emoji: "🏦", color: "#41bfb8" },
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`flex-1 flex items-center gap-3 p-4 rounded-md border-2 transition-all duration-200 ${
                        paymentMethod === method.id
                          ? "border-[#41bfb8] bg-[#f0fffe] shadow-sm"
                          : "border-gray-150 bg-white hover:border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-2xl">{method.emoji}</span>
                      <div className="text-left">
                        <p className="font-bold text-gray-800 text-sm">{method.name}</p>
                        <p className="text-[11px] text-gray-400">{method.desc}</p>
                      </div>
                      <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                        paymentMethod === method.id ? "border-[#41bfb8] bg-[#41bfb8]" : "border-gray-200"
                      }`}>
                        {paymentMethod === method.id && <FiCheck className="text-white" size={11} />}
                      </div>
                    </button>
                  ))}
                </div>

                {/* bKash Payment Content */}
                {paymentMethod === "bkash" && (
                  <div className="rounded-md border border-pink-100 bg-gradient-to-br from-pink-50/50 to-white p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">🫰</span>
                      <h4 className="font-bold text-gray-800 text-sm">bKash Payment</h4>
                    </div>
                    <p className={`text-xs text-gray-500 mb-4 ${bengaliClass}`}>
                      {language === "bn"
                        ? "bKash এর মাধ্যমে নিরাপদে পেমেন্ট করুন। বাটনে ক্লিক করলে bKash পেমেন্ট পেজে নিয়ে যাবে।"
                        : "You will be redirected to bKash secure payment page. Complete the payment there and you'll get instant course access."}
                    </p>
                    <div className="flex items-center gap-3 p-3 rounded-md bg-white border border-gray-100">
                      <FiCheck className="text-green-500" size={16} />
                      <span className="text-xs text-gray-600">Instant enrollment after successful payment</span>
                    </div>
                  </div>
                )}

                {/* Manual Payment Content */}
                {paymentMethod === "manual" && (
                  <div className="rounded-md border border-teal-100 bg-gradient-to-br from-teal-50/30 to-white p-5 space-y-5">
                    {/* Step 1: Send Money */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-6 h-6 rounded-full bg-[#41bfb8] text-white text-xs font-bold flex items-center justify-center">1</span>
                        <h4 className={`font-bold text-gray-800 text-sm ${bengaliClass}`}>
                          {language === "bn" ? "টাকা পাঠান" : "Send Money"}
                        </h4>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-md bg-white border border-gray-100">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">bKash (Personal)</p>
                          <div className="flex items-center justify-between">
                            <span className="text-base font-bold text-gray-800 font-mono">01711-946614</span>
                            <button
                              onClick={() => copyToClipboard("1711946614")}
                              className="p-1.5 hover:bg-gray-100 rounded transition text-gray-400 hover:text-gray-600"
                            >
                              {copied ? <FiCheck size={14} className="text-green-500" /> : <FiCopy size={14} />}
                            </button>
                          </div>
                        </div>
                        <div className="p-3 rounded-md bg-white border border-gray-100">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Nagad (Personal)</p>
                          <div className="flex items-center justify-between">
                            <span className="text-base font-bold text-gray-800 font-mono">01711-946614</span>
                            <button
                              onClick={() => copyToClipboard("1711946614")}
                              className="p-1.5 hover:bg-gray-100 rounded transition text-gray-400 hover:text-gray-600"
                            >
                              {copied ? <FiCheck size={14} className="text-green-500" /> : <FiCopy size={14} />}
                            </button>
                          </div>
                        </div>
                      </div>
                      <p className={`text-[11px] text-gray-400 mt-2 ${bengaliClass}`}>
                        {language === "bn"
                          ? `উপরের যেকোনো নম্বরে ${priceLabel(course)} "Send Money" করুন`
                          : `Send ${priceLabel(course)} to any of the above numbers via "Send Money"`}
                      </p>
                    </div>

                    {/* Divider */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-px bg-gray-200"></div>
                      <span className="text-[10px] font-bold text-gray-300 uppercase">then</span>
                      <div className="flex-1 h-px bg-gray-200"></div>
                    </div>

                    {/* Step 2: Fill Info */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-6 h-6 rounded-full bg-[#41bfb8] text-white text-xs font-bold flex items-center justify-center">2</span>
                        <h4 className={`font-bold text-gray-800 text-sm ${bengaliClass}`}>
                          {language === "bn" ? "তথ্য দিন" : "Fill Payment Info"}
                        </h4>
                      </div>
                      <div className="space-y-3">
                        {/* Payment Type */}
                        <div>
                          <label className={`text-xs font-semibold text-gray-600 mb-1 block ${bengaliClass}`}>
                            {language === "bn" ? "পেমেন্ট মাধ্যম" : "Payment Via"}
                          </label>
                          <div className="flex gap-2">
                            {["bkash", "nagad", "rocket"].map((type) => (
                              <button
                                key={type}
                                onClick={() => setManualForm({ ...manualForm, paymentType: type })}
                                className={`px-4 py-2 rounded-md text-xs font-bold capitalize border transition ${
                                  manualForm.paymentType === type
                                    ? "border-[#41bfb8] bg-[#f0fffe] text-[#41bfb8]"
                                    : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                                }`}
                              >
                                {type}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Sender Number */}
                        <div>
                          <label className={`text-xs font-semibold text-gray-600 mb-1 block ${bengaliClass}`}>
                            {language === "bn" ? "যে নম্বর থেকে পাঠিয়েছেন" : "Sender Number"}
                          </label>
                          <input
                            type="tel"
                            placeholder="01XXXXXXXXX"
                            value={manualForm.senderNumber}
                            onChange={(e) => setManualForm({ ...manualForm, senderNumber: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-200 bg-white text-sm focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/10 outline-none transition"
                          />
                        </div>

                        {/* Transaction ID */}
                        <div>
                          <label className={`text-xs font-semibold text-gray-600 mb-1 block ${bengaliClass}`}>
                            {language === "bn" ? "ট্রানজেকশন আইডি" : "Transaction ID"}
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. TXN8K4F2J9D"
                            value={manualForm.transactionId}
                            onChange={(e) => setManualForm({ ...manualForm, transactionId: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-200 bg-white text-sm focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/10 outline-none transition font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ═══════ RIGHT COLUMN — Order Summary ═══════ */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-md border border-gray-200 p-5 sticky top-20">
                <h3 className={`text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide ${bengaliClass}`}>
                  {language === "bn" ? "অর্ডার সারাংশ" : "Order Summary"}
                </h3>

                {/* Course Title */}
                <div className="pb-4 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-700 line-clamp-2">{course.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{course.type} • {course.durationMonth || 3} months</p>
                </div>

                {/* Price Breakdown */}
                <div className="py-4 space-y-2.5 border-b border-gray-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Course Fee</span>
                    <span className="font-semibold text-gray-700">{course.fee}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Platform Fee</span>
                    <span className="font-semibold text-green-600">FREE</span>
                  </div>
                  {toNumber(course.fee) > feeNum && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Discount</span>
                      <span className="font-semibold text-green-600">
                        - ৳{toNumber(course.fee) - feeNum}
                      </span>
                    </div>
                  )}
                </div>

                {/* Total */}
                <div className="flex justify-between items-center py-4 border-b border-gray-100">
                  <span className="text-base font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-extrabold text-[#41bfb8] outfit">
                    {priceLabel(course)}
                  </span>
                </div>

                {/* Agreement */}
                <label className="flex items-start gap-2.5 mt-4 cursor-pointer">
                  <div className={`w-4 h-4 mt-0.5 rounded border-2 flex items-center justify-center flex-shrink-0 transition ${
                    agreed ? "bg-[#41bfb8] border-[#41bfb8]" : "border-gray-300"
                  }`}>
                    {agreed && <FiCheck className="text-white" size={10} />}
                  </div>
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="hidden"
                  />
                  <span className={`text-[11px] text-gray-500 leading-relaxed ${bengaliClass}`}>
                    {language === "bn" ? (
                      <>আমি <Link href="/terms-and-conditions" target="_blank" className="text-[#41bfb8] underline">শর্তাবলি</Link>, <Link href="/privacy-policy" target="_blank" className="text-[#41bfb8] underline">প্রাইভেসি পলিসি</Link> ও <Link href="/refund-policy" target="_blank" className="text-[#41bfb8] underline">রিফান্ড পলিসি</Link> মেনে নিচ্ছি</>
                    ) : (
                      <>I agree to the <Link href="/terms-and-conditions" target="_blank" className="text-[#41bfb8] underline">terms and conditions</Link>, <Link href="/privacy-policy" target="_blank" className="text-[#41bfb8] underline">privacy policy</Link> and <Link href="/refund-policy" target="_blank" className="text-[#41bfb8] underline">refund policy</Link></>
                    )}
                  </span>
                </label>

                {/* Pay Button */}
                <button
                  onClick={handleCheckout}
                  disabled={!agreed || processing}
                  className={`w-full mt-5 py-3.5 rounded-md font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-md ${
                    !agreed || processing
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                      : "bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]"
                  } ${bengaliClass}`}
                >
                  {processing ? (
                    <>
                      <FiLoader className="animate-spin" size={16} />
                      {language === "bn" ? "প্রসেসিং..." : "Processing..."}
                    </>
                  ) : (
                    <>
                      <FiShoppingCart size={16} />
                      {paymentMethod === "bkash"
                        ? (language === "bn" ? "bKash দিয়ে পেমেন্ট করুন" : "Pay with bKash")
                        : (language === "bn" ? "পেমেন্ট তথ্য জমা দিন" : "Submit Payment Info")}
                    </>
                  )}
                </button>

                {/* Trust */}
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-center gap-5">
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                    <FiShield size={12} className="text-green-500" />
                    <span>Secured</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                    <FiCheck size={12} className="text-green-500" />
                    <span>Money Back</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                    <FiCheck size={12} className="text-green-500" />
                    <span>Verified</span>
                  </div>
                </div>

                {/* WhatsApp Help */}
                <div className="mt-3 text-center">
                  <a
                    href={`https://wa.me/8801711946614?text=${encodeURIComponent(`আমি "${course.title}" কোর্সের পেমেন্ট করতে চাই।`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] text-green-600 hover:text-green-700 font-medium transition"
                  >
                    <FaWhatsapp size={13} />
                    {language === "bn" ? "সাহায্য দরকার?" : "Need help?"}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
