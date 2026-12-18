"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiAlertTriangle, FiCheckCircle, FiInfo, FiX, FiXCircle } from "react-icons/fi";

export const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") + "/api";

export const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${typeof window === "undefined" ? "" : localStorage.getItem("token") || ""}`,
});

// One place for the look of every input in the course admin
export const inputClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20 disabled:bg-slate-50 disabled:text-slate-500";

export const Field = ({ label, hint, error, required, className = "", children }) => (
  <div className={className}>
    <label className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px] font-semibold text-slate-700">
      <span>
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {hint && <span className="text-xs font-normal text-slate-400">{hint}</span>}
    </label>
    {children}
    {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
  </div>
);

export const Section = ({ id, title, text, action, children }) => (
  <section id={id} className="scroll-mt-24 rounded-xl border border-slate-200 bg-white shadow-sm">
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
      <div>
        <h2 className="text-base font-bold text-slate-800">{title}</h2>
        {text && <p className="mt-0.5 text-[13px] text-slate-500">{text}</p>}
      </div>
      {action}
    </header>
    <div className="p-5 sm:p-6">{children}</div>
  </section>
);

// A row of buttons where exactly one is picked
export const Segmented = ({ value, onChange, options, label }) => (
  <div role="radiogroup" aria-label={label} className="inline-flex w-full rounded-lg bg-slate-100 p-1">
    {options.map((o) => {
      const active = value === o.value;
      return (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(o.value)}
          className={`flex-1 cursor-pointer whitespace-nowrap rounded-md px-2 py-2 text-[13px] font-semibold transition ${
            active ? "bg-white text-[#0b7f79] shadow-sm" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          {o.label}
        </button>
      );
    })}
  </div>
);

export const Toggle = ({ checked, onChange, label, hint }) => (
  <label className="flex cursor-pointer items-start gap-3">
    <span className="relative mt-0.5 inline-flex flex-shrink-0">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="h-5 w-9 rounded-full bg-slate-300 transition peer-checked:bg-[#41bfb8] peer-focus-visible:ring-2 peer-focus-visible:ring-[#41bfb8]/40" />
      <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
    </span>
    <span>
      <span className="block text-[13px] font-semibold text-slate-700">{label}</span>
      {hint && <span className="block text-xs text-slate-500">{hint}</span>}
    </span>
  </label>
);

export const Button = ({ variant = "primary", className = "", busy, children, ...props }) => {
  const styles = {
    primary: "bg-[#EA580C] text-white shadow-sm hover:bg-[#C2410C]",
    teal: "bg-[#0b7f79] text-white shadow-sm hover:bg-[#096a65]",
    light: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
    ghost: "text-slate-600 hover:bg-slate-100",
  };
  return (
    <button
      type="button"
      {...props}
      disabled={busy || props.disabled}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

// ── Messages ────────────────────────────────────────────────
const TONES = {
  success: { Icon: FiCheckCircle, cls: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  error: { Icon: FiXCircle, cls: "border-red-200 bg-red-50 text-red-800" },
  info: { Icon: FiInfo, cls: "border-sky-200 bg-sky-50 text-sky-800" },
};

// const [toast, toastNode] = useToast();  toast("Saved"); toast("Failed", "error"); render {toastNode}
export const useToast = () => {
  const [item, setItem] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const toast = useCallback((message, tone = "success") => {
    clearTimeout(timer.current);
    setItem({ message, tone });
    timer.current = setTimeout(() => setItem(null), tone === "error" ? 7000 : 3500);
  }, []);
  const node = item && (
    <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-[70] max-w-sm">
      <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${TONES[item.tone].cls}`}>
        {(() => {
          const Icon = TONES[item.tone].Icon;
          return <Icon className="mt-0.5 flex-shrink-0 text-lg" aria-hidden="true" />;
        })()}
        <span className="flex-1">{item.message}</span>
        <button type="button" onClick={() => setItem(null)} aria-label="Close" className="cursor-pointer opacity-60 hover:opacity-100">
          <FiX />
        </button>
      </div>
    </div>
  );
  return [toast, node];
};

// An "are you sure" box in place of the browser's confirm()
export const ConfirmBox = ({ title, text, confirmText = "Delete", busy, onConfirm, onCancel }) => (
  <Modal title={title} onClose={onCancel} size="sm">
    <div className="flex gap-3">
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
        <FiAlertTriangle aria-hidden="true" />
      </span>
      <p className="text-sm leading-relaxed text-slate-600">{text}</p>
    </div>
    <div className="mt-6 flex justify-end gap-2">
      <Button variant="light" onClick={onCancel}>Cancel</Button>
      <Button variant="danger" busy={busy} onClick={onConfirm}>{busy ? "Deleting…" : confirmText}</Button>
    </div>
  </Modal>
);

export const Modal = ({ title, subtitle, onClose, size = "md", children, footer }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  const width = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-2xl" }[size];
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${width}`}>
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-base font-bold text-slate-800">{title}</h3>
            {subtitle && <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <FiX size={18} />
          </button>
        </header>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3.5 sm:px-6">{footer}</footer>}
      </div>
    </div>
  );
};

// YouTube link -> video id (watch, youtu.be, embed, shorts)
export const youtubeId = (url = "") => (String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || "";

export const minutesText = (seconds) => {
  const s = Math.round(Number(seconds) || 0);
  if (!s) return "";
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")} min`;
};
