"use client";

import { useEffect, useRef, useState } from "react";
import { LuVolume2, LuX } from "react-icons/lu";

const FILM = "/videos/ai-course-intro";
const PHONE = "(max-width: 767px)";

// The hero film plays with sound. Browsers only allow sound after the visitor touches the page,
// so it starts muted if it must and turns the sound on at the first tap, click or key press anywhere.
// Once the visitor scrolls past it, the same film floats in a small box with a close button.
const IntroVideo = ({ label, soundOn, closeLabel }) => {
  const ref = useRef(null);
  const spot = useRef(null);
  const [muted, setMuted] = useState(true);
  const [floating, setFloating] = useState(false);
  const [closed, setClosed] = useState(false);

  // Float while the hero video spot is scrolled above the screen
  useEffect(() => {
    if (closed) return;
    const check = () => {
      const box = spot.current?.getBoundingClientRect();
      if (box) setFloating(box.bottom < 0);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [closed]);

  const close = () => {
    setClosed(true);
    setFloating(false);
    ref.current?.pause();
  };

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.poster = window.matchMedia(PHONE).matches ? `${FILM}-square-poster.webp` : `${FILM}-poster.webp`;
    // Sound needs a touch on the page first; once there has been one, turn it on and keep playing
    const unmute = () => {
      video.muted = false;
      setMuted(false);
      video.play().catch(() => {});
    };
    // Try with sound first; browsers that refuse get the film muted until the first touch
    video.muted = false;
    video.play().then(
      () => setMuted(false),
      () => {
        video.muted = true;
        setMuted(true);
        video.play().catch(() => {});
      },
    );
    const events = ["pointerdown", "keydown", "touchend"];
    events.forEach((type) => window.addEventListener(type, unmute, { once: true, passive: true }));
    return () => events.forEach((type) => window.removeEventListener(type, unmute));
  }, []);

  return (
    <>
      <span ref={spot} aria-hidden="true" className="absolute inset-0" />
      {/* Phones get the square film, in the middle over a soft blurred copy of its cover. Wider screens get the 16:9 one, which fills the box. */}
      <span aria-hidden="true" className="absolute inset-0 scale-110 bg-[url(/videos/ai-course-intro-square-poster.webp)] bg-cover bg-center blur-xl md:bg-[url(/videos/ai-course-intro-poster.webp)]" />
      <div
        className={
          floating
            ? "fixed bottom-4 right-3 z-40 aspect-square w-36 overflow-hidden rounded-md border-2 border-white bg-black shadow-2xl sm:w-44 md:bottom-6 md:right-6 md:aspect-video md:w-72"
            : "absolute inset-0"
        }
      >
      <video
        ref={ref}
        loop
        playsInline
        controls
        preload="auto"
        aria-label={label}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        className="absolute inset-0 h-full w-full object-contain"
      >
        <source src={`${FILM}-square.mp4`} type="video/mp4" media={PHONE} />
        <source src={`${FILM}.mp4`} type="video/mp4" />
      </video>
      {floating && (
        <button
          type="button"
          onClick={close}
          aria-label={closeLabel}
          className="absolute right-1.5 top-1.5 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/70 text-base text-white shadow-lg hover:bg-black"
        >
          <LuX aria-hidden="true" />
        </button>
      )}
      {muted && (
        <button
          type="button"
          onClick={() => {
            ref.current.muted = false;
            ref.current.play().catch(() => {});
          }}
          className={`absolute left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/70 font-medium text-white shadow-lg ${
            floating ? "bottom-12 px-2.5 py-1 text-xs" : "top-3 px-3 py-1.5 text-sm"
          }`}
        >
          <LuVolume2 aria-hidden="true" /> {soundOn}
        </button>
      )}
      </div>
    </>
  );
};

export default IntroVideo;
