'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiClock, FiDownload, FiFolder, FiGrid, FiList, FiPlayCircle, FiPlus, FiUsers, FiVideo } from 'react-icons/fi';
import NextClass from '@/components/User/NextClass';
import {
  CLASS_STATES, TZ, calendarLink, canJoin, classState, clock, dateText, downloadCalendar, fromNow, mentorOf, useNow, useStudent, weekday,
} from '@/components/User/student';
import { Avatar, Badge, Button, Card, Empty, ErrorNote, PageTitle, Skeleton, WeekStrip } from '@/components/User/ui';

const toggle = (on) => `rounded-md px-3 py-1.5 text-sm font-medium transition ${on ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`;
const monthKey = (d) => new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: '2-digit', timeZone: TZ }); // 2026-12
const recordingsOf = (c) => [...(c.recordings || []), ...(c.recordingUrl && !(c.recordings || []).some((r) => r.url === c.recordingUrl) ? [{ title: 'Recording', url: c.recordingUrl }] : [])];

export default function ClassSchedule() {
  const { loading, error, enrollments, classes, reload } = useStudent({ classes: true });
  const now = useNow(30000);
  const [view, setView] = useState('list');
  const [show, setShow] = useState('upcoming');
  const [month, setMonth] = useState(null);

  const data = useMemo(() => {
    const all = [...classes].sort((a, b) => a.start - b.start);
    const live = all.filter((c) => c.status !== 'cancelled');
    const numbered = new Map();
    for (const c of live) {
      const batch = c.batchId?._id || c.batchId;
      numbered.set(c._id, live.filter((x) => (x.batchId?._id || x.batchId) === batch).indexOf(c) + 1);
    }
    const upcoming = live.filter((c) => +c.end >= now);
    const done = all.filter((c) => +c.end < now || c.status === 'cancelled');
    const next = upcoming[0];
    const batches = enrollments.filter((e) => e.status === 'active' && e.batchId?._id).map((e) => ({ batch: e.batchId, course: e.courseId, mentor: mentorOf(e) }));
    return { all, upcoming, done, next, numbered, batches, nextTotal: next ? live.filter((x) => (x.batchId?._id || x.batchId) === (next.batchId?._id || next.batchId)).length : 0 };
  }, [classes, enrollments, now]);

  // The month view opens on the month of the next class, until the student moves it
  const shownMonth = month || (data.all.length ? monthKey((data.next || data.all[data.all.length - 1]).start) : null);

  const shown = show === 'upcoming' ? data.upcoming : show === 'done' ? [...data.done].reverse() : data.all;
  const groups = useMemo(() => {
    const out = [];
    for (const c of shown) {
      const label = new Date(c.start).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: TZ });
      if (!out.length || out[out.length - 1].label !== label) out.push({ label, items: [] });
      out[out.length - 1].items.push(c);
    }
    return out;
  }, [shown]);

  const noBatch = !loading && !error && data.batches.length === 0;

  return (
    <div className="w-full space-y-4">
      <PageTitle title="Class Schedule" note="All times are Bangladesh time (GMT+6)" onRefresh={reload} loading={loading}>
        {data.upcoming.length > 0 && (
          <Button variant="light" onClick={() => downloadCalendar(data.upcoming)}>
            <FiDownload size={14} aria-hidden="true" /> Add all to calendar
          </Button>
        )}
      </PageTitle>
      <ErrorNote>{error}</ErrorNote>

      {noBatch ? (
        <Card>
          <Empty
            Icon={FiCalendar}
            title={enrollments.length ? 'Your batch is being set' : 'No classes yet'}
            text={enrollments.length ? 'Once you are put in a batch, every class with its date and time shows here.' : 'Join a course and your class schedule shows here.'}
            action={!enrollments.length && <Button href="/courses">Browse courses</Button>}
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">{loading ? <Skeleton className="h-[290px]" /> : <NextClass cls={data.next} number={data.next && data.numbered.get(data.next._id)} total={data.nextTotal} />}</div>
            <div className="space-y-4">
              {loading && <Skeleton className="h-[290px]" />}
              {!loading && data.batches.map(({ batch, course, mentor }) => (
                <Card key={batch._id} className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Your batch</p>
                  <h2 className="mt-1 text-base font-semibold text-slate-800 outfit">{batch.name || batch.id}</h2>
                  <p className="truncate text-sm text-slate-500">{course?.title}</p>
                  <div className="mt-3"><WeekStrip days={batch.classDays} today={weekday(now)} /></div>
                  <dl className="mt-3 space-y-2 text-sm">
                    <Row Icon={FiClock} label="Time">{batch.classTime || '—'}</Row>
                    <Row Icon={FiCalendar} label="Runs">{dateText(batch.startDate, { year: undefined })} – {dateText(batch.endDate)}</Row>
                    <Row Icon={FiUsers} label="Batch ID"><span className="font-mono text-xs">{batch.id}</span></Row>
                  </dl>
                  {mentor && (
                    <div className="mt-3 flex items-center gap-2.5 border-t border-slate-100 pt-3">
                      <Avatar person={mentor} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{mentor.name}</p>
                        <p className="truncate text-xs text-slate-500">{mentor.designation || 'Mentor'}</p>
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
              {view === 'list' ? (
                <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Which classes">
                  {[['upcoming', 'Upcoming', data.upcoming.length], ['done', 'Done', data.done.length], ['all', 'All', data.all.length]].map(([key, label, n]) => (
                    <button key={key} onClick={() => setShow(key)} aria-pressed={show === key} className={toggle(show === key)}>
                      {label} <span className="ml-1 text-xs text-slate-400">{n}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <MonthNav month={shownMonth} setMonth={setMonth} />
              )}
              <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="View">
                <button onClick={() => setView('list')} aria-pressed={view === 'list'} className={`${toggle(view === 'list')} inline-flex items-center gap-1.5`}><FiList size={14} aria-hidden="true" /> List</button>
                <button onClick={() => setView('month')} aria-pressed={view === 'month'} className={`${toggle(view === 'month')} inline-flex items-center gap-1.5`}><FiGrid size={14} aria-hidden="true" /> Month</button>
              </div>
            </div>

            {loading ? (
              <div className="space-y-3 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
            ) : view === 'month' ? (
              <MonthGrid month={shownMonth} classes={data.all} numbered={data.numbered} now={now} />
            ) : shown.length === 0 ? (
              <Empty Icon={FiCalendar} title={show === 'done' ? 'No class done yet' : 'No class left'} text={show === 'done' ? 'Classes you have had show here, with their recordings.' : 'All the classes of your batch are done.'} />
            ) : (
              groups.map((g) => (
                <div key={g.label}>
                  <p className="sticky top-[64px] z-10 border-b border-slate-100 bg-slate-50/95 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500 backdrop-blur">{g.label}</p>
                  <ul className="divide-y divide-slate-100">
                    {g.items.map((c) => <ClassRow key={c._id} c={c} number={data.numbered.get(c._id)} now={now} />)}
                  </ul>
                </div>
              ))
            )}
          </Card>
        </>
      )}
    </div>
  );
}

const Row = ({ Icon, label, children }) => (
  <div className="flex items-center justify-between gap-3">
    <dt className="flex items-center gap-2 text-slate-500"><Icon size={13} className="text-slate-400" aria-hidden="true" />{label}</dt>
    <dd className="text-right font-medium text-slate-800">{children}</dd>
  </div>
);

function ClassRow({ c, number, now }) {
  const s = classState(c, now);
  const recs = recordingsOf(c);
  const highlight = s === 'live' || s === 'today';
  return (
    <li className={`flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center ${highlight ? 'bg-teal-50/40' : ''} ${s === 'cancelled' ? 'opacity-60' : ''}`}>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className={`w-14 flex-shrink-0 rounded-lg py-1.5 text-center ring-1 ring-inset ${highlight ? 'bg-white ring-teal-200' : s === 'done' ? 'bg-slate-50 ring-slate-100' : 'bg-slate-50 ring-slate-200/70'}`}>
          <p className="text-[10px] font-semibold uppercase text-slate-500">{weekday(c.start, 'short')}</p>
          <p className={`text-xl font-bold leading-tight outfit ${s === 'done' ? 'text-slate-400' : 'text-slate-800'}`}>{dateText(c.start, { day: 'numeric', month: undefined, year: undefined })}</p>
          <p className="text-[10px] font-medium text-slate-500">{dateText(c.start, { day: undefined, month: 'short', year: undefined })}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {number ? <span className="text-xs font-semibold text-teal-700">#{number}</span> : null}
            <span className={`text-sm font-semibold ${s === 'done' ? 'text-slate-600' : 'text-slate-800'}`}>{c.title.replace(/^Class \d+:\s*/, '')}</span>
          </p>
          {c.topic && <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{c.topic}</p>}
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1"><FiClock size={11} aria-hidden="true" />{clock(c.start)} – {clock(c.end)}</span>
            {s === 'upcoming' && <span>{fromNow(c.start, now)}</span>}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <Badge tone={CLASS_STATES[s].tone} dot={s === 'live'}>{CLASS_STATES[s].label}</Badge>
        {canJoin(c, now) && (
          <Button href={c.meetingLink} className="!py-1.5"><FiVideo size={13} aria-hidden="true" /> Join</Button>
        )}
        {s === 'done' && recs.map((r, i) => (
          <Button key={r.url} href={r.url} variant="light" className="!py-1.5"><FiPlayCircle size={13} aria-hidden="true" /> {recs.length > 1 ? `Part ${i + 1}` : 'Recording'}</Button>
        ))}
        {s === 'done' && !recs.length && c.status !== 'cancelled' && <span className="text-xs text-slate-400">Recording coming soon</span>}
        {c.materials?.length > 0 && (
          <Link href={`/dashboard/user/materials/${c.batchId?._id || c.batchId}/${c._id}`} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">
            <FiFolder size={13} aria-hidden="true" /> {c.materials.length}
          </Link>
        )}
        {(s === 'upcoming' || s === 'today') && (
          <a href={calendarLink(c)} target="_blank" rel="noopener noreferrer" title="Add to Google Calendar" aria-label={`Add ${c.title} to Google Calendar`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-teal-700">
            <FiPlus size={15} aria-hidden="true" />
          </a>
        )}
      </div>
    </li>
  );
}

function MonthNav({ month, setMonth }) {
  if (!month) return <span />;
  const [y, m] = month.split('-').map(Number);
  const move = (d) => {
    const t = new Date(Date.UTC(y, m - 1 + d, 1));
    setMonth(`${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}`);
  };
  return (
    <div className="flex items-center gap-1">
      <button onClick={() => move(-1)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Previous month"><FiChevronLeft size={16} /></button>
      <p className="min-w-[140px] text-center text-sm font-semibold text-slate-800 outfit">{new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</p>
      <button onClick={() => move(1)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Next month"><FiChevronRight size={16} /></button>
    </div>
  );
}

// A month on a grid that starts on Saturday, with the classes on their days
function MonthGrid({ month, classes, numbered, now }) {
  if (!month) return null;
  const [y, m] = month.split('-').map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 1) % 7; // Saturday first
  const today = new Date(now).toLocaleDateString('en-CA', { timeZone: TZ });
  const byDay = new Map();
  for (const c of classes) {
    const k = new Date(c.start).toLocaleDateString('en-CA', { timeZone: TZ });
    byDay.set(k, [...(byDay.get(k) || []), c]);
  }
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  return (
    <div className="p-3 sm:p-4">
      <div className="grid grid-cols-7 gap-1 pb-1 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => <div key={d} className="py-1">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={i} className="min-h-[64px] rounded-lg sm:min-h-[84px]" />;
          const key = `${month}-${String(d).padStart(2, '0')}`;
          const list = byDay.get(key) || [];
          const isToday = key === today;
          return (
            <div key={i} className={`min-h-[64px] rounded-lg border p-1.5 sm:min-h-[84px] ${list.length ? 'border-teal-100 bg-teal-50/40' : 'border-slate-100'} ${isToday ? 'ring-2 ring-teal-400' : ''}`}>
              <p className={`text-xs font-semibold ${isToday ? 'text-teal-700' : 'text-slate-500'}`}>{d}</p>
              {list.map((c) => {
                const s = classState(c, now);
                return (
                  <p
                    key={c._id}
                    title={`${c.title} · ${clock(c.start)}`}
                    className={`mt-1 truncate rounded px-1 py-0.5 text-[10px] font-semibold sm:text-[11px] ${s === 'done' ? 'bg-slate-100 text-slate-500' : s === 'cancelled' ? 'bg-slate-100 text-slate-400 line-through' : s === 'live' ? 'bg-rose-500 text-white' : 'bg-teal-600 text-white'}`}
                  >
                    <span className="hidden sm:inline">#{numbered.get(c._id) || ''} · </span>{clock(c.start).replace(':00', '')}
                  </p>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-teal-600" /> Class</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-200" /> Done</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm ring-2 ring-teal-400" /> Today</span>
      </p>
    </div>
  );
}
