'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { FiAlertCircle, FiArrowRight, FiBook, FiCalendar, FiClock, FiFolder, FiInfo, FiLayers, FiPlay, FiUsers } from 'react-icons/fi';
import { COURSE_STATES, classState, clock, courseState, dateText, fromNow, mentorOf, useNow, useStudent, weekday } from '@/components/User/student';
import { Avatar, Badge, Bar, Button, Card, Empty, ErrorNote, PageTitle, Skeleton } from '@/components/User/ui';

const short = (d) => d.slice(0, 3);

export default function MyCourses() {
  const { loading, error, enrollments, classes, reload } = useStudent({ classes: true });
  const now = useNow(30000);

  const courses = useMemo(
    () =>
      enrollments
        .filter((e) => courseState(e) !== 'cancelled')
        .map((e) => {
          const list = classes
            .filter((c) => c.status !== 'cancelled' && (c.batchId?._id || c.batchId) === e.batchId?._id)
            .sort((a, b) => a.start - b.start);
          const finished = list.filter((c) => +c.end < now).length;
          return { e, list, finished, next: list.find((c) => +c.end >= now) };
        }),
    [enrollments, classes, now],
  );

  return (
    <div className="w-full space-y-4">
      <PageTitle
        title="My Courses"
        note={loading ? 'Loading your courses…' : courses.length ? `You have joined ${courses.length} course${courses.length > 1 ? 's' : ''}` : 'Your courses show here'}
        onRefresh={reload}
        loading={loading}
      />
      <ErrorNote>{error}</ErrorNote>

      {loading && <Skeleton className="h-[320px]" />}

      {!loading && !error && courses.length === 0 && (
        <Card>
          <Empty
            Icon={FiBook}
            title="No course yet"
            text="When you join a course, it shows here with your batch, class days and progress."
            action={<Button href="/courses">Browse courses</Button>}
          />
        </Card>
      )}

      {!loading && courses.map((item) => <CourseCard key={item.e._id} {...item} now={now} />)}

      {!loading && courses.length > 0 && (
        <Link href="/courses" className="group flex items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-white/60 px-5 py-4 transition hover:border-teal-400 hover:bg-teal-50/40">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-600"><FiLayers size={17} aria-hidden="true" /></span>
            <div>
              <p className="text-sm font-semibold text-slate-800">Learn something new</p>
              <p className="text-xs text-slate-500">See all our courses</p>
            </div>
          </div>
          <FiArrowRight className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-600" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function CourseCard({ e, list, finished, next, now }) {
  const course = e.courseId || {};
  const batch = e.batchId;
  const mentor = mentorOf(e);
  const state = courseState(e);
  const recorded = String(course.type || '').toLowerCase() === 'recorded';
  const pct = list.length ? (finished / list.length) * 100 : e.completionPercent || 0;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col md:flex-row">
        {/* Picture */}
        <div className="relative md:w-72 md:flex-shrink-0">
          {course.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={course.image} alt="" className="h-44 w-full object-cover md:absolute md:inset-0 md:h-full" />
          ) : (
            <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-teal-500 to-emerald-500 text-4xl font-bold text-white md:absolute md:inset-0 md:h-full">
              {(course.title || 'C').charAt(0)}
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur">
            {recorded ? 'Recorded course' : 'Live course'}
          </span>
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-bold leading-snug text-slate-900 outfit">{course.title}</h2>
              {mentor && (
                <div className="mt-2 flex items-center gap-2">
                  <Avatar person={mentor} size="h-7 w-7" />
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-800">{mentor.name}</span>
                    {mentor.designation && <span className="text-slate-400"> · {mentor.designation}</span>}
                  </p>
                </div>
              )}
            </div>
            <Badge tone={COURSE_STATES[state].tone}>{COURSE_STATES[state].label}</Badge>
          </div>

          {state === 'checking' && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
              <FiAlertCircle size={15} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
              We are checking your payment. Your batch and classes open as soon as it is confirmed.
            </p>
          )}

          {!recorded && (
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-100 bg-slate-100 text-sm lg:grid-cols-4">
              <Info Icon={FiUsers} label="Batch" value={batch ? batch.name || batch.id : 'Will be set soon'} />
              <Info Icon={FiCalendar} label="Class days" value={batch?.classDays?.length ? batch.classDays.map(short).join(', ') : '—'} />
              <Info Icon={FiClock} label="Class time" value={batch?.classTime || '—'} />
              <Info Icon={FiInfo} label="Runs" value={batch?.startDate ? `${dateText(batch.startDate, { year: undefined })} – ${dateText(batch.endDate, { year: undefined })}` : '—'} />
            </dl>
          )}

          {/* Progress: one dot per class */}
          <div>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <p className="font-medium text-slate-700">
                {list.length ? <>{finished} of {list.length} classes done</> : recorded ? `${Math.round(pct)}% done` : 'Classes will show once the dates are set'}
              </p>
              {next && (
                <p className="text-xs text-slate-500">
                  Next: <span className="font-medium text-slate-700">{weekday(next.start, 'short')}, {dateText(next.start, { year: undefined })}, {clock(next.start)}</span> · {fromNow(next.start, now)}
                </p>
              )}
            </div>
            {list.length ? (
              <ol className="flex gap-1" aria-label="Classes">
                {list.map((c, i) => {
                  const s = classState(c, now);
                  const isNext = c === next;
                  return (
                    <li
                      key={c._id}
                      title={`${c.title} · ${dateText(c.start)}`}
                      className={`h-2 flex-1 rounded-full transition ${s === 'done' ? 'bg-teal-500' : isNext ? 'bg-teal-200 ring-2 ring-teal-400/40 motion-safe:animate-pulse' : 'bg-slate-100'}`}
                    >
                      <span className="sr-only">{`Class ${i + 1}: ${s === 'done' ? 'done' : isNext ? 'next' : 'upcoming'}`}</span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <Bar value={pct} />
            )}
          </div>

          <div className="mt-auto flex flex-wrap gap-2 pt-1">
            {state === 'checking' ? null : recorded ? (
              <Button href={`/learn/${course._id}`}><FiPlay size={14} aria-hidden="true" /> {pct > 0 ? 'Continue learning' : 'Start course'}</Button>
            ) : (
              <>
                <Button href="/dashboard/user/schedule"><FiCalendar size={14} aria-hidden="true" /> Class schedule</Button>
                <Button href="/dashboard/user/materials" variant="light"><FiFolder size={14} aria-hidden="true" /> Course materials</Button>
              </>
            )}
            <Button href={`/dashboard/user/courses/${course._id}/details`} variant="ghost">Course details</Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

const Info = ({ Icon, label, value }) => (
  <div className="bg-white px-3 py-2.5">
    <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400"><Icon size={11} aria-hidden="true" />{label}</dt>
    <dd className="mt-1 truncate font-semibold text-slate-800" title={typeof value === 'string' ? value : undefined}>{value}</dd>
  </div>
);
