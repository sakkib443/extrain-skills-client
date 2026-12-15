'use client';

import { FiCalendar, FiClock, FiExternalLink, FiPlus, FiVideo } from 'react-icons/fi';
import { CLASS_STATES, calendarLink, canJoin, classState, clock, dateText, useNow, weekday } from './student';
import { Avatar } from './ui';

const pad = (n) => String(n).padStart(2, '0');

// The student's next class, with a countdown and the join button
export default function NextClass({ cls, total, number }) {
  const now = useNow(1000);

  if (!cls) {
    return (
      <section className="relative flex h-full min-h-[220px] flex-col justify-center overflow-hidden rounded-xl bg-slate-900 p-6 text-white shadow-sm">
        <Glow />
        <p className="relative text-xs font-semibold uppercase tracking-[0.14em] text-teal-300">Next class</p>
        <h2 className="relative mt-2 text-xl font-bold outfit">No class planned yet</h2>
        <p className="relative mt-1 max-w-md text-sm text-slate-300">When your batch gets its class dates, the next class and its countdown show here.</p>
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
    <section className="relative h-full overflow-hidden rounded-xl bg-slate-900 p-5 text-white shadow-sm sm:p-6" aria-label="Next class">
      <Glow live={live} />
      <div className="relative flex h-full flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          {live ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/30">
              <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-70 motion-safe:animate-ping" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-400" /></span>
              {CLASS_STATES.live.label}
            </span>
          ) : (
            <span className="rounded-full bg-teal-400/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-200 ring-1 ring-inset ring-teal-300/20">
              {state === 'today' ? 'Today’s class' : 'Next class'}
            </span>
          )}
          {number && total ? <span className="text-xs text-slate-400">Class {number} of {total}</span> : null}
        </div>

        <div>
          {cls.course && <p className="text-sm font-medium text-teal-200/90">{cls.course}</p>}
          <h2 className="mt-1 text-xl font-bold leading-snug outfit sm:text-2xl">{cls.title}</h2>
          {cls.topic && <p className="mt-1.5 max-w-xl text-sm text-slate-300">{cls.topic}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
          <span className="inline-flex items-center gap-2"><FiCalendar size={14} className="text-teal-300" aria-hidden="true" />{weekday(cls.start)}, {dateText(cls.start)}</span>
          <span className="inline-flex items-center gap-2"><FiClock size={14} className="text-teal-300" aria-hidden="true" />{clock(cls.start)} – {clock(cls.end)}</span>
          {cls.mentor?.name && (
            <span className="inline-flex items-center gap-2"><Avatar person={cls.mentor} size="h-6 w-6" />{cls.mentor.name}</span>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4">
          {live ? (
            <p className="text-sm text-slate-300">The class is on now{cls.meetingLink ? '. Join from here.' : '. The link will show here as soon as the mentor adds it.'}</p>
          ) : (
            <div className="flex gap-2" role="timer" aria-label={`Starts in ${parts[0][1]} days ${parts[1][1]} hours ${parts[2][1]} minutes`}>
              {parts.map(([label, value]) => (
                <div key={label} className="w-[60px] rounded-lg bg-white/[0.06] py-2 text-center ring-1 ring-inset ring-white/10 sm:w-[66px]">
                  <p className="text-xl font-bold tabular-nums leading-none outfit sm:text-2xl">{pad(value)}</p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {joinable ? (
              <a href={cls.meetingLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-teal-500/20 transition hover:bg-teal-300">
                <FiVideo size={15} aria-hidden="true" /> Join class
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/[0.06] px-3.5 py-2.5 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/10">
                <FiVideo size={14} aria-hidden="true" /> Join link opens 30 min before class
              </span>
            )}
            <a href={calendarLink(cls)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]">
              <FiPlus size={14} aria-hidden="true" /> Calendar <FiExternalLink size={11} className="opacity-60" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// Soft light behind the card; it breathes slowly, and stays still for people who turn motion off
const Glow = ({ live }) => (
  <>
    <div className={`pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full blur-3xl motion-safe:animate-[pulse_7s_ease-in-out_infinite] ${live ? 'bg-rose-500/25' : 'bg-teal-500/25'}`} />
    <div className="pointer-events-none absolute -bottom-28 left-1/4 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
  </>
);
