"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { MdOutlineRemoveRedEye, MdOutlineVisibilityOff } from "react-icons/md";
import { FiUser, FiMail, FiPhone, FiLock, FiCheck, FiAward, FiUsers, FiBookOpen } from "react-icons/fi";
import { useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

const Register = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';
  const { language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    const p = formData.password || "";
    let score = 0;
    if (p.length >= 8) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    setPasswordStrength(score);
  }, [formData.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);

    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + "/api/user/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          password: formData.password,
          role: "student",
          status: "active",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Registration failed");
      }

      // Auto-login after registration
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.data));
      }

      // Redirect to previous page or home
      router.push(redirectTo);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: FiBookOpen, text: language === "bn" ? "??+ ????????? ?????" : "50+ Professional Courses" },
    { icon: FiUsers, text: language === "bn" ? "?,???+ ??? ??????????" : "4,200+ Successful Students" },
    { icon: FiAward, text: language === "bn" ? "??????????? ???????????" : "Industry Certificates" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-[#e8f9f9] py-12">
      <div className="container mx-auto px-4 lg:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-5 gap-0 bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">

            {/* Left Side - Info Section */}
            <div className="lg:col-span-2 bg-gradient-to-br from-[#41bfb8] to-[#38a89d] p-8 lg:p-12 text-white relative overflow-hidden">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-10 right-10 w-40 h-40 border-2 border-white rounded-full"></div>
                <div className="absolute bottom-20 left-10 w-24 h-24 border-2 border-white rounded-full"></div>
                <div className="absolute top-1/2 right-1/4 w-16 h-16 border-2 border-white rounded-full"></div>
              </div>

              <div className="relative z-10">
                {/* Logo/Brand */}
                <div className="mb-8">
                  <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
                    <span className="text-2xl font-bold">EX</span>
                  </div>
                  <h2 className={`text-3xl font-bold mb-2 outfit ${bengaliClass}`}>
                    {language === "bn" ? "???? ???? ???????" : "Extrain Skills"}
                  </h2>
                  <p className={`text-white/80 text-sm ${bengaliClass}`}>
                    {language === "bn"
                      ? "?????????? ????????????? ???? ??????? ??????????"
                      : "Bangladesh's Leading IT Training Institute"}
                  </p>
                </div>

                {/* Welcome Message */}
                <div className="mb-10">
                  <h3 className={`text-xl font-semibold mb-3 ${bengaliClass}`}>
                    {language === "bn" ? "????? ?????????? ???? ????" : "Start Your Career Journey"}
                  </h3>
                  <p className={`text-white/80 text-sm leading-relaxed ${bengaliClass}`}>
                    {language === "bn"
                      ? "???? ?????????? ???? ???? ??? ?????????? ?????, ???? ????? ??? ?????????? ??????? ????????? ?????"
                      : "Create an account and get access to premium courses, live classes, and career support."}
                  </p>
                </div>

                {/* Features */}
                <div className="space-y-4">
                  {features.map((feature, index) => {
                    const Icon = feature.icon;
                    return (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                          <Icon size={18} />
                        </div>
                        <span className={`text-sm font-medium ${bengaliClass}`}>{feature.text}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Stats */}
                <div className="mt-10 pt-8 border-t border-white/20">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-3xl font-bold outfit">92%</p>
                      <p className={`text-xs text-white/70 ${bengaliClass}`}>
                        {language === "bn" ? "?????????? ???" : "Placement Rate"}
                      </p>
                    </div>
                    <div>
                      <p className="text-3xl font-bold outfit">4.9?</p>
                      <p className={`text-xs text-white/70 ${bengaliClass}`}>
                        {language === "bn" ? "?????????? ?????" : "Student Rating"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Form Section */}
            <div className="lg:col-span-3 p-8 lg:p-12">
              <div className="max-w-md mx-auto">
                <div className="mb-8">
                  <h3 className={`text-2xl font-bold text-gray-800 mb-2 outfit ${bengaliClass}`}>
                    {language === "bn" ? "?????????? ???? ????" : "Create Account"}
                  </h3>
                  <p className={`text-gray-500 text-sm ${bengaliClass}`}>
                    {language === "bn" ? "???? ?? ????? ???? ?????!" : "It only takes a minute!"}
                  </p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit}>
                  {/* Name Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <FiUser className="absolute left-4 top-3.5 text-gray-400" size={18} />
                      <input
                        name="firstName"
                        placeholder={language === "bn" ? "????? ???" : "First name"}
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                        className={`w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20 outline-none transition ${bengaliClass}`}
                      />
                    </div>
                    <div className="relative">
                      <FiUser className="absolute left-4 top-3.5 text-gray-400" size={18} />
                      <input
                        name="lastName"
                        placeholder={language === "bn" ? "??? ???" : "Last name"}
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                        className={`w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20 outline-none transition ${bengaliClass}`}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="relative">
                    <FiMail className="absolute left-4 top-3.5 text-gray-400" size={18} />
                    <input
                      name="email"
                      type="email"
                      placeholder={language === "bn" ? "????? ??????" : "Email address"}
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className={`w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20 outline-none transition ${bengaliClass}`}
                    />
                  </div>

                  {/* Phone */}
                  <div className="relative">
                    <FiPhone className="absolute left-4 top-3.5 text-gray-400" size={18} />
                    <input
                      name="phoneNumber"
                      placeholder={language === "bn" ? "??? ????? (??????)" : "Phone number (optional)"}
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      className={`w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20 outline-none transition ${bengaliClass}`}
                    />
                  </div>

                  {/* Password Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="relative">
                        <FiLock className="absolute left-4 top-3.5 text-gray-400" size={18} />
                        <input
                          name="password"
                          type={showPassword ? "text" : "password"}
                          placeholder={language === "bn" ? "??????????" : "Password"}
                          value={formData.password}
                          onChange={handleChange}
                          required
                          className={`w-full pl-11 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20 outline-none transition ${bengaliClass}`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3.5 text-gray-400 hover:text-[#41bfb8] transition"
                        >
                          {showPassword ? <MdOutlineVisibilityOff size={18} /> : <MdOutlineRemoveRedEye size={18} />}
                        </button>
                      </div>
                      {/* Password Strength */}
                      <div className="mt-2">
                        <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${passwordStrength === 0 ? "w-0" :
                              passwordStrength === 1 ? "w-1/3 bg-red-400" :
                                passwordStrength === 2 ? "w-2/3 bg-yellow-400" :
                                  "w-full bg-green-500"
                              }`}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="relative">
                      <FiLock className="absolute left-4 top-3.5 text-gray-400" size={18} />
                      <input
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder={language === "bn" ? "?????????? ??????? ????" : "Confirm password"}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        className={`w-full pl-11 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20 outline-none transition ${bengaliClass}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-3.5 text-gray-400 hover:text-[#41bfb8] transition"
                      >
                        {showConfirmPassword ? <MdOutlineVisibilityOff size={18} /> : <MdOutlineRemoveRedEye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                      <p className="text-red-600 text-sm text-center">{error}</p>
                    </div>
                  )}

                  {/* Terms */}
                  <label className="flex items-start gap-3 cursor-pointer">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition ${termsAccepted ? 'bg-[#41bfb8] border-[#41bfb8]' : 'border-gray-300'}`}>
                      {termsAccepted && <FiCheck className="text-white" size={12} />}
                    </div>
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="hidden"
                    />
                    <span className={`text-sm text-gray-600 ${bengaliClass}`}>
                      {language === "bn" ? "আমি " : "I agree to the "}
                      <Link href="/terms-and-conditions" target="_blank" className="text-[#41bfb8] font-medium hover:underline">
                        {language === "bn" ? "শর্তাবলি" : "Terms & Conditions"}
                      </Link>
                      {language === "bn" ? " ও " : " and "}
                      <Link href="/privacy-policy" target="_blank" className="text-[#41bfb8] font-medium hover:underline">
                        {language === "bn" ? "প্রাইভেসি পলিসি" : "Privacy Policy"}
                      </Link>
                      {language === "bn" ? " মেনে নিচ্ছি।" : "."}
                    </span>
                  </label>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading || !termsAccepted}
                    className={`w-full py-3.5 rounded-xl text-white font-semibold shadow-lg transition text-base ${loading || !termsAccepted
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-gradient-to-r from-[#41bfb8] to-[#38a89d] hover:shadow-xl hover:-translate-y-0.5"
                      } ${bengaliClass}`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span>
                        {language === "bn" ? "???? ?????..." : "Creating..."}
                      </span>
                    ) : (
                      language === "bn" ? "?????????? ???? ????" : "Create Account"
                    )}
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-px bg-gray-200"></div>
                    <span className={`text-sm text-gray-400 ${bengaliClass}`}>
                      {language === "bn" ? "অথবা" : "or"}
                    </span>
                    <div className="flex-1 h-px bg-gray-200"></div>
                  </div>

                  {/* Google Signup Button */}
                  <button
                    type="button"
                    onClick={() => {
                      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
                      if (!clientId) { setError("Google login is not configured."); return; }
                      const redirectUri = `${window.location.origin}/auth/google/callback`;
                      const scope = "openid email profile";
                      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${encodeURIComponent(scope)}`;
                    }}
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl border-2 border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 font-medium text-gray-700 shadow-sm transition flex items-center justify-center gap-3 hover:-translate-y-0.5"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    <span className={bengaliClass}>
                      {language === "bn" ? "গুগল দিয়ে সাইন আপ" : "Sign up with Google"}
                    </span>
                  </button>

                  {/* Login Link */}
                  <p className={`text-sm text-gray-500 text-center ${bengaliClass}`}>
                    {language === "bn" ? "ইতিমধ্যে অ্যাকাউন্ট আছে? " : "Already have an account? "}
                    <Link href="/login" className="text-[#41bfb8] font-semibold hover:underline">
                      {language === "bn" ? "সাইন ইন" : "Sign in"}
                    </Link>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-teal-100 border-t-teal-500 rounded-full animate-spin"></div></div>}>
      <Register />
    </Suspense>
  );
}
