"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import {
  FiShoppingCart, FiCheck, FiArrowLeft, FiClock, FiVideo,
  FiBookOpen, FiAward, FiShield, FiLoader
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

  const handleCheckout = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push(`/login?redirect=${encodeURIComponent(`/checkout/${courseId}`)}`);
      return;
    }

    setProcessing(true);
    const feeNum = parseInt(String(course.fee).replace(/[^0-9]/g, ""));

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
        router.push(`/dashboard/user/payments/manual?courseId=${course._id}&amount=${feeNum}&courseName=${encodeURIComponent(course.title)}`);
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

  const feeNum = parseInt(String(course.fee).replace(/[^0-9]/g, "")) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-[#f0fffe]">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="container mx-auto px-4 lg:px-16 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
            >
              <FiArrowLeft size={20} />
              <span className={`font-medium ${bengaliClass}`}>
                {language === "bn" ? "ফিরে যান" : "Back"}
              </span>
            </button>
            <div className="flex items-center gap-2">
              <FiShield className="text-green-500" />
              <span className={`text-sm font-medium text-gray-500 ${bengaliClass}`}>
                {language === "bn" ? "নিরাপদ চেকআউট" : "Secure Checkout"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-16 py-8 lg:py-12">
        <div className="max-w-6xl mx-auto">
          {/* Title */}
          <div className="mb-8">
            <h1 className={`text-3xl lg:text-4xl font-bold outfit text-gray-900 ${bengaliClass}`}>
              {language === "bn" ? "চেকআউট" : "Checkout"}
            </h1>
            <p className={`text-gray-500 mt-2 ${bengaliClass}`}>
              {language === "bn" ? "আপনার কোর্সে এনরোল করুন" : "Complete your enrollment"}
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8">
            {/* Left — Course & Payment */}
            <div className="lg:col-span-7 space-y-6">

              {/* Course Info */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex gap-5">
                  <div className="w-32 h-24 rounded-xl overflow-hidden flex-shrink-0">
                    <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-[#F79952] bg-orange-50 px-2 py-1 rounded-md">
                      {course.type}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 mt-1 outfit line-clamp-2">{course.title}</h3>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <LuClock size={14} /> {course.durationMonth} months
                      </span>
                      <span className="flex items-center gap-1">
                        <FiVideo size={14} /> {course.lectures} lectures
                      </span>
                      <span className="flex items-center gap-1">
                        <FaStar className="text-amber-400" size={12} /> {course.rating}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* What's Included */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <h3 className={`text-lg font-bold text-gray-900 mb-4 outfit ${bengaliClass}`}>
                  {language === "bn" ? "কোর্সে যা যা পাবেন" : "What's Included"}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: FiVideo, text: `${course.lectures} Live Classes` },
                    { icon: LuClock, text: `${course.durationMonth} Month Duration` },
                    { icon: FiBookOpen, text: `${course.totalExam || 0} Exams` },
                    { icon: FiAward, text: "Certificate of Completion" },
                    { icon: LuUsers, text: `${course.totalStudentsEnroll}+ Students` },
                    { icon: FiShoppingCart, text: `${course.totalProject || 0} Projects` },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                      <item.icon className="text-[#41bfb8] flex-shrink-0" size={18} />
                      <span className="text-sm font-medium text-gray-700">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <h3 className={`text-lg font-bold text-gray-900 mb-4 outfit ${bengaliClass}`}>
                  {language === "bn" ? "পেমেন্ট মেথড" : "Payment Method"}
                </h3>
                <div className="space-y-3">
                  {[
                    { id: "bkash", name: "bKash", desc: "Mobile Banking", color: "#E2136E", icon: "🫰" },
                    { id: "manual", name: "Manual Payment", desc: "Bank Transfer / Cash", color: "#41bfb8", icon: "🏦" },
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                        paymentMethod === method.id
                          ? "border-[#41bfb8] bg-[#f0fffe] shadow-sm"
                          : "border-gray-100 bg-white hover:border-gray-200"
                      }`}
                    >
                      <span className="text-2xl">{method.icon}</span>
                      <div className="text-left flex-1">
                        <p className="font-bold text-gray-800">{method.name}</p>
                        <p className="text-xs text-gray-400">{method.desc}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === method.id ? "border-[#41bfb8] bg-[#41bfb8]" : "border-gray-300"
                      }`}>
                        {paymentMethod === method.id && <FiCheck className="text-white" size={12} />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Order Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-24">
                <h3 className={`text-lg font-bold text-gray-900 mb-6 outfit ${bengaliClass}`}>
                  {language === "bn" ? "অর্ডার সারাংশ" : "Order Summary"}
                </h3>

                <div className="space-y-4 pb-4 border-b border-gray-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Course Fee</span>
                    <span className="font-semibold text-gray-800">{course.fee}</span>
                  </div>
                  {course.offerPrice && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Discount</span>
                      <span className="font-semibold text-green-600">
                        - ৳{feeNum - parseInt(String(course.offerPrice).replace(/[^0-9]/g, ""))}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between py-4 border-b border-gray-100">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-extrabold text-[#41bfb8] outfit">
                    {course.offerPrice || course.fee}
                  </span>
                </div>

                {/* Agreement */}
                <label className="flex items-start gap-3 mt-4 cursor-pointer">
                  <div className={`w-5 h-5 mt-0.5 rounded border-2 flex items-center justify-center flex-shrink-0 transition ${
                    agreed ? "bg-[#41bfb8] border-[#41bfb8]" : "border-gray-300"
                  }`}>
                    {agreed && <FiCheck className="text-white" size={12} />}
                  </div>
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="hidden"
                  />
                  <span className={`text-sm text-gray-600 ${bengaliClass}`}>
                    {language === "bn"
                      ? "আমি শর্তাবলী এবং রিফান্ড পলিসি মেনে নিচ্ছি"
                      : "I agree to the terms & conditions and refund policy"
                    }
                  </span>
                </label>

                {/* Checkout Button */}
                <button
                  onClick={handleCheckout}
                  disabled={!agreed || processing}
                  className={`w-full mt-6 py-4 rounded-xl font-bold text-base flex items-center justify-center gap-3 transition-all shadow-lg ${
                    !agreed || processing
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white hover:shadow-xl hover:-translate-y-0.5 active:scale-95"
                  } ${bengaliClass}`}
                >
                  {processing ? (
                    <>
                      <FiLoader className="animate-spin" />
                      {language === "bn" ? "প্রসেসিং..." : "Processing..."}
                    </>
                  ) : (
                    <>
                      <FiShoppingCart />
                      {language === "bn" ? "পেমেন্ট করুন" : "Complete Payment"}
                    </>
                  )}
                </button>

                {/* Trust Badges */}
                <div className="mt-6 flex items-center justify-center gap-6 text-gray-400">
                  <div className="flex items-center gap-1.5 text-xs">
                    <FiShield size={14} />
                    <span>SSL Secured</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <FiCheck size={14} />
                    <span>Money Back</span>
                  </div>
                </div>

                {/* WhatsApp Support */}
                <div className="mt-4 pt-4 border-t border-gray-100 text-center">
                  <a
                    href={`https://wa.me/8801335202802?text=${encodeURIComponent(`আমি "${course.title}" কোর্সটি কিনতে চাই।`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-green-600 hover:text-green-700 font-medium transition"
                  >
                    <FaWhatsapp size={16} />
                    {language === "bn" ? "সাহায্য দরকার? WhatsApp করুন" : "Need help? Chat on WhatsApp"}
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
