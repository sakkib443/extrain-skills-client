'use client';

import Link from 'next/link';
import { FiRefreshCw } from 'react-icons/fi';

// The pieces the student pages are built from, in the admin dashboard's look:
// white cards with a light border, slate text, teal for what is active.

export const TONES = {
  teal: 'bg-teal-50 text-teal-700 ring-teal-600/20',
  sky: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export const Badge = ({ tone = 'slate', children, dot = false, className = '' }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${TONES[tone]} ${className}`}>
    {dot && <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" /></span>}
    {children}
  </span>
);

export const Card = ({ className = '', children, ...rest }) => (
  <section className={`rounded-xl border border-slate-200/70 bg-white shadow-sm ${className}`} {...rest}>{children}</section>
);

export const CardHead = ({ title, note, action, className = '' }) => (
  <div className={`flex flex-wrap items-start justify-between gap-2 px-4 pt-4 ${className}`}>
    <div className="min-w-0">
      <h2 className="text-base font-semibold text-slate-800 outfit">{title}</h2>
      {note && <p className="mt-0.5 text-sm text-slate-500">{note}</p>}
    </div>
    {action}
  </div>
);

export const MoreLink = ({ href, children = 'View all' }) => (
  <Link href={href} className="rounded-md px-2 py-1 text-sm font-medium text-teal-700 transition hover:bg-teal-50">{children} →</Link>
);

export const PageTitle = ({ kicker, title, note, onRefresh, loading, children }) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div className="min-w-0">
      {kicker && <p className="text-sm text-slate-500">{kicker}</p>}
      <h1 className="mt-0.5 text-2xl font-bold text-slate-900 outfit">{title}</h1>
      {note && <p className="mt-1 text-sm text-slate-500">{note}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      {children}
      {onRefresh && (
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
        </button>
      )}
    </div>
  </div>
);

// Up to four numbers in one panel, like the admin dashboard
export const StatStrip = ({ stats, loading }) => (
  <div className={`grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm ${stats.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
    {stats.map(({ label, value, note, Icon, tint }, i) => (
      <div
        key={label}
        className={`px-4 py-3.5 ${i % 2 ? 'border-l border-slate-100' : ''} ${i > 1 ? 'border-t border-slate-100 lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
      >
        <div className="flex items-center gap-2.5">
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}><Icon size={15} aria-hidden="true" /></span>
          <p className="text-[13px] font-medium text-slate-500">{label}</p>
        </div>
        <p className="mt-2.5 truncate text-[24px] font-bold leading-none text-slate-900 outfit">
          {loading ? <span className="inline-block h-7 w-20 animate-pulse rounded-md bg-slate-100" /> : value}
        </p>
        <p className="mt-2 truncate text-xs text-slate-500">{loading ? ' ' : note}</p>
      </div>
    ))}
  </div>
);

export const ErrorNote = ({ children }) =>
  children ? <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{children}</p> : null;

export const Empty = ({ Icon, title, text, action }) => (
  <div className="flex flex-col items-center px-6 py-12 text-center">
    {Icon && <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 ring-1 ring-slate-200/70"><Icon size={20} aria-hidden="true" /></span>}
    <p className="font-semibold text-slate-700">{title}</p>
    {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Button = ({ href, onClick, children, variant = 'primary', className = '', ...rest }) => {
  const look = {
    primary: 'bg-teal-600 text-white shadow-sm shadow-teal-600/20 hover:bg-teal-700',
    light: 'border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50',
    ghost: 'text-teal-700 hover:bg-teal-50',
  }[variant];
  const cls = `inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${look} ${className}`;
  if (href) {
    const external = /^https?:/.test(href);
    return external
      ? <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>{children}</a>
      : <Link href={href} className={cls} {...rest}>{children}</Link>;
  }
  return <button type="button" onClick={onClick} className={cls} {...rest}>{children}</button>;
};

export const Bar = ({ value, className = 'bg-teal-500' }) => (
  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
    <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${className}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
  </div>
);

// The week from Saturday, with the class days filled in
const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const WeekStrip = ({ days = [], today }) => (
  <ul className="grid grid-cols-7 gap-1.5" aria-label={`Class days: ${days.join(', ') || 'not set'}`}>
    {DAYS.map((d) => {
      const on = days.includes(d);
      return (
        <li
          key={d}
          title={on ? `${d}: class day` : d}
          className={`rounded-lg py-2 text-center text-[11px] font-semibold transition ${on ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/25' : 'bg-slate-50 text-slate-400'} ${today === d ? 'ring-2 ring-teal-300 ring-offset-1' : ''}`}
        >
          {d.slice(0, 3)}
          {today === d && <span className="sr-only"> (today)</span>}
        </li>
      );
    })}
  </ul>
);

export const Skeleton =({ className = 'h-24' }) => <div className={`animate-pulse rounded-xl bg-slate-100/80 ${className}`} />;

// Course picture, or a soft placeholder with the first letter
export const CourseThumb = ({ course, className = 'h-14 w-20' }) =>
  course?.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={course.image} alt="" className={`flex-shrink-0 rounded-lg object-cover ring-1 ring-slate-200/70 ${className}`} />
  ) : (
    <span className={`flex flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 text-lg font-bold text-white ${className}`}>
      {(course?.title || 'C').charAt(0)}
    </span>
  );

export const Avatar = ({ person, size = 'h-8 w-8' }) =>
  person?.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={person.image} alt="" className={`${size} flex-shrink-0 rounded-full object-cover ring-2 ring-white`} />
  ) : (
    <span className={`${size} flex flex-shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600 ring-2 ring-white`}>
      {(person?.name || '?').charAt(0)}
    </span>
  );
