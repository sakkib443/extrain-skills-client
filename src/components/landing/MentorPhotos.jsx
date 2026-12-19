"use client";

import { useEffect, useRef, useState } from "react";
import { LuChevronLeft, LuChevronRight, LuX } from "react-icons/lu";

const FOLDER = "/images/mentor-gallery";
// Slightly uneven on purpose, like photos laid on a table: size, tilt and height differ
const SCATTER = [
  "w-[31%] sm:w-[16.5%] -rotate-2 translate-y-0.5",
  "w-[30%] sm:w-[15.5%] rotate-1 -translate-y-1",
  "w-[32%] sm:w-[17%] -rotate-1 translate-y-1",
  "w-[30%] sm:w-[15.5%] rotate-2 -translate-y-0.5",
  "w-[32%] sm:w-[17%] -rotate-1 translate-y-1",
  "w-[31%] sm:w-[16%] rotate-[1.5deg] -translate-y-1",
];
const ROUND = "flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl text-gray-900 shadow-lg transition-colors hover:bg-[#EA580C] hover:text-white";

// Small scattered photos; a click opens one large, with close, previous and next
const MentorPhotos = ({ photos, words }) => {
  const dialog = useRef(null);
  const [open, setOpen] = useState(null);
  const move = (by) => setOpen((i) => (i + by + photos.length) % photos.length);

  useEffect(() => {
    if (open !== null && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  return (
    <>
      <ul className="flex flex-wrap items-center justify-center gap-x-1 gap-y-3 py-3 sm:flex-nowrap sm:gap-x-0">
        {photos.map(([name, alt], i) => (
          <li key={name} className={`relative transition-transform duration-300 hover:z-10 hover:!rotate-0 hover:scale-110 ${SCATTER[i % SCATTER.length]}`}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`${words.open}: ${alt}`} className="block w-full cursor-zoom-in rounded-sm border-[3px] border-white bg-white shadow-[0_6px_18px_rgba(15,23,42,0.25)] sm:border-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${FOLDER}/${name}-small.webp`} alt={alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>

      {/* A native dialog keeps the keyboard inside and closes on Esc */}
      <dialog
        ref={dialog}
        aria-label={words.gallery}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
        className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/80"
      >
        {open !== null && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${FOLDER}/${photos[open][0]}.webp`} alt={photos[open][1]} className="max-h-[80svh] max-w-[92vw] rounded-md border-4 border-white bg-white object-contain" />
            <button type="button" onClick={() => dialog.current.close()} aria-label={words.close} className={`absolute -top-14 right-0 ${ROUND}`}>
              <LuX aria-hidden="true" />
            </button>
            <button type="button" onClick={() => move(-1)} aria-label={words.previous} className={`absolute left-2 top-1/2 -translate-y-1/2 ${ROUND}`}>
              <LuChevronLeft aria-hidden="true" />
            </button>
            <button type="button" onClick={() => move(1)} aria-label={words.next} className={`absolute right-2 top-1/2 -translate-y-1/2 ${ROUND}`}>
              <LuChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
};

export default MentorPhotos;
