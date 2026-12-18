'use client';

import Link from 'next/link';
import { FiCalendar, FiClock, FiExternalLink, FiPlus, FiVideo } from 'react-icons/fi';
import { CLASS_STATES, calendarLink, canJoin, classState, clock, dateText, useNow, weekday } from './student';
import { Avatar } from './ui';

const pad = (n) => String(n).padStart(2, '0');

// The student's next class, with a countdown and the join button, on a soft light card
// `manage`: for the mentor, where the class link is added
export default function NextClass({ cls, total, number, manage }) {
  const now = useNow(1000);

  if (!cls) {
    return (
      <section className="relative flex h-full min-h-[220px] flex-col justify-center overflow-hidden rounded-xl border border-teal-100/80 bg-white p-6 shadow-lg shadow-teal-900/[0.04]">
        <Glow />
        <p className="relative text-xs font-semibold uppercase tracking-[0.14em] text-teal-600">Next class</p>
        <h2 className="relative mt-2 text-xl font-bold text-slate-900 outfit">No class planned yet</h2>
        <p className="relative mt-1 max-w-md text-sm text-slate-500">When your batch has its class days and time, the next class and its countdown show here.</p>
      </section>
    );
  }

  const state = classState(cls, now);
  const live = state === 'live';
  const left = Math.max(0, +cls.start - now);
  const parts = [
    ['Days', Math.floor(left / 86400000)],
    ['Hours', Math.floor(left / 3600000) % 24],
    ['Min', Math.floor(left / 60000) % 60],
    ['Sec', Math.floor(left / 1000) % 60],
  ];
  const joinable = canJoin(cls, now);

  return (
    <section
      className={`group relative h-full overflow-hidden rounded-xl border bg-white p-5 shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:p-6 ${live ? 'border-rose-100 shadow-rose-900/[0.05]' : 'border-teal-100/80 shadow-teal-900/[0.05] hover:shadow-teal-900/[0.08]'}`}
      aria-label="Next class"
    >
      <Glow live={live} />
      <div className="relative flex h-full flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          {live ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
              <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-70 motion-safe:animate-ping" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500" /></span>
              {CLASS_STATES.live.label}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700 shadow-sm ring-1 ring-inset ring-teal-200/70 backdrop-blur">
              <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-60 motion-safe:animate-ping" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal-500" /></span>
              {state === 'today' ? 'Today’s class' : 'Next class'}
            </span>
          )}
          {number && total ? <span className="text-xs font-medium text-slate-500">Class {number} of {total}</span> : null}
        </div>

        <div>
          {cls.course && <p className="text-sm font-medium text-teal-700">{cls.course}</p>}
          <h2 className="mt-1 text-xl font-bold leading-snug text-slate-900 outfit sm:text-2xl">{cls.title}</h2>
          {cls.topic && <p className="mt-1.5 max-w-xl text-sm text-slate-500">{cls.topic}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-2"><FiCalendar size={14} className="text-teal-600" aria-hidden="true" />{weekday(cls.start)}, {dateText(cls.start)}</span>
          <span className="inline-flex items-center gap-2"><FiClock size={14} className="text-teal-600" aria-hidden="true" />{clock(cls.start)} – {clock(cls.end)}</span>
          {cls.mentor?.name && (
            <span className="inline-flex items-center gap-2"><Avatar person={cls.mentor} size="h-6 w-6" />{cls.mentor.name}</span>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4">
          {live ? (
            <p className="text-sm text-slate-600">The class is on now{cls.meetingLink ? '. Join from here.' : '. The link will show here as soon as the mentor adds it.'}</p>
          ) : (
            <div className="flex gap-2" role="timer" aria-label={`Starts in ${parts[0][1]} days ${parts[1][1]} hours ${parts[2][1]} minutes`}>
              {parts.map(([label, value]) => (
                <div key={label} className="w-[60px] rounded-xl bg-white/90 py-2 text-center shadow-sm shadow-teal-900/5 ring-1 ring-inset ring-teal-100 backdrop-blur sm:w-[66px]">
                  <p key={value} className="nc-tick text-xl font-bold tabular-nums leading-none text-teal-700 outfit sm:text-2xl">{pad(value)}</p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {joinable ? (
              <a href={cls.meetingLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-teal-600/25 transition hover:bg-teal-700">
                <FiVideo size={15} aria-hidden="true" /> Join class
              </a>
            ) : manage ? (
              <Link href={manage} className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-teal-600/25 transition hover:bg-teal-700"><FiVideo size={15} aria-hidden="true" /> Add class link</Link>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/80 px-3.5 py-2.5 text-xs font-medium text-slate-500 ring-1 ring-inset ring-slate-200/80 backdrop-blur">
                <FiVideo size={14} className="text-teal-600" aria-hidden="true" /> The class link shows here before the class
              </span>
            )}
            <a href={calendarLink(cls)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-teal-700 transition hover:bg-teal-50">
              <FiPlus size={14} aria-hidden="true" /> Calendar <FiExternalLink size={11} className="opacity-60" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// Soft coloured light that drifts slowly behind the card; it stays still for people who turn motion off
const Glow = ({ live }) => (
  <>
    <style>{`
      @keyframes nc-drift-a { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-28px,18px) scale(1.08); } }
      @keyframes nc-drift-b { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(24px,-14px) scale(1.12); } }
      @keyframes nc-tick { from { opacity: .35; transform: translateY(-3px); } to { opacity: 1; transform: none; } }
      .nc-a { animation: nc-drift-a 14s ease-in-out infinite; }
      .nc-b { animation: nc-drift-b 18s ease-in-out infinite; }
      .nc-tick { animation: nc-tick .35s ease-out; }
      @media (prefers-reduced-motion: reduce) { .nc-a, .nc-b, .nc-tick { animation: none; } }
    `}</style>
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/70" />
    <div className={`nc-a pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full blur-3xl ${live ? 'bg-rose-200/50' : 'bg-teal-200/50'}`} />
    <div className="nc-b pointer-events-none absolute -bottom-28 left-1/4 h-60 w-60 rounded-full bg-sky-200/35 blur-3xl" />
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(13,148,136,0.09)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom_left,black,transparent_60%)]" />
  </>
);
