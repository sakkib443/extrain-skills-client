"use client";

import { useEffect, useRef, useState } from "react";
import { LuVolume2 } from "react-icons/lu";

// The hero film plays with sound. Browsers only allow sound after the visitor touches the page,
// so it starts muted if it must and turns the sound on at the first tap, click or key press anywhere.
const IntroVideo = ({ label, soundOn }) => {
  const ref = useRef(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // Sound needs a touch on the page first; once there has been one, turn it on and keep playing
    const unmute = () => {
      video.muted = false;
      setMuted(false);
      video.play().catch(() => {});
    };
    video.muted = true;
    video.play().catch(() => {});
    if (navigator.userActivation?.hasBeenActive) unmute();
    const events = ["pointerdown", "keydown", "touchend"];
    events.forEach((type) => window.addEventListener(type, unmute, { once: true, passive: true }));
    return () => events.forEach((type) => window.removeEventListener(type, unmute));
  }, []);

  return (
    <>
      {/* The film is tall (4:5): it sits in the middle over a soft blurred copy of its cover */}
      <span aria-hidden="true" className="absolute inset-0 scale-110 bg-cover bg-center blur-xl" style={{ backgroundImage: "url(/videos/ai-cartoon-intro-poster.webp)" }} />
      <video
        ref={ref}
        src="/videos/ai-cartoon-intro.mp4"
        poster="/videos/ai-cartoon-intro-poster.webp"
        muted
        autoPlay
        loop
        playsInline
        controls
        preload="auto"
        aria-label={label}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        className="absolute inset-0 h-full w-full object-contain"
      />
      {muted && (
        <button
          type="button"
          onClick={() => {
            ref.current.muted = false;
            ref.current.play().catch(() => {});
          }}
          className="absolute left-1/2 top-3 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-sm font-medium text-white shadow-lg"
        >
          <LuVolume2 aria-hidden="true" /> {soundOn}
        </button>
      )}
    </>
  );
};

export default IntroVideo;
