/* eslint-disable @next/next/no-img-element */
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import { FaFacebook, FaLinkedin, FaYoutube } from "react-icons/fa";
import { IoCallOutline, IoLocationOutline, IoMailOutline } from "react-icons/io5";
import { LuSend, LuArrowUpRight, LuHeart } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import { BUSINESS, LEGAL_PAGES } from "@/config/business";

const Footer = () => {
  const [email, setEmail] = useState("");
  const { t, language } = useLanguage();
  const { settings, getSetting } = useSettings();
  // The course landing page has its own order form, with the "ready to start" banner's job and the
  // payment methods right there, so it skips both here
  const onLanding = usePathname() === "/earn-with-ai-video-editing";
  const showCta = !onLanding;

  // Dynamic values from settings with fallbacks
  const phoneNumber = BUSINESS.phone;
  const emailAddress = settings?.email || BUSINESS.email;
  const address = getSetting('address', language) || BUSINESS.address;
  const facebookUrl = settings?.facebookUrl || "https://www.facebook.com/extrainweb";
  const linkedinUrl = settings?.linkedinUrl;
  const youtubeUrl = settings?.youtubeUrl;

  // Apply Bengali font class when language is Bengali
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  const quickLinks = [
    { to: "/", label: t("navbar.home") },
    { to: "/about", label: t("navbar.about") },
    { to: "/courses", label: t("navbar.courses") },
    // Success Story page is hidden for now: { to: "/success-story", label: t("navbar.successHistory") },
    { to: "/mentors", label: t("navbar.mentors") },
    { to: "/certification", label: t("navbar.certification") },
    { to: "/contact", label: t("navbar.contact") },
  ];

  // The course categories the site has (the same names the courses page filters by)
  const categories = [
    { key: "Web Development", en: "Web Development", bn: "ওয়েব ডেভেলপমেন্ট" },
    { key: "Graphics & UI/UX", en: "Graphics & UI/UX", bn: "গ্রাফিক্স ও ইউআই/ইউএক্স" },
    { key: "Motion Graphics", en: "Motion Graphics", bn: "মোশন গ্রাফিক্স" },
    { key: "Video Editing", en: "Video Editing", bn: "ভিডিও এডিটিং" },
    { key: "3D Animation", en: "3D Animation", bn: "থ্রিডি অ্যানিমেশন" },
    { key: "Programming", en: "Programming", bn: "প্রোগ্রামিং" },
  ].map((c) => ({ key: c.key, label: language === "bn" ? c.bn : c.en }));

  const socialLinks = [
    { icon: FaFacebook, href: facebookUrl, color: "#1877F2", label: "Facebook" },
    { icon: FaLinkedin, href: linkedinUrl, color: "#0A66C2", label: "LinkedIn" },
    { icon: FaYoutube, href: youtubeUrl, color: "#FF0000", label: "YouTube" },
  ].filter((s) => s.href); // a button only for a page that exists (set in admin Settings)

  return (
    <footer className="relative bg-gradient-to-b from-gray-50 via-white to-gray-100 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(65,191,184,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(65,191,184,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

      {/* Gradient Orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-[#41bfb8]/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-[#EA580C]/5 rounded-full blur-3xl"></div>

      {/* Top CTA Section */}
      {showCta && (
      <div className="relative border-b border-gray-200">
        <div className="container mx-auto px-4 lg:px-16 py-12">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-gradient-to-r from-[#41bfb8]/10 to-[#EA580C]/10 rounded-md p-6 lg:p-8 border border-gray-200">
            <div className="text-center lg:text-left">
              <h3 className={`text-xl lg:text-2xl font-bold text-gray-800 outfit mb-2 ${bengaliClass}`}>
                {t("footer.ctaHeading")}
              </h3>
              <p className={`text-gray-500 work text-sm ${bengaliClass}`}>
                {t("footer.ctaDescription")}
              </p>
            </div>
            <Link
              href="/courses"
              className={`group inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-md font-semibold work hover:shadow-lg hover:shadow-[#41bfb8]/30 transition-all duration-300 ${bengaliClass}`}
            >
              <span>{t("footer.exploreCourses")}</span>
              <LuArrowUpRight className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
      )}

      {/* Main Footer Content */}
      <div className="relative container mx-auto px-4 lg:px-16 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">

          {/* Brand Section */}
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="inline-block">
              <img src="/images/brand/extrain-skills-logo-v6.svg" alt="Extrain Skills" className="h-16 lg:h-20" />
            </Link>
            <p className={`text-gray-600 work text-sm leading-relaxed max-w-sm ${bengaliClass}`}>
              {t("footer.brandDescription")}
            </p>

            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative w-10 h-10 rounded-md bg-white border border-gray-200 flex items-center justify-center hover:border-transparent hover:shadow-lg transition-all duration-300 overflow-hidden"
                  title={social.label}
                >
                  <social.icon
                    className="text-gray-500 group-hover:text-white transition-colors relative z-10"
                  />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: social.color }}
                  ></div>
                </a>
              ))}
            </div>

            {/* Newsletter */}
            <div className="pt-4">
              <h4 className={`text-gray-800 font-semibold outfit mb-3 ${bengaliClass}`}>{t("footer.subscribeNewsletter")}</h4>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("footer.enterEmail")}
                  className={`flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-md text-gray-800 text-sm work placeholder:text-gray-400 focus:outline-none focus:border-[#41bfb8] transition-colors ${bengaliClass}`}
                />
                <button className="px-4 py-2.5 bg-[#41bfb8] hover:bg-[#38a89d] text-white rounded-md transition-colors">
                  <LuSend className="text-lg" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className={`text-gray-800 font-semibold outfit mb-5 flex items-center gap-2 ${bengaliClass}`}>
              <span className="w-2 h-2 bg-[#41bfb8] rounded-full"></span>
              {t("footer.quickLinks")}
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.to}
                    className={`text-gray-600 hover:text-[#41bfb8] text-sm work transition-colors inline-flex items-center gap-2 group ${bengaliClass}`}
                  >
                    <span className="w-0 group-hover:w-2 h-px bg-[#41bfb8] transition-all duration-300"></span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className={`text-gray-800 font-semibold outfit mb-5 flex items-center gap-2 ${bengaliClass}`}>
              <span className="w-2 h-2 bg-[#EA580C] rounded-full"></span>
              {t("footer.categories")}
            </h4>
            <ul className="space-y-3">
              {categories.map((cat) => (
                <li key={cat.key}>
                  <Link
                    href={`/courses?category=${encodeURIComponent(cat.key)}`}
                    className={`text-gray-600 hover:text-[#EA580C] text-sm work transition-colors inline-flex items-center gap-2 group ${bengaliClass}`}
                  >
                    <span className="w-0 group-hover:w-2 h-px bg-[#EA580C] transition-all duration-300"></span>
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className={`text-gray-800 font-semibold outfit mb-5 flex items-center gap-2 ${bengaliClass}`}>
              <span className="w-2 h-2 bg-[#41bfb8] rounded-full"></span>
              {t("footer.contactUs")}
            </h4>
            <ul className="space-y-4">
              <li>
                <a href={`tel:${phoneNumber.replace(/\s/g, '')}`} className="group flex items-start gap-3">
                  <div className="w-9 h-9 rounded-md bg-[#41bfb8]/10 flex items-center justify-center shrink-0 group-hover:bg-[#41bfb8]/20 transition-colors">
                    <IoCallOutline className="text-[#41bfb8]" />
                  </div>
                  <div>
                    <p className={`text-xs text-gray-400 work ${bengaliClass}`}>{t("footer.phone")}</p>
                    <p className="text-gray-700 text-sm work group-hover:text-[#41bfb8] transition-colors">{phoneNumber}</p>
                  </div>
                </a>
              </li>
              <li>
                <a href={`mailto:${emailAddress}`} className="group flex items-start gap-3">
                  <div className="w-9 h-9 rounded-md bg-[#EA580C]/10 flex items-center justify-center shrink-0 group-hover:bg-[#EA580C]/20 transition-colors">
                    <IoMailOutline className="text-[#EA580C]" />
                  </div>
                  <div>
                    <p className={`text-xs text-gray-400 work ${bengaliClass}`}>{t("footer.email")}</p>
                    <p className="text-gray-700 text-sm work group-hover:text-[#EA580C] transition-colors break-all">{emailAddress}</p>
                  </div>
                </a>
              </li>
              <li>
                <div className="group flex items-start gap-3">
                  <div className="w-9 h-9 rounded-md bg-[#41bfb8]/10 flex items-center justify-center shrink-0">
                    <IoLocationOutline className="text-[#41bfb8]" />
                  </div>
                  <div>
                    <p className={`text-xs text-gray-400 work ${bengaliClass}`}>{t("footer.address")}</p>
                    <p className={`text-gray-700 text-sm work ${bengaliClass}`}>{address}</p>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative border-t border-gray-200 bg-white/50">
        <div className="container mx-auto px-4 lg:px-16 py-6">
          {/* Terms, privacy and refund policy: a payment gateway checks that every page links them */}
          <nav aria-label={t("footer.policies")} className="mb-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-b border-gray-100 pb-4">
            {LEGAL_PAGES.map((page) => (
              <Link
                key={page.href}
                href={page.href}
                className={`text-sm text-gray-600 work transition-colors hover:text-[#41bfb8] ${bengaliClass}`}
              >
                {language === "bn" ? page.bn : page.en}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className={`text-gray-500 text-sm work text-center md:text-left ${bengaliClass}`}>
              {t("footer.copyright")}
            </p>
            <div className="flex items-center gap-6">
              <span className="text-gray-400 text-xs work">
                {t("footer.tradeLicense")}
              </span>
              <span className={`text-gray-500 text-sm work flex items-center gap-1 ${bengaliClass}`}>
                {t("footer.madeWith")} <LuHeart className="text-red-500 text-xs" /> {t("footer.inBangladesh")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment methods, at the very bottom of every page (the landing page too). SSLCommerz asks
          every shop on its gateway to show the channels it takes. Phones get the square picture,
          wider screens the one-line banner. */}
      <div className="relative border-t border-gray-200 bg-white">
        <div className="container mx-auto px-4 lg:px-16 py-5">
          <p className={`mb-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center text-sm ${bengaliClass}`}>
            <span className="font-semibold text-gray-700 outfit">{t("footer.payTitle")}</span>
            <span className="hidden text-gray-300 sm:inline" aria-hidden="true">·</span>
            <span className="text-gray-500 work">{t("footer.payNote")}</span>
          </p>
          <div className="overflow-hidden rounded-md border border-gray-200 bg-white p-2 shadow-sm sm:px-4">
            <Image
              src="/payments/sslcommerz-channels.png"
              alt={t("footer.payAlt")}
              width={1800}
              height={873}
              sizes="100vw"
              className="h-auto w-full sm:hidden"
            />
            <Image
              src="/payments/sslcommerz-banner.png"
              alt={t("footer.payAlt")}
              width={2400}
              height={269}
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="hidden h-auto w-full sm:block"
            />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
