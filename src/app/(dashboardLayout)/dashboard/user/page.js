'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { FiAlertCircle, FiBook, FiCalendar, FiCheckCircle, FiChevronRight, FiClock, FiCreditCard, FiUsers } from 'react-icons/fi';
import NextClass from '@/components/User/NextClass';
import {
  COURSE_STATES, CLASS_STATES, channelOf, classState, clock, courseState, dateText, fromNow, greeting, paidOf, taka, useNow, useStudent, weekday,
} from '@/components/User/student';
import { Badge, Bar, Button, Card, CardHead, CourseThumb, Empty, ErrorNote, MoreLink, PageTitle, Skeleton, StatStrip, WeekStrip } from '@/components/User/ui';

export default function StudentOverview() {
  const { loading, error, enrollments, classes, reload } = useStudent({ classes: true });
  const now = useNow(30000);
  // The dashboard renders only in the browser (after the sign-in check), so the stored user can be read at once
  const [me] = useState(() => {
    let name = 'Student';
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}');
      name = u.firstName || u.name?.split(' ')[0] || name;
    } catch { /* keep the default */ }
    return { name, hello: greeting(), today: dateText(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) };
  });

  const view = useMemo(() => {
    const mine = enrollments.filter((e) => ['learning', 'completed'].includes(courseState(e)));
    const checking = enrollments.filter((e) => courseState(e) === 'checking');
    const list = classes.filter((c) => c.status !== 'cancelled').sort((a, b) => a.start - b.start);
    const upcoming = list.filter((c) => +c.end >= now);
    const next = upcoming[0];
    const done = list.length - upcoming.length;
    const sameBatch = (c) => list.filter((x) => (x.batchId?._id || x.batchId) === (c.batchId?._id || c.batchId));
    const paid = enrollments.reduce((s, e) => s + paidOf(e), 0);
    const due = enrollments.filter((e) => e.status !== 'cancelled').reduce((s, e) => s + Math.max(0, (e.payment?.amount || 0) - paidOf(e)), 0);
    const payments = [...enrollments].sort((a, b) => new Date(b.payment?.paidAt || b.createdAt) - new Date(a.payment?.paidAt || a.createdAt));
    const batch = mine.find((e) => e.batchId?.classDays?.length)?.batchId;

    const courses = mine.map((e) => {
      const of = list.filter((c) => (c.batchId?._id || c.batchId) === e.batchId?._id);
      const finished = of.filter((c) => +c.end < now).length;
      return { e, total: of.length, finished, pct: of.length ? (finished / of.length) * 100 : 0 };
    });

    return {
      mine, checking, courses, upcoming, next, done, total: list.length, paid, due, payments, batch,
      nextNumber: next ? sameBatch(next).indexOf(next) + 1 : 0,
      nextTotal: next ? sameBatch(next).length : 0,
    };
  }, [enrollments, classes, now]);

  const stats = [
    {
      label: 'My courses', Icon: FiBook, tint: 'bg-teal-50 text-teal-600',
      value: view.mine.length,
      note: view.checking.length ? `${view.checking.length} waiting for payment check` : view.mine.length ? 'Learning now' : 'No course yet',
    },
    {
      label: 'Next class', Icon: FiCalendar, tint: 'bg-sky-50 text-sky-600',
      value: view.next ? dateText(view.next.start, { year: undefined }) : '—',
      note: view.next ? `${weekday(view.next.start, 'short')}, ${clock(view.next.start)} · ${fromNow(view.next.start, now)}` : 'No class planned yet',
    },
    {
      label: 'Classes done', Icon: FiCheckCircle, tint: 'bg-emerald-50 text-emerald-600',
      value: view.total ? `${view.done}/${view.total}` : '0',
      note: view.total ? `${view.total - view.done} classes to go` : 'Classes show once planned',
    },
    {
      label: 'Paid', Icon: FiCreditCard, tint: 'bg-violet-50 text-violet-600',
      value: taka(view.paid),
      note: view.due ? `${taka(view.due)} ${view.checking.length ? 'being checked' : 'due'}` : 'Nothing due',
    },
  ];

  const hasNothing = !loading && !error && enrollments.length === 0;

  return (
    <div className="w-full space-y-4">
      <PageTitle kicker={me.today || ' '} title={me.name ? `${me.hello}, ${me.name}` : 'Overview'} onRefresh={reload} loading={loading} />
      <ErrorNote>{error}</ErrorNote>

      {view.checking.map((e) => (
        <div key={e._id} className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-800">
          <FiAlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          <p>
            We are checking your payment for <span className="font-semibold">{e.courseId?.title}</span>. Your classes will show here as soon as it is confirmed.
          </p>
        </div>
      ))}

      <StatStrip stats={stats} loading={loading} />

      {hasNothing ? (
        <Card>
          <Empty
            Icon={FiBook}
            title="You have not joined a course yet"
            text="Pick a course you like. Once your payment is done, your classes, schedule and payments all show here."
            action={<Button href="/courses">Browse courses</Button>}
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {loading ? <Skeleton className="h-[290px]" /> : <NextClass cls={view.next} number={view.nextNumber} total={view.nextTotal} />}
            </div>

            <Card className="flex flex-col">
              <CardHead title="My courses" note="Your learning so far" action={<MoreLink href="/dashboard/user/courses" />} />
              <ul className="mt-3 flex-1 divide-y divide-slate-100">
                {loading && [0, 1].map((i) => <li key={i} className="px-4 py-3"><Skeleton className="h-14" /></li>)}
                {!loading && view.courses.length === 0 && (
                  <li className="px-4 py-10 text-center text-sm text-slate-400">Your course shows here once the payment is confirmed</li>
                )}
                {!loading && view.courses.map(({ e, total, finished, pct }) => (
                  <li key={e._id}>
                    <Link href="/dashboard/user/courses" className="group block px-4 py-3 transition hover:bg-slate-50/70">
                      <div className="flex items-center gap-3">
                        <CourseThumb course={e.courseId} className="h-11 w-14" />
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800 group-hover:text-teal-700">{e.courseId?.title}</p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">{e.batchId?.name || 'Batch will be set soon'}</p>
                        </div>
                        <FiChevronRight size={16} className="flex-shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600" aria-hidden="true" />
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <Bar value={pct} />
                        <span className="whitespace-nowrap text-xs font-medium text-slate-500">{total ? `${finished}/${total} classes` : COURSE_STATES[courseState(e)].label}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHead
                title="Upcoming classes"
                note={loading ? 'Loading…' : view.upcoming.length ? `${view.upcoming.length} classes left` : 'No class planned yet'}
                action={<MoreLink href="/dashboard/user/schedule">Full schedule</MoreLink>}
              />
              <ul className="mt-2 divide-y divide-slate-100">
                {loading && [0, 1, 2].map((i) => <li key={i} className="px-4 py-3"><Skeleton className="h-12" /></li>)}
                {!loading && view.upcoming.length === 0 && (
                  <li className="px-4 py-10 text-center text-sm text-slate-400">The class dates of your batch will show here</li>
                )}
                {!loading && view.upcoming.slice(0, 5).map((c) => {
                  const s = classState(c, now);
                  return (
                    <li key={c._id} className="flex items-center gap-4 px-4 py-3">
                      <div className={`w-12 flex-shrink-0 rounded-lg py-1.5 text-center ring-1 ring-inset ${s === 'live' || s === 'today' ? 'bg-teal-50 ring-teal-200' : 'bg-slate-50 ring-slate-200/70'}`}>
                        <p className="text-[10px] font-semibold uppercase text-slate-500">{weekday(c.start, 'short')}</p>
                        <p className="text-lg font-bold leading-tight text-slate-800 outfit">{dateText(c.start, { day: 'numeric', month: undefined, year: undefined })}</p>
                        <p className="text-[10px] font-medium text-slate-500">{dateText(c.start, { day: undefined, month: 'short', year: undefined })}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">{c.title}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1"><FiClock size={11} aria-hidden="true" />{clock(c.start)} – {clock(c.end)}</span>
                          {c.course && <span className="hidden truncate sm:inline">· {c.course}</span>}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 flex-col items-end gap-1">
                        <Badge tone={CLASS_STATES[s].tone} dot={s === 'live'}>{CLASS_STATES[s].label}</Badge>
                        {s === 'upcoming' && <span className="text-[11px] text-slate-400">{fromNow(c.start, now)}</span>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>

            <div className="space-y-4">
              <Card className="p-4">
                <h2 className="text-base font-semibold text-slate-800 outfit">Class days</h2>
                {loading ? <Skeleton className="mt-3 h-20" /> : view.batch ? (
                  <>
                    <p className="mt-0.5 text-sm text-slate-500">Every week, {view.batch.classTime || 'time to be set'}</p>
                    <div className="mt-3"><WeekStrip days={view.batch.classDays} today={weekday(now)} /></div>
                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <FiUsers size={13} className="flex-shrink-0 text-slate-400" aria-hidden="true" />
                      <span className="truncate"><span className="font-semibold text-slate-700">{view.batch.name || view.batch.id}</span> · {dateText(view.batch.startDate, { year: undefined })} – {dateText(view.batch.endDate)}</span>
                    </div>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">Your class days show here once you are in a batch.</p>
                )}
              </Card>

              <Card>
                <CardHead title="Payments" action={<MoreLink href="/dashboard/user/payments" />} />
                <ul className="mt-2 divide-y divide-slate-100 pb-1">
                  {loading && <li className="px-4 py-3"><Skeleton className="h-10" /></li>}
                  {!loading && view.payments.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-400">No payment yet</li>}
                  {!loading && view.payments.slice(0, 2).map((e) => {
                    const paid = e.payment?.status === 'paid';
                    return (
                      <li key={e._id} className="flex items-center gap-3 px-4 py-3">
                        <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${paid ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                          <FiCreditCard size={15} aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-800">{e.courseId?.title}</p>
                          <p className="truncate text-xs text-slate-500">{channelOf(e)} · {dateText(e.payment?.paidAt || e.createdAt, { year: undefined })}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-slate-800 outfit">{taka(e.payment?.amount)}</p>
                          <p className={`text-[11px] font-medium ${paid ? 'text-emerald-600' : 'text-amber-600'}`}>{paid ? 'Paid' : 'Being checked'}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
