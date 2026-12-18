"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiMaximize, FiMinimize, FiPause, FiPlay, FiRotateCcw, FiSkipForward, FiVolume2, FiVolumeX } from "react-icons/fi";

// A YouTube video shown inside our own player: no YouTube title, logo, share button, suggestions or
// right-click menu. The video itself still streams from YouTube; only what is drawn around it is ours.

let apiPromise;
const loadApi = () => {
  if (typeof window === "undefined") return Promise.reject();
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        resolve(window.YT);
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    });
  }
  return apiPromise;
};

const clock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`;
};

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

// YouTube's own quality names -> what a student reads
const QUALITY = {
  highres: "4320p", hd2880: "2880p", hd2160: "2160p (4K)", hd1440: "1440p", hd1080: "1080p HD", hd720: "720p HD",
  large: "480p", medium: "360p", small: "240p", tiny: "144p",
};

export default function YouTubePlayer({ videoId, title, startAt = 0, onProgress, onNext, allowSkip = true }) {
  const box = useRef(null);
  const mount = useRef(null);
  const player = useRef(null);
  const timer = useRef(null);
  const lastSaved = useRef(0);
  const furthest = useRef(startAt);
  const finishedSent = useRef(false);
  const report = useRef(onProgress);
  report.current = onProgress;

  const [ready, setReady] = useState(false);
  const [state, setState] = useState("idle"); // idle | playing | paused | buffering | ended
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [levels, setLevels] = useState([]); // qualities this video offers
  const [quality, setQuality] = useState("auto"); // what the student picked
  const [playing720, setPlaying] = useState(""); // what is playing now
  const [qualityOpen, setQualityOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [poster, setPoster] = useState(`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`);

  const send = useCallback((force) => {
    const p = player.current;
    if (!p?.getDuration) return;
    const duration = p.getDuration();
    const at = p.getCurrentTime();
    if (!duration) return;
    const now = Date.now();
    if (!force && now - lastSaved.current < 15000) return;
    lastSaved.current = now;
    report.current?.(Math.min(100, Math.round((at / duration) * 100)), Math.round(at));
  }, []);

  useEffect(() => {
    let dead = false;
    loadApi().then((YT) => {
      if (dead || !mount.current) return;
      player.current = new YT.Player(mount.current, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: { controls: 0, rel: 0, modestbranding: 1, disablekb: 1, fs: 0, iv_load_policy: 3, cc_load_policy: 0, playsinline: 1, origin: window.location.origin },
        events: {
          onReady: (e) => {
            setLength(e.target.getDuration());
            setReady(true);
            if (startAt > 5) e.target.seekTo(startAt, true);
          },
          onPlaybackQualityChange: (e) => setPlaying(e.data),
          onStateChange: (e) => {
            const S = YT.PlayerState;
            if (e.data === S.PLAYING) {
              setState("playing");
              setStarted(true);
              const offered = (e.target.getAvailableQualityLevels?.() || []).filter((q) => QUALITY[q]);
              if (offered.length) setLevels(offered);
              setPlaying(e.target.getPlaybackQuality?.() || "");
            }
            else if (e.data === S.PAUSED) { setState("paused"); send(true); }
            else if (e.data === S.BUFFERING) setState("buffering");
            else if (e.data === S.ENDED) { setState("ended"); send(true); }
            if (!length) setLength(e.target.getDuration());
          },
        },
      });
    });
    return () => {
      dead = true;
      clearInterval(timer.current);
      try { player.current?.destroy(); } catch { }
      player.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  // Clock and progress while it plays
  useEffect(() => {
    clearInterval(timer.current);
    if (state !== "playing") return;
    timer.current = setInterval(() => {
      const p = player.current;
      if (!p?.getCurrentTime) return;
      const at = p.getCurrentTime();
      setTime(at);
      // The furthest point really watched: a lesson that is not finished cannot be skipped ahead
      if (at > furthest.current && at - furthest.current < 3) furthest.current = at;
      if (!finishedSent.current && p.getDuration() && at / p.getDuration() >= 0.9) {
        finishedSent.current = true;
        send(true);
      } else send(false);
    }, 300);
    return () => clearInterval(timer.current);
  }, [state, send]);

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggle = () => {
    const p = player.current;
    if (!p || !ready) return;
    setSpeedOpen(false);
    setQualityOpen(false);
    if (state === "playing" || state === "buffering") p.pauseVideo();
    else {
      if (state === "ended") p.seekTo(0, true);
      p.playVideo();
    }
  };
  const seek = (to) => {
    const p = player.current;
    if (!p || !ready) return;
    let next = Math.min(Math.max(0, to), length || to);
    if (!allowSkip && next > furthest.current + 2) next = furthest.current;
    p.seekTo(next, true);
    setTime(next);
  };
  const mute = () => {
    const p = player.current;
    if (!p) return;
    if (p.isMuted()) { p.unMute(); setMuted(false); } else { p.mute(); setMuted(true); }
  };
  const pick = (rate) => {
    player.current?.setPlaybackRate(rate);
    setSpeed(rate);
    setSpeedOpen(false);
  };
  // YouTube treats this as a request: it keeps the pick when the connection allows it
  const pickQuality = (q) => {
    const p = player.current;
    if (!p) return;
    const at = p.getCurrentTime();
    if (q === "auto") {
      p.setPlaybackQualityRange?.("tiny", "highres");
      p.setPlaybackQuality("default");
    } else {
      p.setPlaybackQualityRange?.(q, q);
      p.setPlaybackQuality(q);
    }
    p.seekTo(at, true); // the video reloads at the new quality from the same second
    setQuality(q);
    setQualityOpen(false);
  };
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else box.current?.requestFullscreen?.();
  };

  const onKey = (e) => {
    if (e.target.tagName === "INPUT") return;
    const keys = {
      " ": toggle, k: toggle, ArrowRight: () => seek(time + 5), ArrowLeft: () => seek(time - 5), f: fullscreen, m: mute,
    };
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
  };

  const playing = state === "playing" || state === "buffering";
  const percent = length ? (time / length) * 100 : 0;

  return (
    <div
      ref={box}
      tabIndex={0}
      onKeyDown={onKey}
      aria-label={title}
      className={`group relative w-full select-none overflow-hidden bg-black outline-none ${full ? "h-full" : "aspect-video"}`}
    >
      {/* The video is drawn taller than the frame and pushed up, so YouTube's own title bar and bottom strip fall outside the visible area */}
      <div className="pointer-events-none absolute left-0 w-full" style={{ top: "-15%", height: "130%" }}>
        <div ref={mount} className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />
      </div>

      {/* Our cover: catches every click, so YouTube's own buttons and menus never appear */}
      <div className="absolute inset-0 z-10 cursor-pointer" onClick={toggle} onContextMenu={(e) => e.preventDefault()} />

      {/* Poster before the first play */}
      {!started && (
        <div className="pointer-events-none absolute inset-0 z-10 bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt="" onError={() => setPoster(`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`)} className="h-full w-full object-cover opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
        </div>
      )}

      {/* Big play button */}
      {(!playing || !started) && state !== "ended" && (
        <button
          type="button"
          onClick={toggle}
          aria-label="Play"
          className="absolute left-1/2 top-1/2 z-20 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#EA580C] text-white shadow-2xl shadow-black/40 ring-8 ring-white/20 transition hover:scale-105 hover:bg-[#C2410C]"
        >
          {ready ? <FiPlay size={30} className="ml-1" /> : <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-white/40 border-t-white" />}
        </button>
      )}

      {state === "buffering" && started && (
        <span className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-12 w-12 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-4 border-white/30 border-t-white" />
      )}

      {/* End of the lesson: ours, so YouTube's suggestions never show */}
      {state === "ended" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-slate-900/95 px-4 text-center text-white">
          <p className="text-lg font-bold sm:text-xl">Lesson finished</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={toggle} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold transition hover:bg-white/10">
              <FiRotateCcw /> Watch again
            </button>
            {onNext && (
              <button type="button" onClick={onNext} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3 text-sm font-bold shadow-lg transition hover:bg-[#C2410C]">
                Next lesson <FiSkipForward />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2.5 pt-10 transition-opacity duration-200 sm:px-4 ${playing && started ? "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" : "opacity-100"}`}>
        <input
          type="range"
          min="0"
          max={length || 0}
          step="0.1"
          value={time}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Seek"
          style={{ background: `linear-gradient(to right, #EA580C ${percent}%, rgba(255,255,255,0.28) ${percent}%)` }}
          className="mb-2 block h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
        />
        <div className="flex items-center gap-1 text-white sm:gap-2">
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg hover:bg-white/15">
            {playing ? <FiPause size={20} /> : <FiPlay size={20} />}
          </button>
          <button type="button" onClick={mute} aria-label={muted ? "Unmute" : "Mute"} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg hover:bg-white/15">
            {muted ? <FiVolumeX size={19} /> : <FiVolume2 size={19} />}
          </button>
          <span className="ml-1 whitespace-nowrap text-xs font-medium tabular-nums text-white/90">{clock(time)} / {clock(length)}</span>

          <div className="relative ml-auto">
            <button type="button" onClick={() => { setQualityOpen(!qualityOpen); setSpeedOpen(false); }} aria-label="Quality" className="flex h-9 min-w-[56px] cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold hover:bg-white/15">
              {quality === "auto" ? "Auto" : (QUALITY[quality] || quality).replace(/ .*/, "")}
            </button>
            {qualityOpen && (
              <ul className="absolute bottom-11 right-0 min-w-[130px] overflow-hidden rounded-lg bg-slate-900 py-1 shadow-xl ring-1 ring-white/15">
                <li>
                  <button type="button" onClick={() => pickQuality("auto")} className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-1.5 text-left text-xs font-semibold hover:bg-white/10 ${quality === "auto" ? "text-[#fdba74]" : "text-white"}`}>
                    <span>Auto</span>{quality === "auto" && playing720 && <span className="text-[10px] font-medium text-white/60">{(QUALITY[playing720] || "").replace(/ .*/, "")}</span>}
                  </button>
                </li>
                {levels.map((q) => (
                  <li key={q}>
                    <button type="button" onClick={() => pickQuality(q)} className={`block w-full cursor-pointer px-4 py-1.5 text-left text-xs font-semibold hover:bg-white/10 ${q === quality ? "text-[#fdba74]" : "text-white"}`}>
                      {QUALITY[q]}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="relative">
            <button type="button" onClick={() => { setSpeedOpen(!speedOpen); setQualityOpen(false); }} aria-label="Speed" className="flex h-9 min-w-[48px] cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-bold hover:bg-white/15">
              {speed}x
            </button>
            {speedOpen && (
              <ul className="absolute bottom-11 right-0 min-w-[84px] overflow-hidden rounded-lg bg-slate-900 py-1 shadow-xl ring-1 ring-white/15">
                {SPEEDS.map((rate) => (
                  <li key={rate}>
                    <button type="button" onClick={() => pick(rate)} className={`block w-full cursor-pointer px-4 py-1.5 text-left text-xs font-semibold hover:bg-white/10 ${rate === speed ? "text-[#fdba74]" : "text-white"}`}>
                      {rate === 1 ? "Normal" : `${rate}x`}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" onClick={fullscreen} aria-label={full ? "Exit full screen" : "Full screen"} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg hover:bg-white/15">
            {full ? <FiMinimize size={19} /> : <FiMaximize size={19} />}
          </button>
        </div>
      </div>
    </div>
  );
}
