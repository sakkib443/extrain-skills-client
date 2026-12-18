"use client";

import { FiCheck } from "react-icons/fi";

export const WEEKDAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const STATUS = {
  active: { label: "Active", cls: "bg-emerald-50 text-emerald-700 ring-emerald-600/15", dot: "bg-emerald-500" },
  upcoming: { label: "Upcoming", cls: "bg-sky-50 text-sky-700 ring-sky-600/15", dot: "bg-sky-500" },
  completed: { label: "Completed", cls: "bg-slate-100 text-slate-600 ring-slate-500/15", dot: "bg-slate-400" },
};

export const StatusBadge = ({ status }) => {
  const s = STATUS[status] || STATUS.completed;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ring-1 ring-inset ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
};

export const shortDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

// Day buttons: pick any of the seven days
export const DayPicker = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label="Class days">
    {WEEKDAYS.map((day) => {
      const on = value.includes(day);
      return (
        <button
          key={day}
          type="button"
          aria-pressed={on}
          onClick={() => onChange(on ? value.filter((d) => d !== day) : [...value, day])}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-[13px] font-semibold transition ${
            on ? "border-[#0b7f79] bg-[#0b7f79] text-white" : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"
          }`}
        >
          {on && <FiCheck size={13} aria-hidden="true" />}
          {day.slice(0, 3)}
        </button>
      );
    })}
  </div>
);

export const Avatar = ({ src, name, size = "h-8 w-8" }) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700`}>{(name || "?").charAt(0)}</span>
  );
