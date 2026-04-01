"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import API_BASE_URL from "@/config/api";
import { LuMic, LuMicOff, LuVolume2 } from "react-icons/lu";

// Auth
const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";
const authHeaders = () => {
  const token = getToken();
  const h = { "Content-Type": "application/json" };
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
};

// Navigation map
const NAV_MAP = [
  { words: ["কোর্স", "courses", "কোর্স পেজ", "course page"], path: "/courses", bn: "কোর্স পেজে নিয়ে যাচ্ছি!", en: "Going to courses!" },
  { words: ["ইভেন্ট", "সেমিনার", "events", "seminar"], path: "/events", bn: "ইভেন্ট পেজে যাচ্ছি!", en: "Going to events!" },
  { words: ["about", "আমাদের সম্পর্কে", "অ্যাবাউট"], path: "/about", bn: "অ্যাবাউট পেজে যাচ্ছি!", en: "Going to about!" },
  { words: ["contact", "যোগাযোগ", "কন্টাক্ট"], path: "/contact", bn: "যোগাযোগ পেজে যাচ্ছি!", en: "Going to contact!" },
  { words: ["mentor", "মেন্টর"], path: "/mentors", bn: "মেন্টর পেজে যাচ্ছি!", en: "Going to mentors!" },
  { words: ["হোম", "home", "হোম পেজ"], path: "/", bn: "হোম পেজে যাচ্ছি!", en: "Going home!" },
  { words: ["ব্লগ", "blog"], path: "/blogs", bn: "ব্লগে যাচ্ছি!", en: "Going to blog!" },
  { words: ["login", "লগইন", "সাইন ইন", "sign in"], path: "/auth/signin", bn: "লগইন পেজে নিয়ে যাচ্ছি!", en: "Going to login!" },
  { words: ["signup", "রেজিস্টার", "সাইন আপ", "register"], path: "/auth/signup", bn: "রেজিস্টার পেজে যাচ্ছি!", en: "Going to signup!" },
  { words: ["dashboard", "ড্যাশবোর্ড"], path: "/dashboard", bn: "ড্যাশবোর্ডে যাচ্ছি!", en: "Going to dashboard!" },
  { words: ["certificate", "সার্টিফিকেট"], path: "/verify-certificate", bn: "সার্টিফিকেট পেজে যাচ্ছি!", en: "Going to certificates!" },
  { words: ["success", "সাক্সেস স্টোরি"], path: "/success-story", bn: "সাক্সেস স্টোরি দেখাচ্ছি!", en: "Showing success stories!" },
];

