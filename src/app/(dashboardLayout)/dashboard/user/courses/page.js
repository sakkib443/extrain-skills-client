'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { FiAlertCircle, FiBook, FiCalendar, FiClock, FiFolder, FiInfo, FiPlay, FiPlus } from 'react-icons/fi';
import { COURSE_STATES, classState, clock, courseState, dateText, mentorOf, useNow, useStudent, weekday } from '@/components/User/student';
import { Badge, Bar, Button, Card, Empty, ErrorNote, PageTitle, Skeleton } from '@/components/User/ui';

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

      {!loading && !error && courses.length === 0 && (
        <Card>
          <Empty
            Icon={FiBook}
            title="No course yet"
            text="When you join a course, it shows here with your batch, class days and mentor."
            action={<Button href="/courses">Browse courses</Button>}
          />
        </Card>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {loading && [0, 1].map((i) => <Skeleton key={i} className="h-[460px] rounded-2xl" />)}
        {!loading && courses.map((item) => <CourseCard key={item.e._id} {...item} now={now} />)}
        {!loading && courses.length > 0 && (
          <Link
            href="/courses"
            className="group flex min-h-[220px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-6 text-center transition hover:border-teal-300 hover:bg-teal-50/40"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 transition group-hover:scale-110 group-hover:bg-teal-100">
              <FiPlus size={20} aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-800">Learn something new</p>
            <p className="mt-0.5 text-xs text-slate-500">See all our courses</p>
          </Link>
        )}
      </div>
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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-900/[0.07]">
      {/* Course picture */}
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
        {course.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={course.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-500 to-emerald-500 text-5xl font-bold text-white">{(course.title || 'C').charAt(0)}</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur">
          {recorded ? 'Recorded course' : 'Live course'}
        </span>
        <Badge tone={COURSE_STATES[state].tone} className="absolute right-3 top-3 shadow-sm">{COURSE_STATES[state].label}</Badge>
        {batch && <span className="absolute bottom-3 left-3 rounded-md bg-slate-900/40 px-2 py-0.5 font-mono text-[11px] font-medium text-white backdrop-blur">{batch.id}</span>}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h2 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 outfit">{course.title}</h2>

        {!recorded && batch && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            {batch.classDays?.length > 0 && <span className="inline-flex items-center gap-1.5"><FiCalendar size={12} className="text-teal-600" aria-hidden="true" />{batch.classDays.map(short).join(', ')}</span>}
            {batch.classTime && <span className="inline-flex items-center gap-1.5"><FiClock size={12} className="text-teal-600" aria-hidden="true" />{batch.classTime}</span>}
          </div>
        )}

        {state === 'checking' ? (
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
            <FiAlertCircle size={14} className="mt-px flex-shrink-0" aria-hidden="true" />
            We are checking your payment. Your batch and classes open as soon as it is confirmed.
          </p>
        ) : (
          <div className="mt-4">
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700">
                {list.length ? `${finished} of ${list.length} classes` : recorded ? `${Math.round(pct)}% done` : 'Dates coming soon'}
              </span>
              {next && <span className="text-slate-500">Next: {weekday(next.start, 'short')}, {dateText(next.start, { year: undefined })}</span>}
            </div>
            {list.length ? (
              <ol className="flex gap-1" aria-label="Classes">
                {list.map((c, i) => {
                  const done = classState(c, now) === 'done';
                  const isNext = c === next;
                  return (
                    <li key={c._id} title={`${c.title} · ${dateText(c.start)}, ${clock(c.start)}`} className={`h-1.5 flex-1 rounded-full ${done ? 'bg-teal-500' : isNext ? 'bg-teal-300 motion-safe:animate-pulse' : 'bg-slate-100'}`}>
                      <span className="sr-only">{`Class ${i + 1}: ${done ? 'done' : isNext ? 'next' : 'upcoming'}`}</span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <Bar value={pct} />
            )}
          </div>
        )}

        {/* Mentor */}
        {mentor && (
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-gradient-to-r from-teal-50/80 via-slate-50 to-slate-50 p-3 ring-1 ring-inset ring-teal-100/60">
            {mentor.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mentor.image} alt={mentor.name} className="h-20 w-20 flex-shrink-0 rounded-full object-cover object-top shadow-md ring-4 ring-white transition duration-300 group-hover:scale-105" />
            ) : (
              <span className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 text-2xl font-bold text-white shadow-md ring-4 ring-white">{mentor.name.charAt(0)}</span>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-teal-600">Your mentor</p>
              <p className="truncate text-[15px] font-semibold text-slate-900 outfit">{mentor.name}</p>
              {mentor.designation && <p className="truncate text-xs text-slate-500">{mentor.designation}</p>}
            </div>
          </div>
        )}

        <div className="mt-auto pt-4">
          {state !== 'checking' && (
            recorded ? (
              <Button href={`/learn/${course._id}`} className="w-full"><FiPlay size={14} aria-hidden="true" /> {pct > 0 ? 'Continue learning' : 'Start course'}</Button>
            ) : (
              <Button href="/dashboard/user/schedule" className="w-full"><FiCalendar size={14} aria-hidden="true" /> Class schedule</Button>
            )
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            {!recorded && state !== 'checking' && (
              <Button href="/dashboard/user/materials" variant="light" className="!px-2"><FiFolder size={14} aria-hidden="true" /> Materials</Button>
            )}
            <Button href={`/dashboard/user/courses/${course._id}/details`} variant="light" className={`!px-2 ${recorded || state === 'checking' ? 'col-span-2' : ''}`}>
              <FiInfo size={14} aria-hidden="true" /> Details
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
