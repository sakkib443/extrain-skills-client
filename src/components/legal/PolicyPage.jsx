"use client";

import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { LuFileText, LuMail, LuMapPin, LuPhone, LuReceipt, LuScale, LuShieldCheck } from "react-icons/lu";
import SectionHeading from "@/components/Home/SectionHeading";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import { BUSINESS, LEGAL_PAGES } from "@/config/business";
import { POLICIES, POLICY_UPDATED } from "./policyContent";

const ICONS = { "terms-and-conditions": LuScale, "privacy-policy": LuShieldCheck, "refund-policy": LuReceipt };

const WORDS = {
  en: {
    updated: "Last updated",
    others: "Our policies",
    contactHead: "Questions about this policy?",
    contactText: "Call, message or write to us.",
    phone: "Phone",
    whatsapp: "WhatsApp",
    email: "Email",
    address: "Address",
    license: "Trade licence",
  },
  bn: {
    updated: "সর্বশেষ হালনাগাদ",
    others: "আমাদের পলিসি",
    contactHead: "এই পলিসি নিয়ে প্রশ্ন আছে?",
    contactText: "ফোন করুন, মেসেজ দিন বা ইমেইল করুন।",
    phone: "ফোন",
    whatsapp: "হোয়াটসঅ্যাপ",
    email: "ইমেইল",
    address: "ঠিকানা",
    license: "ট্রেড লাইসেন্স",
  },
};

// The one layout all three policy pages share, so their contact details can never disagree
const PolicyPage = ({ slug }) => {
  const { language } = useLanguage();
  const { settings, getSetting } = useSettings();
  const bn = language === "bn";
  const lang = bn ? "bn" : "en";
  const doc = POLICIES[slug][lang];
  const w = WORDS[lang];
  const font = bn ? "hind-siliguri" : "";
  const email = settings?.email || BUSINESS.email;
  const address = getSetting("address", language) || (bn ? BUSINESS.addressBn : BUSINESS.address);

  const contacts = [
    { Icon: LuPhone, label: w.phone, value: BUSINESS.phone, href: `tel:${BUSINESS.phoneIntl}` },
    { Icon: FaWhatsapp, label: w.whatsapp, value: BUSINESS.phone, href: `https://wa.me/${BUSINESS.whatsapp}` },
    { Icon: LuMail, label: w.email, value: email, href: `mailto:${email}` },
    { Icon: LuMapPin, label: w.address, value: address },
  ];

  return (
    <main className="bg-gradient-to-b from-[#f5faf9] via-white to-white py-12 lg:py-16">
      <div className="container mx-auto px-4 lg:px-16">
        <SectionHeading Icon={ICONS[slug]} badge={doc.badge} title1={doc.title1} title2={doc.title2} subtitle={doc.intro} />

        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-8">
          <article className="rounded-md border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
            <p className={`text-xs font-medium uppercase tracking-wider text-gray-500 ${font}`}>
              {w.updated}: {POLICY_UPDATED[lang]}
            </p>

            <div className="mt-6 flex flex-col gap-7">
              {doc.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className={`outfit text-lg font-semibold text-gray-800 sm:text-xl ${font}`}>{section.heading}</h2>
                  <div className="mt-2.5 flex flex-col gap-2.5">
                    {section.body.map((text, i) => (
                      <p key={i} className={`text-[15px] leading-7 text-gray-600 ${font}`}>{text}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* A payment gateway's review looks for a reachable person on every policy page */}
            <section className="mt-10 rounded-md border border-[#41bfb8]/25 bg-[#f5faf9] p-5 sm:p-6">
              <h2 className={`outfit text-lg font-semibold text-gray-800 ${font}`}>{w.contactHead}</h2>
              <p className={`mt-1 text-sm text-gray-600 ${font}`}>{w.contactText}</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {contacts.map(({ Icon, label, value, href }) => {
                  const body = (
                    <>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white text-[#0b7f79] shadow-sm">
                        <Icon aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-xs text-gray-500 ${font}`}>{label}</span>
                        <span className={`block break-words text-sm font-medium text-gray-800 ${href ? "transition-colors group-hover:text-[#0b7f79]" : ""} ${font}`}>{value}</span>
                      </span>
                    </>
                  );
                  return (
                    <li key={label}>
                      {href ? (
                        <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="group flex items-start gap-3">
                          {body}
                        </a>
                      ) : (
                        <div className="flex items-start gap-3">{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className={`mt-5 text-xs text-gray-500 ${font}`}>
                {w.license}: {BUSINESS.tradeLicense}
              </p>
            </section>
          </article>

          {/* The other policies. Sticky on PC so a long page keeps them in reach. */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-label={w.others} className="rounded-md border border-gray-200 bg-white p-3 shadow-sm">
              <h2 className={`px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 ${font}`}>{w.others}</h2>
              <ul className="flex flex-col gap-1">
                {LEGAL_PAGES.map((page) => {
                  const active = page.href === `/${slug}`;
                  return (
                    <li key={page.href}>
                      <Link
                        href={page.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm transition-colors ${
                          active ? "bg-[#41bfb8]/10 font-semibold text-[#0b7f79]" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        } ${font}`}
                      >
                        <LuFileText aria-hidden="true" className="shrink-0" />
                        {bn ? page.bn : page.en}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default PolicyPage;
