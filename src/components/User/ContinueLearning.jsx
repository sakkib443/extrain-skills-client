'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiArrowRight, FiClock, FiPlay } from 'react-icons/fi';
import { request } from './student';
import { Avatar, Bar, CourseThumb } from './ui';
import { mentorOf } from './student';

const minutes = (s) => (s > 0 ? `${Math.max(1, Math.round(s / 60))} min` : '');

// The signed-in student's id: saved user first, then the token
const studentIdOf = () => {
  try {
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    if (u._id) return u._id;
    const payload = JSON.parse(atob((localStorage.getItem('token') || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload._id || null;
  } catch { return null; }
};

// A recorded course the student is learning: where they stopped, and one button to carry on
export default function ContinueLearning({ enrollment }) {
  const course = enrollment?.courseId || {};
  const [info, setInfo] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const studentId = studentIdOf();
        const [l, p] = await Promise.all([
          request(`/lessons/course/${course._id}`),
          studentId ? request(`/lessons/progress/${course._id}/${studentId}`) : Promise.resolve(null),
        ]);
        const lessons = (l?.data || [])
          .filter((x) => x.isPublished !== false)
          .sort((a, b) => (a.moduleId?.order ?? 0) - (b.moduleId?.order ?? 0) || (a.order ?? 0) - (b.order ?? 0));
        const done = {};
        (p?.data?.progress || []).forEach((x) => { done[x.lessonId] = x; });
        const finished = lessons.filter((x) => done[x._id]?.isCompleted).length;
        const current = lessons.find((x) => !done[x._id]?.isCompleted) || lessons[lessons.length - 1];
        if (alive) setInfo({ total: lessons.length, finished, current, index: lessons.indexOf(current) + 1, watched: done[current?._id]?.watchedPercent || 0 });
      } catch {
        if (alive) setInfo({ total: 0, finished: 0 });
      }
    })();
    return () => { alive = false; };
  }, [course._id]);

  const started = (info?.finished || 0) > 0 || (info?.watched || 0) > 0 || (enrollment.completionPercent || 0) > 0;
  const allDone = info?.total > 0 && info.finished >= info.total;
  const pct = info?.total ? (info.finished / info.total) * 100 : enrollment.completionPercent || 0;
  const mentor = mentorOf(enrollment);

  return (
    <section className="relative h-full overflow-hidden rounded-xl border border-teal-100/80 bg-white p-5 shadow-lg shadow-teal-900/[0.05] sm:p-6" aria-label="Continue learning">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/70" />
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-teal-200/50 blur-3xl" />
      <div className="relative flex h-full flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700 shadow-sm ring-1 ring-inset ring-teal-200/70">
            <FiPlay size={11} aria-hidden="true" /> {allDone ? 'Course finished' : started ? 'Continue learning' : 'Start learning'}
          </span>
          <span className="text-xs font-medium text-slate-500">Recorded course</span>
        </div>

        <div className="flex items-start gap-4">
          <CourseThumb course={course} className="hidden h-20 w-32 flex-shrink-0 sm:block" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-teal-700">{course.title}</p>
            {info?.current ? (
              <>
                <h2 className="mt-1 text-xl font-bold leading-snug text-slate-900 outfit sm:text-2xl">{info.current.title}</h2>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-sm text-slate-500">
                  <span>Lesson {info.index} of {info.total}</span>
                  {info.current.videoDuration > 0 && <span className="inline-flex items-center gap-1"><FiClock size={12} aria-hidden="true" />{minutes(info.current.videoDuration)}</span>}
                  {info.watched > 0 && info.watched < 90 && <span>You watched {Math.round(info.watched)}%</span>}
                </p>
              </>
            ) : (
              <h2 className="mt-1 text-xl font-bold text-slate-900 outfit sm:text-2xl">{info ? 'Lessons are coming soon' : ' '}</h2>
            )}
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-[200px] flex-1 sm:max-w-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>{info?.total ? `${info.finished} of ${info.total} lessons done` : 'Progress'}</span>
              <span className="text-slate-700">{Math.round(pct)}%</span>
            </div>
            <div className="mt-1.5"><Bar value={pct} /></div>
            {mentor && (
              <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Avatar person={mentor} size="h-6 w-6" />{mentor.name}</p>
            )}
          </div>
          <Link href={`/learn/${course._id}`} className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-teal-600/25 transition hover:bg-teal-700">
            {allDone ? 'Review course' : started ? 'Continue course' : 'Start course'} <FiArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
