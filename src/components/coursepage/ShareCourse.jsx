"use client";

import { useEffect, useRef, useState } from "react";
import { LuCheck, LuLink, LuShare2 } from "react-icons/lu";
import { FaFacebookF, FaWhatsapp } from "react-icons/fa";
import { courseHref, SITE_URL } from "@/lib/courseLink";

// Share the course: the phone's own share sheet where there is one, else copy / Facebook / WhatsApp
const ShareCourse = ({ course, bn, className = "" }) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef(null);
  // The link carries the course's name; the site address comes from the live page so it works on any domain
  const link = () => `${typeof window !== "undefined" ? window.location.origin : SITE_URL}${courseHref(course)}`;

  useEffect(() => {
    if (!open) return;
    const away = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: course.title, text: course.tagline || course.title, url: link() });
        return;
      } catch (e) {
        if (e?.name === "AbortError") return;
      }
    }
    setOpen((v) => !v);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(bn ? "লিংকটি কপি করুন" : "Copy this link", link());
    }
  };

  const text = encodeURIComponent(`${course.title}\n${link()}`);
  const item = "flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-50";

  return (
    <div ref={box} className={`relative ${className}`}>
      <button type="button" onClick={share} className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 transition-colors hover:text-teal-600">
        <LuShare2 aria-hidden="true" /> {bn ? "কোর্স শেয়ার করুন" : "Share course"}
      </button>
      {open && (
        <div className="absolute bottom-full left-1/2 z-20 mb-2 w-52 -translate-x-1/2 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg">
          <button type="button" onClick={copy} className={item}>
            {copied ? <LuCheck className="text-green-600" /> : <LuLink />}
            {copied ? (bn ? "লিংক কপি হয়েছে" : "Link copied") : bn ? "লিংক কপি করুন" : "Copy link"}
          </button>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link())}`} target="_blank" rel="noopener noreferrer" className={item}>
            <FaFacebookF className="text-[#1877F2]" /> Facebook
          </a>
          <a href={`https://wa.me/?text=${text}`} target="_blank" rel="noopener noreferrer" className={item}>
            <FaWhatsapp className="text-[#25D366]" /> WhatsApp
          </a>
        </div>
      )}
    </div>
  );
};

export default ShareCourse;
