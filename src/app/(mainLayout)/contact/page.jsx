"use client";

import React, { useState } from "react";
import Link from "next/link";
import { HiOutlineSparkles } from "react-icons/hi2";
import { LuMail, LuPhone, LuMapPin, LuSend, LuClock, LuArrowRight } from "react-icons/lu";
import { FaFacebookF, FaYoutube, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import SectionDecor from "@/components/Home/SectionDecor";

// The house number is left off this page, whether the address comes from settings or the default
const withoutHouseNumber = (address) => address.replace(/^\s*(?:house|বা\S*)\s*(?:no\.?|#|নং|:)?\s*[0-9০-৯][^,]*,\s*/i, "");

const ContactPage = () => {
  const { t, language } = useLanguage();
  const { settings, getSetting } = useSettings();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  // Clean WhatsApp number - remove all non-numeric characters (+, spaces, dashes)
  const cleanWhatsAppNumber = (number) => {
    return (number || '8801711946614').replace(/[^0-9]/g, '');
  };
  const whatsappNumber = '8801711946614';

  const [messageSent, setMessageSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/contacts/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setMessageSent(true);
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setError(data.message || "Something went wrong. Please try again.");
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setError("Failed to send message. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  // Dynamic contact info from settings
  const contactInfo = [
    {
      icon: LuMail,
      titleKey: "emailUs",
      value: settings?.email || "info.exrainweb@gmail.com",
      link: `mailto:${settings?.email || "info.exrainweb@gmail.com"}`,
      color: "#41bfb8",
    },
    {
      icon: LuPhone,
      titleKey: "callUs",
      value: "+880 1711-946614",
      link: "tel:+8801711946614",
      color: "#EA580C",
    },
    {
      icon: LuMapPin,
      titleKey: "visitUs",
      value: withoutHouseNumber(settings?.address || "Road - 11, DIT Project, Marul Badda, Badda, Dhaka, Bangladesh"),
      valueBn: withoutHouseNumber(settings?.addressBn || "রোড - ১১, ডিআইটি প্রজেক্ট, মেরুল বাড্ডা, বাড্ডা, ঢাকা"),
      link: "#map",
      color: "#8B5CF6",
    },
    {
      icon: LuClock,
      titleKey: "officeHours",
      valueKey: "officeHoursValue",
      link: null,
      color: "#EC4899",
    },
  ];

  // Dynamic social links from settings
  const socialLinks = [
    { icon: FaFacebookF, href: settings?.facebookUrl || "https://www.facebook.com/extrainweb", label: "Facebook", color: "#1877F2" },
    { icon: FaYoutube, href: settings?.youtubeUrl, label: "YouTube", color: "#FF0000" },
    { icon: FaLinkedinIn, href: settings?.linkedinUrl, label: "LinkedIn", color: "#0A66C2" },
    { icon: FaWhatsapp, href: `https://wa.me/${whatsappNumber}`, label: "WhatsApp", color: "#25D366" },
  ].filter((s) => s.href); // a button only for a page that exists (set in admin Settings)

  const field =
    "w-full rounded-md border border-gray-200 bg-[#f8fbfa] px-4 py-3 text-sm outline-none transition-all focus:border-[#EA580C] focus:bg-white focus:ring-2 focus:ring-[#EA580C]/20";
  const label = `mb-1.5 block text-sm font-semibold text-gray-700 ${bengaliClass}`;

  return (
    <div className="min-h-screen bg-white pb-12 lg:pb-16">
      {/* Success Modal - Using inline styles to avoid transform interference */}
      {messageSent && (
        <>
          <div
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9998 }}
            className="bg-black/50 backdrop-blur-sm"
            onClick={() => setMessageSent(false)}
          ></div>
          <div
            style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 9999 }}
            className="w-11/12 max-w-md rounded-md bg-white p-8 text-center shadow-2xl"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <LuSend className="text-2xl text-green-600" />
            </div>
            <h3 className={`outfit mb-2 text-xl font-bold text-gray-800 ${bengaliClass}`}>{t("contactPage.messageSent")}</h3>
            <p className={`mb-6 text-gray-500 ${bengaliClass}`}>{t("contactPage.messageResponse")}</p>
            <button
              onClick={() => setMessageSent(false)}
              className={`rounded-md bg-[#EA580C] px-6 py-2.5 font-semibold text-white transition-colors hover:bg-[#C2410C] ${bengaliClass}`}
            >
              {t("contactPage.close")}
            </button>
          </div>
        </>
      )}

      {/* Page header, matching the courses and mentors pages */}
      <section className="relative overflow-hidden bg-[#f5faf9] px-4 py-10 text-center">
        <SectionDecor />
        <span className="relative mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#41bfb8]/30 bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow-sm">
          <HiOutlineSparkles aria-hidden="true" className="text-sm text-[#41bfb8]" />
          <span className={bengaliClass}>{t("contactPage.badge")}</span>
        </span>
        <h1 className={`outfit relative text-3xl font-bold text-gray-800 sm:text-4xl ${bengaliClass}`}>
          {t("contactPage.title1")}
          <span className="text-[#EA580C]">{t("contactPage.title2")}</span>
        </h1>
        <p className={`relative mx-auto mt-2 max-w-xl text-balance text-sm text-gray-600 sm:text-base ${bengaliClass}`}>{t("contactPage.subtitle")}</p>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Contact details */}
        <ul className="relative z-10 -mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contactInfo.map((item) => {
            const value = item.valueKey ? t(`contactPage.${item.valueKey}`) : language === "bn" && item.valueBn ? item.valueBn : item.value;
            return (
              <li
                key={item.titleKey}
                className="group rounded-md border border-gray-200 bg-white p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#EA580C]/40 hover:shadow-lg"
              >
                <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-[#FFF7ED] text-xl text-[#EA580C] transition-colors group-hover:bg-[#EA580C] group-hover:text-white">
                  <item.icon aria-hidden="true" />
                </span>
                <h2 className={`text-base font-bold text-gray-900 ${bengaliClass}`}>{t(`contactPage.${item.titleKey}`)}</h2>
                {item.link ? (
                  <a href={item.link} className={`mt-1 block break-words text-sm text-gray-600 transition-colors hover:text-[#EA580C] ${bengaliClass}`}>
                    {value}
                  </a>
                ) : (
                  <p className={`mt-1 text-sm text-gray-600 ${bengaliClass}`}>{value}</p>
                )}
              </li>
            );
          })}
        </ul>

        {/* Form and map */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-md border border-gray-200 bg-white p-6 shadow-sm lg:p-8">
            <h2 className={`outfit mb-6 text-2xl font-bold text-gray-900 ${bengaliClass}`}>
              {t("contactPage.sendMessage")}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className={label}>{t("contactPage.yourName")}</label>
                  <input type="text" id="name" value={formData.name} onChange={handleChange} className={field} placeholder="John Doe" required />
                </div>
                <div>
                  <label htmlFor="email" className={label}>{t("contactPage.emailAddress")}</label>
                  <input type="email" id="email" value={formData.email} onChange={handleChange} className={field} placeholder="you@example.com" required />
                </div>
              </div>
              <div>
                <label htmlFor="subject" className={label}>{t("contactPage.subject")}</label>
                <input type="text" id="subject" value={formData.subject} onChange={handleChange} className={`${field} ${bengaliClass}`} placeholder={t("contactPage.howCanWeHelp")} required />
              </div>
              <div>
                <label htmlFor="message" className={label}>{t("contactPage.message")}</label>
                <textarea id="message" rows="6" value={formData.message} onChange={handleChange} className={`${field} resize-none ${bengaliClass}`} placeholder={t("contactPage.yourMessageHere")} required />
              </div>
              {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">{error}</div>}
              <button
                type="submit"
                disabled={loading}
                className={`group flex w-full items-center justify-center gap-2 rounded-md bg-[#EA580C] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-50 ${bengaliClass}`}
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <LuSend aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1" />
                    <span>{t("contactPage.send")}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div id="map" className="flex flex-col overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm">
            <iframe
              src="https://www.google.com/maps?q=DIT+Project,+Marul+Badda,+Badda,+Dhaka,+Bangladesh&output=embed"
              className="min-h-72 w-full flex-1 border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Extrain Skills Location"
            />

            {/* WhatsApp and social profiles */}
            <div className="bg-gradient-to-br from-[#eef9f8] via-white to-[#FFF3E8] p-6">
              <h3 className={`outfit text-lg font-bold text-gray-900 ${bengaliClass}`}>{t("contactPage.needQuickHelp")}</h3>
              <p className={`mt-1 text-sm text-gray-600 ${bengaliClass}`}>{t("contactPage.whatsappDescription")}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex items-center gap-2 rounded-md bg-[#25D366] px-5 py-2.5 font-semibold text-white transition-colors hover:bg-[#1EBE5A] ${bengaliClass}`}
                >
                  <FaWhatsapp aria-hidden="true" className="text-lg" />
                  <span>{t("contactPage.chatWhatsapp")}</span>
                  <LuArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </a>
                <div className="flex gap-2.5">
                  {socialLinks
                    .filter((item) => item.label !== "WhatsApp")
                    .map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        aria-label={item.label}
                        title={item.label}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-lg transition-all hover:-translate-y-0.5 hover:shadow-md"
                        style={{ color: item.color }}
                      >
                        <item.icon aria-hidden="true" />
                      </Link>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
