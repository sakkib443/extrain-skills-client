"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaPlay } from "react-icons/fa";
import { LuX, LuClapperboard } from "react-icons/lu";

// Turns a YouTube watch / share link into its embed address
const embedUrl = (url = "") => {
  const id = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : "";
};

// Video tutorial tile at the top of the price card. Opens the course's preview video in a popup.
const CoursePreview = ({ course, bn }) => {
  const [isOpen, setIsOpen] = useState(false);
  const video = embedUrl(course.previewVideo);
  const recordedCourse = String(course.type || "").toLowerCase() === "recorded";

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="group relative block aspect-video w-full overflow-hidden bg-[#061b1b] text-left">
        <img src={course.image} alt={course.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />

        {/* Play button */}
        <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#EA580C]/50" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#EA580C] text-xl text-white shadow-xl transition-transform group-hover:scale-110">
            <FaPlay className="ml-1" />
          </span>
        </span>

        <span className="absolute bottom-3 left-4 right-4 text-white">
          <span className="block text-sm font-bold">{bn ? "ভিডিও টিউটোরিয়াল দেখুন" : "Watch the video tutorial"}</span>
          {course.roadmap?.length > 0 && (
            <span className="block text-xs text-white/80">
              {recordedCourse ? (bn ? "কোর্সের প্রথম ক্লাসের একটু ঝলক" : "A first look at the course") : bn ? "ভিডিও বানানো থেকে আয় পর্যন্ত পুরো প্রসেস" : "Full process: from first video to earning"}
            </span>
          )}
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={course.title}
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-md bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-3">
                <p className="truncate font-bold text-gray-900">{course.title}</p>
                <button type="button" onClick={() => setIsOpen(false)} aria-label="Close" className="text-xl text-gray-500 transition-colors hover:text-[#EA580C]">
                  <LuX aria-hidden="true" />
                </button>
              </div>

              {video ? (
                <iframe src={video} title={course.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="aspect-video w-full border-0" />
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-[#061b1b] px-6 text-center text-white">
                  <LuClapperboard aria-hidden="true" className="text-5xl text-[#EA580C]" />
                  <p className="text-lg font-bold">{bn ? "ভিডিও শীঘ্রই আসছে" : "The video is coming soon"}</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CoursePreview;
