'use client';

import { Card, PageTitle, StatStrip } from './ui';

// A section that has nothing in it yet: its numbers at zero, and what will show up here
export default function EmptySection({ title, note, stats = [], Icon, heading, text, points = [] }) {
  return (
    <div className="w-full space-y-4">
      <PageTitle title={title} note={note} />
      {stats.length > 0 && <StatStrip stats={stats} />}

      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-teal-50/80 via-teal-50/20 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(15,118,110,0.07)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_60%)]" />

        <div className="relative px-6 py-12 text-center sm:py-16">
          <div className="relative mx-auto h-16 w-16">
            <span className="absolute inset-0 rounded-2xl bg-teal-200/50 motion-safe:animate-[ping_3.5s_cubic-bezier(0,0,0.2,1)_infinite]" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-md shadow-teal-900/5 ring-1 ring-slate-200/70">
              <Icon size={26} aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-6 text-lg font-semibold text-slate-800 outfit">{heading}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">{text}</p>

          {points.length > 0 && (
            <ul className="mx-auto mt-8 grid max-w-3xl gap-3 text-left sm:grid-cols-3">
              {points.map(([PointIcon, label, sub]) => (
                <li key={label} className="rounded-xl border border-slate-200/60 bg-white/80 p-4 backdrop-blur-sm">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600"><PointIcon size={15} aria-hidden="true" /></span>
                  <p className="mt-3 text-sm font-semibold text-slate-800">{label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{sub}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </div>
  );
}