const VoiceAssistant = () => {
  const [active, setActive] = useState(false);       // widget active
  const [phase, setPhase] = useState("idle");          // idle | listening | thinking | speaking
  const [liveText, setLiveText] = useState("");        // interim transcript
  const [statusMsg, setStatusMsg] = useState("");      // brief status label
  const historyRef = useRef([]);
  const recognitionRef = useRef(null);
  const router = useRouter();
  const { language } = useLanguage();

  // Load voices
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    };
  }, []);

  // Detect Bengali
  const isBengali = (text) => /[\u0980-\u09FF]/.test(text);

  // Text-to-Speech
  const speak = useCallback((text, onDone) => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      onDone?.();
      return;
    }
    window.speechSynthesis.cancel();

    const clean = text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/[•›\-#]/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\n+/g, ". ")
      .replace(/[^\u0000-\u007F\u0980-\u09FF\s.,!?;:'"()]/g, "") // Keep Bengali + ASCII
      .trim();

    if (!clean) { onDone?.(); return; }

    const utter = new SpeechSynthesisUtterance(clean);
    const bn = isBengali(clean);
    utter.lang = bn ? "bn-BD" : "en-US";
    utter.rate = 1.0;
    utter.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const target = bn ? "bn" : "en";
    const v = voices.find((x) => x.lang.startsWith(target) && x.localService) || voices.find((x) => x.lang.startsWith(target));
    if (v) utter.voice = v;

    utter.onstart = () => setPhase("speaking");
    utter.onend = () => { setPhase("idle"); onDone?.(); };
    utter.onerror = () => { setPhase("idle"); onDone?.(); };
    window.speechSynthesis.speak(utter);
  }, []);

  // Check navigation
  const checkNav = (text) => {
    const lower = text.toLowerCase();
    const navIntents = ["যাও", "নিয়ে যাও", "go to", "open", "ওপেন", "দেখাও", "show", "navigate", "চলো", "নিয়ে"];
    if (!navIntents.some((p) => lower.includes(p))) return null;
    for (const cmd of NAV_MAP) {
      if (cmd.words.some((w) => lower.includes(w.toLowerCase()))) return cmd;
    }
    return null;
  };

  // Send to AI
  const askAI = async (text) => {
    setPhase("thinking");
    setStatusMsg(isBengali(text) ? "ভাবছি..." : "Thinking...");

    try {
      const history = [...historyRef.current, { role: "user", content: text }];
      const res = await fetch(`${API_BASE_URL}/chatbot/message`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json();
      const reply = data.success ? data.data.message : (isBengali(text) ? "দুঃখিত, সমস্যা হয়েছে।" : "Sorry, something went wrong.");

      historyRef.current = [...history, { role: "assistant", content: reply }];
      if (historyRef.current.length > 20) historyRef.current = historyRef.current.slice(-20);

      setStatusMsg(isBengali(reply) ? "বলছি..." : "Speaking...");
      speak(reply, () => {
        setStatusMsg("");
        // Auto-listen again
        setTimeout(() => { if (active) listen(); }, 600);
      });
    } catch {
      const err = isBengali(text) ? "কানেকশন সমস্যা!" : "Connection error!";
      setStatusMsg(err);
      speak(err, () => setStatusMsg(""));
    }
  };

  // Start listening
  const listen = useCallback(() => {
    if (typeof window === "undefined") return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("আপনার ব্রাউজার ভয়েস সাপোর্ট করে না। Chrome ব্যবহার করুন।");
      return;
    }

    window.speechSynthesis?.cancel();
    const rec = new SR();
    rec.lang = language === "bn" ? "bn-BD" : "en-US";
    rec.interimResults = true;
    rec.continuous = false;

    rec.onstart = () => {
      setPhase("listening");
      setLiveText("");
      setStatusMsg(language === "bn" ? "শুনছি..." : "Listening...");
    };

    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join("");
      setLiveText(text);

      if (e.results[0].isFinal) {
        setLiveText("");
        // Navigation check
        const nav = checkNav(text);
        if (nav) {
          const msg = isBengali(text) ? nav.bn : nav.en;
          setStatusMsg(msg);
          speak(msg, () => {
            router.push(nav.path);
            setStatusMsg("");
          });
          return;
        }
        // AI query
        askAI(text);
      }
    };

    rec.onerror = (e) => {
      if (e.error !== "no-speech") console.warn("Voice error:", e.error);
      setPhase("idle");
      setStatusMsg("");
    };
    rec.onend = () => {
      // Only reset if we were listening (not if thinking/speaking took over)
      setPhase((prev) => (prev === "listening" ? "idle" : prev));
    };

    recognitionRef.current = rec;
    rec.start();
  }, [language, speak, router, active]);

  // Toggle assistant
  const toggle = () => {
    if (active) {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
      setActive(false);
      setPhase("idle");
      setStatusMsg("");
      setLiveText("");
    } else {
      setActive(true);
      // Greet & listen
      const greet = language === "bn"
        ? "আস্‌সালামু আলাইকুম! বলুন, কিভাবে সাহায্য করব?"
        : "Hello! How can I help you?";
      setStatusMsg(language === "bn" ? "বলছি..." : "Speaking...");
      speak(greet, () => {
        setStatusMsg("");
        listen();
      });
    }
  };

  // Tap mic to re-listen
  const tapMic = () => {
    if (phase === "listening") {
      recognitionRef.current?.stop();
      setPhase("idle");
      setStatusMsg("");
    } else if (phase === "idle" && active) {
      listen();
    } else if (phase === "speaking") {
      window.speechSynthesis?.cancel();
      setPhase("idle");
      setStatusMsg("");
      listen();
    }
  };

  return (
    <>
      {/* ─── Floating Voice Widget ─── */}
      <div className={`va-widget ${active ? "va-widget-active" : ""}`}>
        {/* Status bubble (only when active) */}
        {active && (statusMsg || liveText) && (
          <div className={`va-bubble va-bubble-${phase}`}>
            <p className="va-bubble-text">
              {liveText || statusMsg}
            </p>
          </div>
        )}

        {/* Mic button */}
        <button
          className={`va-btn va-btn-${active ? phase : "off"}`}
          onClick={active ? tapMic : toggle}
          onDoubleClick={active ? toggle : undefined}
          title={active ? (language === "bn" ? "ডাবল ক্লিক করে বন্ধ করুন" : "Double-click to close") : (language === "bn" ? "ভয়েস অ্যাসিস্ট্যান্ট" : "Voice Assistant")}
        >
          {phase === "speaking" ? (
            <LuVolume2 size={20} className="va-icon-pulse" />
          ) : phase === "listening" ? (
            <LuMic size={20} className="va-icon-pulse" />
          ) : active ? (
            <LuMic size={20} />
          ) : (
            <LuMic size={18} />
          )}

          {/* Pulse rings when active */}
          {active && phase === "listening" && (
            <>
              <span className="va-ring va-ring-1" />
              <span className="va-ring va-ring-2" />
            </>
          )}
        </button>
      </div>

      <style jsx>{`
        .va-widget {
          position: fixed;
          bottom: 96px;
          right: 28px;
          z-index: 9998;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
        }

        /* ─── Status Bubble ─── */
        .va-bubble {
          background: #1e1e2e;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px 16px 4px 16px;
          padding: 8px 14px;
          max-width: 220px;
          animation: bubbleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        }
        .va-bubble-listening {
          border-color: rgba(239, 68, 68, 0.3);
          box-shadow: 0 4px 20px rgba(239, 68, 68, 0.15);
        }
        .va-bubble-thinking {
          border-color: rgba(245, 158, 11, 0.3);
        }
        .va-bubble-speaking {
          border-color: rgba(16, 185, 129, 0.3);
          box-shadow: 0 4px 20px rgba(16, 185, 129, 0.15);
        }
        .va-bubble-text {
          color: rgba(255,255,255,0.85);
          font-size: 12px;
          line-height: 1.4;
          margin: 0;
          font-family: 'Hind Siliguri', 'Work Sans', sans-serif;
        }
        @keyframes bubbleIn {
          from { transform: scale(0.8) translateY(8px); opacity: 0; }
          to { transform: scale(1) translateY(0); opacity: 1; }
        }

        /* ─── Mic Button ─── */
        .va-btn {
          position: relative;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          color: white;
        }

        /* Off state */
        .va-btn-off {
          background: linear-gradient(135deg, #667eea, #764ba2);
          box-shadow: 0 3px 14px rgba(102, 126, 234, 0.35);
        }
        .va-btn-off:hover {
          transform: scale(1.08);
          box-shadow: 0 5px 20px rgba(102, 126, 234, 0.5);
        }

        /* Idle (active but not doing anything) */
        .va-btn-idle {
          background: linear-gradient(135deg, #667eea, #764ba2);
          box-shadow: 0 3px 14px rgba(102, 126, 234, 0.35);
          animation: gentleBounce 2s ease-in-out infinite;
        }

        /* Listening */
        .va-btn-listening {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          box-shadow: 0 3px 14px rgba(239, 68, 68, 0.4);
          animation: gentleBounce 1s ease-in-out infinite;
        }

        /* Thinking */
        .va-btn-thinking {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          box-shadow: 0 3px 14px rgba(245, 158, 11, 0.4);
          animation: spinPulse 1.5s ease-in-out infinite;
        }

        /* Speaking */
        .va-btn-speaking {
          background: linear-gradient(135deg, #10b981, #059669);
          box-shadow: 0 3px 14px rgba(16, 185, 129, 0.4);
          animation: gentleBounce 0.8s ease-in-out infinite;
        }

        @keyframes gentleBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes spinPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }

        /* Pulse icon */
        .va-icon-pulse {
          animation: iconPulse 1s ease-in-out infinite;
        }
        @keyframes iconPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        /* Pulse rings */
        .va-ring {
          position: absolute;
          border-radius: 50%;
          border: 2px solid rgba(239, 68, 68, 0.4);
          pointer-events: none;
        }
        .va-ring-1 {
          inset: -6px;
          animation: ringExpand 1.5s ease-out infinite;
        }
        .va-ring-2 {
          inset: -6px;
          animation: ringExpand 1.5s ease-out infinite 0.5s;
        }
        @keyframes ringExpand {
          0% { transform: scale(0.9); opacity: 0.7; }
          100% { transform: scale(1.6); opacity: 0; }
        }

        @media (max-width: 480px) {
          .va-widget { bottom: 88px; right: 18px; }
          .va-bubble { max-width: 180px; }
        }
      `}</style>
    </>
  );
};

export default VoiceAssistant;
