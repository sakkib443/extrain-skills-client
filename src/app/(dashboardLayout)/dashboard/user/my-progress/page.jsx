'use client';

import { useMemo } from 'react';
import { FiAward, FiCheck, FiCheckSquare, FiClipboard, FiTrendingUp } from 'react-icons/fi';
import { clock, dateText, useNow, useStudent, weekday } from '@/components/User/student';
import { Button, Card, Empty, ErrorNote, PageTitle, Skeleton, StatStrip } from '@/components/User/ui';

export default function MyProgress() {
  const { loading, error, enrollments, classes, reload } = useStudent({ classes: true });
  const now = useNow(60000);

  const courses = useMemo(
    () =>
      enrollments
        .filter((e) => e.status === 'active' || e.status === 'completed')
        .map((e) => {
          const list = classes.filter((c) => c.status !== 'cancelled' && (c.batchId?._id || c.batchId) === e.batchId?._id).sort((a, b) => a.start - b.start);
          const done = list.filter((c) => +c.end < now).length;
          return { e, list, done, next: list.find((c) => +c.end >= now), pct: list.length ? Math.round((done / list.length) * 100) : e.completionPercent || 0 };
        }),
    [enrollments, classes, now],
  );

  const totals = courses.reduce((t, c) => ({ done: t.done + c.done, all: t.all + c.list.length }), { done: 0, all: 0 });
  const lastEnd = courses.map((c) => c.e.batchId?.endDate).filter(Boolean).sort().pop();

  return (
    <div className="w-full space-y-4">
      <PageTitle title="My Progress" note="How far you have come in each course" onRefresh={reload} loading={loading} />
      <ErrorNote>{error}</ErrorNote>

      <StatStrip
        loading={loading}
        stats={[
          { label: 'Classes done', value: totals.all ? `${totals.done}/${totals.all}` : '0', note: totals.all ? `${totals.all - totals.done} to go` : 'Once classes are planned', Icon: FiTrendingUp, tint: 'bg-teal-50 text-teal-600' },
          { label: 'Attendance', value: '—', note: 'Counted from your first class', Icon: FiCheckSquare, tint: 'bg-sky-50 text-sky-600' },
          { label: 'Assignments', value: '—', note: 'None given yet', Icon: FiClipboard, tint: 'bg-amber-50 text-amber-600' },
          { label: 'Certificate', value: 'After course', note: lastEnd ? `Course ends ${dateText(lastEnd)}` : 'When you finish', Icon: FiAward, tint: 'bg-violet-50 text-violet-600' },
        ]}
      />

      {loading && <Skeleton className="h-64" />}
      {!loading && !error && courses.length === 0 && (
        <Card>
          <Empty Icon={FiTrendingUp} title="Nothing to track yet" text="Your progress shows here once you start a course." action={<Button href="/courses">Browse courses</Button>} />
        </Card>
      )}

      {!loading && courses.map(({ e, list, done, next, pct }) => {
        const half = list[Math.max(0, Math.ceil(list.length / 2) - 1)];
        const steps = list.length
          ? [
              { label: 'Course starts', at: list[0].start, reached: done >= 1 || now >= +list[0].start },
              { label: 'Halfway', at: half.start, reached: done >= Math.ceil(list.length / 2) },
              { label: 'Last class', at: list[list.length - 1].start, reached: done >= list.length },
              { label: 'Certificate', note: 'After the course', reached: e.status === 'completed' },
            ]
          : [];
        const reached = steps.filter((s) => s.reached).length;
        return (
          <Card key={e._id} className="p-5">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <Ring value={pct} />
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold leading-snug text-slate-900 outfit">{e.courseId?.title}</h2>
                <p className="text-sm text-slate-500">{e.batchId?.name || 'Batch will be set soon'}</p>
                <p className="mt-3 text-sm text-slate-600">
                  {list.length ? <><span className="font-semibold text-slate-900">{done}</span> of {list.length} classes done</> : 'Classes will show once the dates are set'}
                  {next && <> · next on <span className="font-medium text-slate-800">{weekday(next.start, 'short')}, {dateText(next.start, { year: undefined })} at {clock(next.start)}</span></>}
                </p>
              </div>
            </div>

            {steps.length > 0 && (
              <ol className="relative mt-6 grid grid-cols-4 gap-2">
                {/* The line behind the steps, filled up to the last step reached */}
                <span className="absolute left-[12.5%] right-[12.5%] top-[13px] h-0.5 rounded bg-slate-100" aria-hidden="true" />
                <span className="absolute left-[12.5%] top-[13px] h-0.5 rounded bg-teal-500 transition-all duration-700" style={{ width: `${Math.max(0, reached - 1) * 25}%` }} aria-hidden="true" />
                {steps.map((s, i) => {
                  const current = !s.reached && i === reached;
                  return (
                    <li key={s.label} className="relative flex flex-col items-center text-center">
                      <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${s.reached ? 'bg-teal-500 text-white' : current ? 'bg-white text-teal-700 ring-2 ring-teal-400' : 'bg-white text-slate-400 ring-2 ring-slate-200'}`}>
                        {s.reached ? <FiCheck size={13} aria-hidden="true" /> : i + 1}
                      </span>
                      <p className={`mt-2 text-xs font-semibold sm:text-sm ${s.reached || current ? 'text-slate-800' : 'text-slate-500'}`}>{s.label}</p>
                      <p className="text-[11px] text-slate-500 sm:text-xs">{s.at ? dateText(s.at, { year: undefined }) : s.note}</p>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        );
      })}
    </div>
  );
}

// The share of classes done, as a ring
function Ring({ value }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto h-28 w-28 flex-shrink-0 md:mx-0" role="img" aria-label={`${value}% done`}>
      <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
        <circle cx="56" cy="56" r={r} fill="none" stroke="#f1f5f9" strokeWidth="10" />
        {value > 0 && <circle cx="56" cy="56" r={r} fill="none" stroke="#14b8a6" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * Math.min(100, value)) / 100} className="transition-[stroke-dashoffset] duration-1000 ease-out" />}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-2xl font-bold text-slate-900 outfit">{value}%</p>
        <p className="text-[11px] font-medium text-slate-500">done</p>
      </div>
    </div>
  );
}
