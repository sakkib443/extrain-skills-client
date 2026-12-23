"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiMaximize, FiMinimize } from "react-icons/fi";
import { fileLink, isUpload } from "@/components/materials/folders";

const SERVER = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
const SPOTS = ["left-[6%] top-[8%]", "right-[6%] top-[14%]", "left-[30%] top-[45%]", "right-[8%] bottom-[22%]", "left-[8%] bottom-[18%]"];

// Who is watching, written over the video so a screen recording shows whose account it came from
const viewerName = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const name = user.name || [user.firstName, user.lastName].filter(Boolean).join(" ");
    return [name, user.phone || user.email].filter(Boolean).join(" · ");
  } catch {
    return "";
  }
};

// Our own uploaded videos (class recordings, lesson videos) play here and cannot be saved:
// the server gives a pass for a few hours to the students of the course only, sends the video in small pieces and never
// as a download, and this player has no download or picture-in-picture, no right-click menu, and the viewer's name moving over it.
// A video from another site (a plain link) plays as it is.
export default function ProtectedVideo({ url, ref, className = "", onEnded, autoPlay }) {
  const own = isUpload(url);
  const box = useRef(null);
  const video = useRef(null);
  const [src, setSrc] = useState(own ? "" : fileLink(url));
  const [problem, setProblem] = useState("");
  const [name, setName] = useState("");
  const [spot, setSpot] = useState(0);
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(false);
  const resumeAt = useRef(0);
  const retried = useRef(0);
  const keepPlaying = useRef(false);

  const setVideo = useCallback((node) => {
    video.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }, [ref]);

  const getPass = useCallback(async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${SERVER}/api/uploads/watch?url=${encodeURIComponent(url)}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.data?.url) throw new Error(body.message || "This video could not be opened");
    return SERVER + body.data.url;
  }, [url]);

  // Things only the browser knows, read once it has opened the page
  useEffect(() => {
    let live = true;
    Promise.resolve().then(() => {
      if (!live) return;
      setName(viewerName());
      setCanFull(Boolean(document.fullscreenEnabled));
    });
    // The page may already have asked for a second to start from (where the student stopped last time): keep it
    const start = (link) => {
      if (!live) return;
      resumeAt.current = video.current?.currentTime || 0;
      setSrc(link);
    };
    if (own) getPass().then(start, (error) => live && setProblem(error.message));
    return () => { live = false; };
  }, [own, getPass]);

  useEffect(() => {
    const timer = setInterval(() => setSpot((n) => (n + 1) % SPOTS.length), 7000);
    const onFull = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", onFull);
    return () => { clearInterval(timer); document.removeEventListener("fullscreenchange", onFull); };
  }, []);

  // The pass ran out while watching: get a new one and go on from the same second
  const onError = async () => {
    if (!own || retried.current > 2) return setProblem("This video could not be played. Refresh the page.");
    retried.current += 1;
    resumeAt.current = video.current?.currentTime || 0;
    keepPlaying.current = true;
    try {
      setSrc(await getPass());
    } catch (error) {
      setProblem(error.message);
    }
  };

  // Full screen holds the name too, so it is the box that goes full screen, not the video alone
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())?.catch?.(() => {});

  return (
    <div ref={box} className={`relative select-none overflow-hidden bg-black ${className}`} onContextMenu={(e) => e.preventDefault()}>
      {/* The video is there from the start, so the page can follow it (progress, where to start) while the pass comes */}
      <video
        ref={setVideo}
        key={own ? url : src}
        src={src || undefined}
        controls
        autoPlay={autoPlay}
        playsInline
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onDoubleClick={canFull ? toggleFull : undefined}
        onLoadedMetadata={(e) => {
          if (resumeAt.current) {
            e.currentTarget.currentTime = resumeAt.current;
            if (keepPlaying.current) e.currentTarget.play().catch(() => {});
          }
          resumeAt.current = 0;
          keepPlaying.current = false;
        }}
        onPlaying={() => { retried.current = 0; }}
        onError={onError}
        onEnded={onEnded}
        className="h-full w-full"
      />
      {problem ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black p-6 text-center text-sm text-slate-200">{problem}</div>
      ) : !src && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" /></div>
      )}
      {name && !problem && (
        <span aria-hidden="true" className={`pointer-events-none absolute z-10 max-w-[70%] truncate rounded bg-black/25 px-2 py-0.5 text-[11px] font-medium text-white/60 transition-all duration-1000 sm:text-[13px] ${SPOTS[spot]}`}>
          {name}
        </span>
      )}
      {canFull && src && !problem && (
        <button type="button" onClick={toggleFull} aria-label={full ? "Exit full screen" : "Full screen"} className="absolute right-2 top-2 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded bg-black/55 text-white hover:bg-black/75">
          {full ? <FiMinimize size={15} /> : <FiMaximize size={15} />}
        </button>
      )}
    </div>
  );
}
