"use client";

import { useEffect, useRef, useState } from "react";
import { LuVolume2, LuX } from "react-icons/lu";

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
      {/* The film is tall (4:5): it sits in the middle over a soft blurred copy of its cover */}
      <span aria-hidden="true" className="absolute inset-0 scale-110 bg-cover bg-center blur-xl" style={{ backgroundImage: "url(/videos/ai-cartoon-intro-poster.webp)" }} />
      <div
        className={
          floating
            ? "fixed bottom-4 right-3 z-40 aspect-[4/5] w-36 overflow-hidden rounded-md border-2 border-white bg-black shadow-2xl sm:w-44 md:bottom-6 md:right-6 md:w-52"
            : "absolute inset-0"
        }
      >
      <video
        ref={ref}
        src="/videos/ai-cartoon-intro.mp4"
        poster="/videos/ai-cartoon-intro-poster.webp"
        loop
        playsInline
        controls
        preload="auto"
        aria-label={label}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        className="absolute inset-0 h-full w-full object-contain"
      />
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
