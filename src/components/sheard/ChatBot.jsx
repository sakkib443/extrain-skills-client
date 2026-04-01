"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import API_BASE_URL from "@/config/api";
import {
  LuBot,
  LuSend,
  LuX,
  LuMessageCircle,
  LuSparkles,
  LuExternalLink,
  LuChevronDown,
  LuMinus,
  LuTrash2,
  LuMic,
  LuMicOff,
  LuVolume2,
  LuVolumeX,
} from "react-icons/lu";

// Helper: get auth token
const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";

// Helper: build auth headers
const authHeaders = () => {
  const token = getToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);
  const router = useRouter();
  const chatContainerRef = useRef(null);
  const { language } = useLanguage();

  // Scroll to bottom when messages change
  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, isMinimized]);

  // Load chat history from DB for logged-in users
  const loadHistory = useCallback(async () => {
    if (historyLoaded) return;
    const token = getToken();
    if (!token) {
      setHistoryLoaded(true);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/chatbot/history`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.success && data.data.messages?.length > 0) {
        const loadedMsgs = data.data.messages.map((m) => ({
          role: m.role,
          content: m.content,
          quickReplies: [],
          links: [],
          timestamp: new Date(m.timestamp),
        }));
        setMessages(loadedMsgs);
        setHistoryLoaded(true);
        return true; // history found
      }
    } catch {}
    setHistoryLoaded(true);
    return false;
  }, [historyLoaded]);

  // Clear chat history
  const clearHistory = async () => {
    const token = getToken();
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/chatbot/history`, {
          method: "DELETE",
          headers: authHeaders(),
        });
      } catch {}
    }
    setMessages([]);
    setHistoryLoaded(false);
  };

  // Load welcome message when chat first opens
  const loadWelcome = useCallback(async () => {
    // First try to load history for logged-in users
    const hasHistory = await loadHistory();
    if (hasHistory) return; // history loaded, don't show welcome
    if (messages.length > 0) return;

    setIsTyping(true);
    try {
      const res = await fetch(`${API_BASE_URL}/chatbot/welcome?lang=${language}`);
      const data = await res.json();
      if (data.success) {
        setTimeout(() => {
          setMessages([
            {
              role: "bot",
              content: data.data.message,
              quickReplies: data.data.quickReplies || [],
              links: data.data.links || [],
              timestamp: new Date(),
            },
          ]);
          setIsTyping(false);
        }, 600);
      } else {
        setIsTyping(false);
      }
    } catch {
      setTimeout(() => {
        setMessages([
          {
            role: "bot",
            content:
              language === "bn"
                ? "আসসালামু আলাইকুম! 👋\nআমি বিডি কলিং একাডেমির AI সহকারী।\n\nআমি আপনাকে কোর্স, ভর্তি, ফি, সেমিনার এবং আরও অনেক বিষয়ে সাহায্য করতে পারি!"
                : "Hello! 👋\nI'm BdCalling Academy's AI Assistant.\n\nI can help you with courses, admission, fees, seminars, and much more!",
            quickReplies:
              language === "bn"
                ? ["কোর্স দেখুন", "ভর্তি প্রক্রিয়া", "কোর্সের ফি", "ফ্রি সেমিনার", "যোগাযোগ"]
                : ["View Courses", "Admission Process", "Course Fees", "Free Seminars", "Contact Us"],
            links: [],
            timestamp: new Date(),
          },
        ]);
        setIsTyping(false);
      }, 600);
    }
  }, [language, messages.length, loadHistory]);

  // Send message
  const sendMessage = async (text) => {
    const userMessage = text || inputValue.trim();
    if (!userMessage) return;

    // Add user message
    const newUserMsg = {
      role: "user",
      content: userMessage,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newUserMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      // Build conversation history for AI context
      const history = [...messages, newUserMsg]
        .filter((m) => m.content)
        .map((m) => ({ role: m.role === "bot" ? "assistant" : "user", content: m.content }));

      const res = await fetch(`${API_BASE_URL}/chatbot/message`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ message: userMessage, history }),
      });
      const data = await res.json();

      // Simulate typing delay for natural feel
      const delay = Math.min(Math.max(data.data?.message?.length * 8, 500), 2000);
      setTimeout(() => {
        if (data.success) {
          setMessages((prev) => [
            ...prev,
            {
              role: "bot",
              content: data.data.message,
              quickReplies: data.data.quickReplies || [],
              links: data.data.links || [],
              timestamp: new Date(),
            },
          ]);
          // Auto-speak the response
          speakText(data.data.message);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              role: "bot",
              content:
                language === "bn"
                  ? "দুঃখিত, কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।"
                  : "Sorry, something went wrong. Please try again.",
              quickReplies: [],
              links: [],
              timestamp: new Date(),
            },
          ]);
        }
        setIsTyping(false);
      }, delay);
    } catch {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            content:
              language === "bn"
                ? "⚠️ সংযোগ সমস্যা হচ্ছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন বা কল করুন: +8801335202802"
                : "⚠️ Connection issue. Please try again later or call: +8801335202802",
            quickReplies: [],
            links: [],
            timestamp: new Date(),
          },
        ]);
        setIsTyping(false);
      }, 800);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleQuickReply = (reply) => {
    sendMessage(reply);
  };

  // ─── VOICE ASSISTANT: Navigation Commands ──────
  const NAV_COMMANDS = [
    { patterns: ['কোর্স', 'courses', 'course page', 'কোর্স পেজ', 'কোর্সে যাও', 'go to courses'], path: '/courses' },
    { patterns: ['ইভেন্ট', 'সেমিনার', 'events', 'seminar', 'ইভেন্টে যাও', 'go to events'], path: '/events' },
    { patterns: ['about', 'about us', 'আমাদের সম্পর্কে', 'অ্যাবাউট'], path: '/about' },
    { patterns: ['contact', 'যোগাযোগ', 'কন্টাক্ট', 'go to contact'], path: '/contact' },
    { patterns: ['mentor', 'মেন্টর', 'mentors', 'go to mentors'], path: '/mentors' },
    { patterns: ['home', 'হোম', 'হোম পেজ', 'go home', 'go to home'], path: '/' },
    { patterns: ['blog', 'ব্লগ', 'blogs'], path: '/blogs' },
    { patterns: ['login', 'লগইন', 'sign in'], path: '/auth/signin' },
    { patterns: ['certificate', 'সার্টিফিকেট', 'verify certificate'], path: '/verify-certificate' },
    { patterns: ['success story', 'সাক্সেস স্টোরি'], path: '/success-story' },
  ];

  const detectNavigation = (text) => {
    const lower = text.toLowerCase();
    // Check for navigation intent
    const navPhrases = ['যাও', 'go to', 'নিয়ে যাও', 'open', 'ওপেন', 'দেখাও', 'show', 'navigate', 'visit', 'take me'];
    const hasNavIntent = navPhrases.some(p => lower.includes(p));
    if (!hasNavIntent) return null;
    
    for (const cmd of NAV_COMMANDS) {
      if (cmd.patterns.some(p => lower.includes(p.toLowerCase()))) {
        return cmd.path;
      }
    }
    return null;
  };

  // ─── VOICE ASSISTANT: Text-to-Speech ───────────
  const speakText = useCallback((text) => {
    if (!voiceEnabled || typeof window === 'undefined') return;
    // Cancel any ongoing speech
    window.speechSynthesis?.cancel();
    
    // Clean text for speech (remove markdown, emojis, links)
    const cleanText = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/[•›\-]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\/[a-z\-]+/g, '')
      .replace(/[📚💰📋👨‍🏫📅💼📞📍🏢📧🕐✅🔗⭐🎉😊😄🤣😆🚀👋]/gu, '')
      .replace(/\n+/g, '. ')
      .trim();
    
    if (!cleanText) return;
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Detect language
    const hasBengali = /[\u0980-\u09FF]/.test(cleanText);
    utterance.lang = hasBengali ? 'bn-BD' : 'en-US';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 0.9;
    
    // Try to find a good voice
    const voices = window.speechSynthesis?.getVoices() || [];
    const targetLang = hasBengali ? 'bn' : 'en';
    const voice = voices.find(v => v.lang.startsWith(targetLang) && v.localService) 
      || voices.find(v => v.lang.startsWith(targetLang));
    if (voice) utterance.voice = voice;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    synthRef.current = utterance;
    window.speechSynthesis?.speak(utterance);
  }, [voiceEnabled]);

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  // ─── VOICE ASSISTANT: Speech Recognition ───────
  const startListening = () => {
    if (typeof window === 'undefined') return;
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(language === 'bn' ? 'আপনার ব্রাউজার Voice সাপোর্ট করে না। Chrome ব্যবহার করুন।' : 'Your browser does not support voice. Please use Chrome.');
      return;
    }
    
    // Stop any ongoing speech
    stopSpeaking();
    
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'bn' ? 'bn-BD' : 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    
    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(r => r[0].transcript)
        .join('');
      setInputValue(transcript);
      
      // If final result, send the message
      if (event.results[0].isFinal) {
        setIsListening(false);
        
        // Check for navigation commands first
        const navPath = detectNavigation(transcript);
        if (navPath) {
          const navMsg = language === 'bn' 
            ? `🧭 ঠিক আছে! ${navPath} পেজে নিয়ে যাচ্ছি...`
            : `🧭 Sure! Navigating to ${navPath}...`;
          setMessages(prev => [
            ...prev,
            { role: 'user', content: transcript, timestamp: new Date() },
            { role: 'bot', content: navMsg, quickReplies: [], links: [], timestamp: new Date() },
          ]);
          setInputValue('');
          speakText(navMsg);
          setTimeout(() => router.push(navPath), 1200);
          return;
        }
        
        // Otherwise send as regular message
        setTimeout(() => sendMessage(transcript), 200);
      }
    };
    
    recognition.onerror = (e) => {
      console.warn('Speech recognition error:', e.error);
      setIsListening(false);
    };
    
    recognition.onend = () => setIsListening(false);
    
    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const toggleChat = () => {
    if (!isOpen) {
      setIsOpen(true);
      setIsMinimized(false);
      setHasNewMessage(false);
      loadWelcome();
    } else {
      setIsOpen(false);
    }
  };

  // Render message with markdown-like formatting
  const renderMessage = (content) => {
    if (!content) return null;

    return content.split("\n").map((line, i) => {
      // Bold text
      let processed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Strikethrough
      processed = processed.replace(/~~(.*?)~~/g, '<del>$1</del>');
      // Bullet points
      if (processed.startsWith("• ") || processed.startsWith("- ")) {
        processed = `<span class="chatbot-bullet">›</span> ${processed.substring(2)}`;
      }
      // Numbered items
      const numMatch = processed.match(/^(\d+)\.\s/);
      if (numMatch) {
        processed = `<span class="chatbot-num">${numMatch[1]}.</span> ${processed.substring(numMatch[0].length)}`;
      }

      return (
        <span
          key={i}
          className="chatbot-line"
          dangerouslySetInnerHTML={{ __html: processed }}
        />
      );
    });
  };

  // Show notification dot after some time
  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => setHasNewMessage(true), 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  return (
    <>
      {/* ─── Chat Window ─────────────────────────── */}
      <div
        className={`chatbot-window ${isOpen ? "chatbot-window-open" : ""} ${isMinimized ? "chatbot-window-minimized" : ""}`}
      >
        {/* Header */}
        <div className="chatbot-header" onClick={() => isMinimized && setIsMinimized(false)}>
          <div className="chatbot-header-left">
            <div className="chatbot-avatar">
              <LuBot size={20} />
              <span className="chatbot-online-dot"></span>
            </div>
            <div className="chatbot-header-info">
              <h3 className="chatbot-header-title">
                {language === "bn" ? "বিডি কলিং একাডেমি" : "BdCalling Academy"}
              </h3>
              <p className="chatbot-header-status">
                <span className="chatbot-status-dot"></span>
                {language === "bn" ? "অনলাইন • AI সহকারী" : "Online • AI Assistant"}
              </p>
            </div>
          </div>
          <div className="chatbot-header-actions">
            {messages.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); clearHistory(); }}
                className="chatbot-header-btn"
                title={language === "bn" ? "হিস্ট্রি মুছুন" : "Clear History"}
              >
                <LuTrash2 size={14} />
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }}
              className="chatbot-header-btn"
              title="Minimize"
            >
              {isMinimized ? <LuChevronDown size={16} /> : <LuMinus size={16} />}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
              className="chatbot-header-btn"
              title="Close"
            >
              <LuX size={16} />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        {!isMinimized && (
          <>
            <div className="chatbot-messages" ref={chatContainerRef}>
              {messages.map((msg, idx) => (
                <div key={idx} className={`chatbot-msg ${msg.role === "user" ? "chatbot-msg-user" : "chatbot-msg-bot"}`}>
                  {msg.role === "bot" && (
                    <div className="chatbot-msg-avatar-sm">
                      <LuBot size={14} />
                    </div>
                  )}
                  <div className={`chatbot-bubble ${msg.role === "user" ? "chatbot-bubble-user" : "chatbot-bubble-bot"}`}>
                    <div className="chatbot-bubble-content">
                      {renderMessage(msg.content)}
                    </div>

                    {/* Links */}
                    {msg.links && msg.links.length > 0 && (
                      <div className="chatbot-links">
                        {msg.links.map((link, li) => (
                          <a key={li} href={link.url} className="chatbot-link-btn" target="_blank" rel="noopener noreferrer">
                            <LuExternalLink size={12} />
                            {link.text}
                          </a>
                        ))}
                      </div>
                    )}

                    <span className="chatbot-time">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              ))}

              {/* Quick Replies (show only on last bot message) */}
              {messages.length > 0 &&
                messages[messages.length - 1].role === "bot" &&
                messages[messages.length - 1].quickReplies?.length > 0 && !isTyping && (
                  <div className="chatbot-quick-replies">
                    {messages[messages.length - 1].quickReplies.map((reply, ri) => (
                      <button key={ri} onClick={() => handleQuickReply(reply)} className="chatbot-quick-btn">
                        {reply}
                      </button>
                    ))}
                  </div>
                )}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="chatbot-msg chatbot-msg-bot">
                  <div className="chatbot-msg-avatar-sm">
                    <LuBot size={14} />
                  </div>
                  <div className="chatbot-bubble chatbot-bubble-bot chatbot-typing-bubble">
                    <div className="chatbot-typing">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="chatbot-input-area">
              <div className="chatbot-input-wrapper">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={isListening ? (language === "bn" ? "🎙️ শুনছি... বলুন!" : "🎙️ Listening...") : (language === "bn" ? "টাইপ করুন বা 🎙️ ভয়েস ব্যবহার করুন..." : "Type or use 🎙️ voice...")}
                  className={`chatbot-input ${isListening ? 'chatbot-input-listening' : ''}`}
                  disabled={isTyping || isListening}
                />
                {/* Mic Button */}
                <button
                  type="button"
                  onClick={isListening ? stopListening : startListening}
                  className={`chatbot-mic-btn ${isListening ? 'chatbot-mic-active' : ''}`}
                  title={isListening ? 'Stop' : (language === 'bn' ? 'ভয়েস' : 'Voice')}
                >
                  {isListening ? <LuMicOff size={15} /> : <LuMic size={15} />}
                  {isListening && <span className="chatbot-mic-pulse" />}
                </button>
                {/* Speaker Toggle */}
                <button
                  type="button"
                  onClick={() => { if (isSpeaking) stopSpeaking(); setVoiceEnabled(!voiceEnabled); }}
                  className={`chatbot-voice-toggle ${voiceEnabled ? '' : 'chatbot-voice-off'}`}
                  title={voiceEnabled ? 'Mute' : 'Unmute'}
                >
                  {voiceEnabled ? <LuVolume2 size={14} /> : <LuVolumeX size={14} />}
                </button>
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="chatbot-send-btn"
                >
                  <LuSend size={16} />
                </button>
              </div>
              <p className="chatbot-powered">
                <LuSparkles size={10} />
                {language === "bn" ? "AI + ভয়েস অ্যাসিস্ট্যান্ট" : "AI + Voice Assistant"}
              </p>
            </form>
          </>
        )}
      </div>

      {/* ─── Floating Chat Button ────────────────── */}
      <button
        onClick={toggleChat}
        className={`chatbot-fab ${isOpen ? "chatbot-fab-active" : ""}`}
        id="chatbot-toggle"
        aria-label="Chat with us"
      >
        {/* Pulse ring */}
        {!isOpen && <span className="chatbot-fab-pulse"></span>}

        {/* Notification dot */}
        {hasNewMessage && !isOpen && (
          <span className="chatbot-fab-badge">1</span>
        )}

        {/* Icon */}
        <span className="chatbot-fab-icon">
          {isOpen ? <LuX size={24} /> : <LuMessageCircle size={24} />}
        </span>

        {/* Tooltip */}
        {!isOpen && (
          <span className="chatbot-fab-tooltip">
            {language === "bn" ? "আমাদের সাথে চ্যাট করুন!" : "Chat with us!"}
          </span>
        )}
      </button>

      {/* ─── Styles ──────────────────────────────── */}
      <style jsx global>{`
        /* ==========================================
           BdCalling Academy ChatBot Styles
           Brand: #41bfb8 (teal), #F79952 (orange)
           ========================================== */

        /* ─── Floating Action Button ─────────────── */
        .chatbot-fab {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 9999;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #41bfb8, #2da8a1);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 20px rgba(65, 191, 184, 0.4), 0 2px 8px rgba(0, 0, 0, 0.15);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .chatbot-fab:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 28px rgba(65, 191, 184, 0.5), 0 4px 12px rgba(0, 0, 0, 0.2);
        }
        .chatbot-fab-active {
          background: linear-gradient(135deg, #e74c3c, #c0392b);
          box-shadow: 0 4px 20px rgba(231, 76, 60, 0.4);
        }
        .chatbot-fab-active:hover {
          box-shadow: 0 6px 28px rgba(231, 76, 60, 0.5);
        }
        .chatbot-fab-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.3s;
        }
        .chatbot-fab-active .chatbot-fab-icon {
          transform: rotate(90deg);
        }

        /* Pulse animation */
        .chatbot-fab-pulse {
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          background: #41bfb8;
          opacity: 0;
          animation: chatbotPulse 2s ease-out infinite;
        }
        @keyframes chatbotPulse {
          0% { opacity: 0.5; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.4); }
        }

        /* Badge */
        .chatbot-fab-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #F79952;
          color: white;
          font-size: 11px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid white;
          animation: chatbotBounce 1s ease infinite;
        }
        @keyframes chatbotBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }

        /* Tooltip */
        .chatbot-fab-tooltip {
          position: absolute;
          right: 72px;
          white-space: nowrap;
          background: white;
          color: #333;
          font-size: 13px;
          font-weight: 500;
          padding: 8px 14px;
          border-radius: 20px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
          opacity: 0;
          transform: translateX(10px);
          transition: all 0.3s;
          pointer-events: none;
          font-family: 'Work Sans', sans-serif;
        }
        .chatbot-fab:hover .chatbot-fab-tooltip {
          opacity: 1;
          transform: translateX(0);
        }

        /* ─── Chat Window ────────────────────────── */
        .chatbot-window {
          position: fixed;
          bottom: 96px;
          right: 24px;
          z-index: 9998;
          width: 380px;
          max-height: 560px;
          background: white;
          border-radius: 20px;
          box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15), 0 4px 16px rgba(0, 0, 0, 0.08);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transform: scale(0.8) translateY(20px);
          opacity: 0;
          pointer-events: none;
          transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
          transform-origin: bottom right;
        }
        .chatbot-window-open {
          transform: scale(1) translateY(0);
          opacity: 1;
          pointer-events: all;
        }
        .chatbot-window-minimized {
          max-height: 64px;
        }

        /* ─── Header ─────────────────────────────── */
        .chatbot-header {
          background: linear-gradient(135deg, #41bfb8, #2da8a1);
          padding: 14px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          user-select: none;
          flex-shrink: 0;
        }
        .chatbot-header-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .chatbot-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.25);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          position: relative;
          flex-shrink: 0;
        }
        .chatbot-online-dot {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 10px;
          height: 10px;
          background: #4ade80;
          border-radius: 50%;
          border: 2px solid #41bfb8;
        }
        .chatbot-header-info {
          color: white;
        }
        .chatbot-header-title {
          font-size: 14px;
          font-weight: 600;
          margin: 0;
          line-height: 1.2;
          font-family: 'Outfit', sans-serif;
        }
        .chatbot-header-status {
          font-size: 11px;
          margin: 2px 0 0;
          opacity: 0.9;
          display: flex;
          align-items: center;
          gap: 4px;
          font-family: 'Work Sans', sans-serif;
        }
        .chatbot-status-dot {
          width: 6px;
          height: 6px;
          background: #4ade80;
          border-radius: 50%;
          display: inline-block;
          animation: chatbotStatusPulse 2s ease infinite;
        }
        @keyframes chatbotStatusPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        .chatbot-header-actions {
          display: flex;
          gap: 4px;
        }
        .chatbot-header-btn {
          width: 28px;
          height: 28px;
          border: none;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
        }
        .chatbot-header-btn:hover {
          background: rgba(255, 255, 255, 0.35);
        }

        /* ─── Messages ───────────────────────────── */
        .chatbot-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 280px;
          max-height: 360px;
          background: #f8fafa;
          scroll-behavior: smooth;
        }
        .chatbot-messages::-webkit-scrollbar {
          width: 4px;
        }
        .chatbot-messages::-webkit-scrollbar-track {
          background: transparent;
        }
        .chatbot-messages::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 10px;
        }

        /* Message row */
        .chatbot-msg {
          display: flex;
          gap: 8px;
          animation: chatbotMsgIn 0.3s ease-out;
        }
        @keyframes chatbotMsgIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .chatbot-msg-user {
          justify-content: flex-end;
        }
        .chatbot-msg-bot {
          justify-content: flex-start;
        }
        .chatbot-msg-avatar-sm {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #41bfb8, #2da8a1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
          margin-top: 2px;
        }

        /* Bubbles */
        .chatbot-bubble {
          max-width: 82%;
          padding: 10px 14px;
          border-radius: 16px;
          position: relative;
          word-wrap: break-word;
        }
        .chatbot-bubble-user {
          background: linear-gradient(135deg, #41bfb8, #2da8a1);
          color: white;
          border-bottom-right-radius: 4px;
          box-shadow: 0 1px 4px rgba(65, 191, 184, 0.3);
        }
        .chatbot-bubble-bot {
          background: white;
          color: #1f2937;
          border-bottom-left-radius: 4px;
          box-shadow: 0 1px 6px rgba(0, 0, 0, 0.06);
          border: 1px solid #e5e7eb;
        }
        .chatbot-bubble-content {
          font-size: 13.5px;
          line-height: 1.55;
          font-family: 'Work Sans', 'Hind Siliguri', sans-serif;
        }
        .chatbot-bubble-content .chatbot-line {
          display: block;
        }
        .chatbot-bubble-content .chatbot-line:empty {
          height: 6px;
        }
        .chatbot-bubble-content .chatbot-bullet {
          color: #41bfb8;
          font-weight: 700;
          margin-right: 4px;
        }
        .chatbot-bubble-content .chatbot-num {
          color: #41bfb8;
          font-weight: 700;
          margin-right: 2px;
        }
        .chatbot-bubble-content strong {
          font-weight: 600;
          color: inherit;
        }
        .chatbot-bubble-bot .chatbot-bubble-content strong {
          color: #0f766e;
        }

        /* Timestamp */
        .chatbot-time {
          font-size: 10px;
          opacity: 0.5;
          display: block;
          margin-top: 4px;
          text-align: right;
        }

        /* Links in messages */
        .chatbot-links {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 8px;
        }
        .chatbot-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 500;
          background: #e6f7f6;
          color: #0f766e;
          text-decoration: none;
          transition: all 0.2s;
          border: 1px solid #b2dfdb;
          font-family: 'Work Sans', sans-serif;
        }
        .chatbot-link-btn:hover {
          background: #41bfb8;
          color: white;
          border-color: #41bfb8;
        }

        /* ─── Quick Replies ──────────────────────── */
        .chatbot-quick-replies {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 2px 4px 4px;
          animation: chatbotMsgIn 0.4s ease-out;
        }
        .chatbot-quick-btn {
          padding: 6px 14px;
          border-radius: 18px;
          border: 1.5px solid #41bfb8;
          background: white;
          color: #0f766e;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'Work Sans', 'Hind Siliguri', sans-serif;
          white-space: nowrap;
        }
        .chatbot-quick-btn:hover {
          background: #41bfb8;
          color: white;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(65, 191, 184, 0.3);
        }

        /* ─── Typing Indicator ───────────────────── */
        .chatbot-typing-bubble {
          padding: 12px 18px !important;
        }
        .chatbot-typing {
          display: flex;
          gap: 4px;
          align-items: center;
        }
        .chatbot-typing span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #41bfb8;
          animation: chatbotDot 1.4s ease-in-out infinite;
        }
        .chatbot-typing span:nth-child(2) {
          animation-delay: 0.2s;
        }
        .chatbot-typing span:nth-child(3) {
          animation-delay: 0.4s;
        }
        @keyframes chatbotDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }

        /* ─── Input Area ─────────────────────────── */
        .chatbot-input-area {
          padding: 10px 14px;
          border-top: 1px solid #e5e7eb;
          background: white;
          flex-shrink: 0;
        }
        .chatbot-input-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f3f4f6;
          border-radius: 24px;
          padding: 4px 4px 4px 16px;
          border: 1.5px solid transparent;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .chatbot-input-wrapper:focus-within {
          border-color: #41bfb8;
          box-shadow: 0 0 0 3px rgba(65, 191, 184, 0.1);
          background: white;
        }
        .chatbot-input {
          flex: 1;
          border: none;
          background: transparent;
          outline: none;
          font-size: 13.5px;
          color: #1f2937;
          font-family: 'Work Sans', 'Hind Siliguri', sans-serif;
        }
        .chatbot-input::placeholder {
          color: #9ca3af;
        }
        .chatbot-send-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: linear-gradient(135deg, #41bfb8, #2da8a1);
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .chatbot-send-btn:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 2px 8px rgba(65, 191, 184, 0.4);
        }
        .chatbot-send-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        /* ─── Mic Button ──────────────────────── */
        .chatbot-mic-btn {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: transparent;
          color: #6b7280;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
          position: relative;
        }
        .chatbot-mic-btn:hover {
          color: #41bfb8;
          background: rgba(65, 191, 184, 0.08);
        }
        .chatbot-mic-active {
          color: #ef4444 !important;
          background: rgba(239, 68, 68, 0.1) !important;
          animation: micGlow 1.5s infinite;
        }
        @keyframes micGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.3); }
          50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
        }
        .chatbot-mic-pulse {
          position: absolute;
          inset: -3px;
          border-radius: 50%;
          border: 2px solid #ef4444;
          animation: micPulseRing 1s infinite;
        }
        @keyframes micPulseRing {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        .chatbot-input-listening {
          color: #ef4444 !important;
        }

        /* ─── Voice Toggle ────────────────────── */
        .chatbot-voice-toggle {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: none;
          background: transparent;
          color: #41bfb8;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .chatbot-voice-toggle:hover {
          background: rgba(65, 191, 184, 0.08);
        }
        .chatbot-voice-off {
          color: #9ca3af;
        }

        .chatbot-powered {
          text-align: center;
          font-size: 10px;
          color: #9ca3af;
          margin: 6px 0 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          font-family: 'Work Sans', sans-serif;
        }

        /* ─── Responsive ─────────────────────────── */
        @media (max-width: 480px) {
          .chatbot-window {
            right: 0;
            bottom: 0;
            left: 0;
            width: 100%;
            max-height: 100vh;
            max-height: 100dvh;
            border-radius: 0;
            transform: translateY(100%);
          }
          .chatbot-window-open {
            transform: translateY(0);
          }
          .chatbot-messages {
            min-height: calc(100vh - 200px);
            min-height: calc(100dvh - 200px);
            max-height: calc(100vh - 200px);
            max-height: calc(100dvh - 200px);
          }
          .chatbot-fab {
            bottom: 16px;
            right: 16px;
          }
          .chatbot-fab-tooltip {
            display: none;
          }
          .chatbot-header {
            padding: 16px;
            border-radius: 0;
          }
        }

        @media (min-width: 481px) and (max-width: 768px) {
          .chatbot-window {
            width: 350px;
            max-height: 500px;
          }
          .chatbot-messages {
            min-height: 240px;
            max-height: 300px;
          }
        }
      `}</style>
    </>
  );
};

export default ChatBot;
