'use client';

import { useCallback, useEffect, useState } from 'react';
import { parseTimes } from '@/lib/classTime';

// What the student pages share: one way to load the student's orders and classes, and the
// words and times they show. Class times are Bangladesh time wherever the student is.

export const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
export const TZ = 'Asia/Dhaka';

export const request = async (path) => {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) throw new Error(data.message || 'Something went wrong');
  return data;
};

export const taka = (n) => `৳${Math.round(n || 0).toLocaleString('en-IN')}`;
export const dateText = (d, opts = {}) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ, ...opts });
export const weekday = (d, style = 'long') => new Date(d).toLocaleDateString('en-GB', { weekday: style, timeZone: TZ });
export const clock = (d) => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ });
const dayKey = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }); // 2026-12-30

// "in 3 days", "in 5 hours", "tomorrow"
export const fromNow = (d, now = Date.now()) => {
  const min = Math.round((new Date(d) - now) / 60000);
  if (min <= 0) return 'now';
  if (min < 60) return `in ${min} min`;
  const days = Math.round((new Date(dayKey(d)) - new Date(dayKey(now))) / 86400000);
  if (days === 0) return `in ${Math.round(min / 60)} h`;
  if (days === 1) return 'tomorrow';
  return `in ${days} days`;
};

// An online payment that never went through is not an order (it stays under Incomplete Orders)
const isOrder = (e) => !(e.payment?.method === 'sslcommerz' && e.payment?.status !== 'paid' && e.status === 'pending');

export const paidOf = (e) => {
  const p = e.payment || {};
  if (p.status === 'refunded') return 0;
  if (typeof p.paidAmount === 'number') return p.paidAmount;
  return p.status === 'paid' ? p.amount || 0 : 0;
};

// The order as the student sees it
export const courseState = (e) => {
  if (e.status === 'active') return e.studentStatus === 'completed' ? 'completed' : 'learning';
  if (e.status === 'completed') return 'completed';
  if (e.status === 'cancelled') return 'cancelled';
  return 'checking';
};
export const COURSE_STATES = {
  learning: { label: 'Learning', tone: 'teal' },
  completed: { label: 'Completed', tone: 'sky' },
  checking: { label: 'Payment being checked', tone: 'amber' },
  cancelled: { label: 'Cancelled', tone: 'slate' },
};

export const CHANNELS = { sslcommerz: 'Online (SSLCommerz)', bkash: 'bKash', manual: 'Send Money', free: 'Free' };
const CARDS = { VISA: 'Visa', MASTER: 'Mastercard', AMEX: 'Amex', UNIONPAY: 'UnionPay' };
export const channelOf = (e) => {
  const card = e.payment?.gatewayData?.cardType;
  if (card && !/^DEMO/i.test(card)) {
    const [code, ...rest] = String(card).split('-');
    const name = rest.join('-').trim();
    if (CARDS[code]) return `${CARDS[code]}${name ? ` (${name})` : ''}`;
    return (name || code).replace(/^bkash$/i, 'bKash').replace(/^nagad$/i, 'Nagad').replace(/^rocket$/i, 'Rocket');
  }
  return CHANNELS[e.payment?.method] || 'Payment';
};

export const mentorOf = (e) => e?.batchId?.mentorId?.name ? e.batchId.mentorId : e?.courseId?.mentor?.name ? e.courseId.mentor : null;

// Classes: the date is the day, the times are Bangladesh time ("20:00")
const at = (date, time) => {
  const day = String(date).slice(0, 10);
  return /^\d{1,2}:\d{2}$/.test(time || '') ? new Date(`${day}T${time.padStart(5, '0')}:00+06:00`) : new Date(`${day}T00:00:00+06:00`);
};
export const classState = (c, now = Date.now()) => {
  if (c.status === 'cancelled') return 'cancelled';
  if (c.status === 'completed' || now > +c.end) return 'done';
  if (c.status === 'ongoing' || (now >= +c.start - 10 * 60000 && now <= +c.end)) return 'live';
  if (dayKey(c.start) === dayKey(now)) return 'today';
  return 'upcoming';
};
export const CLASS_STATES = {
  live: { label: 'Live now', tone: 'rose' },
  today: { label: 'Today', tone: 'amber' },
  upcoming: { label: 'Upcoming', tone: 'teal' },
  done: { label: 'Done', tone: 'slate' },
  cancelled: { label: 'Cancelled', tone: 'slate' },
};
export const canJoin = (c, now = Date.now()) => Boolean(c.meetingLink) && c.status !== 'cancelled' && now <= +c.end;

// The next class of a batch: its next class day at its usual time, or the day of a class folder if that comes
// first. A folder already made for that day gives the class its name and link.
export const nextClassOf = (e, folders, now = Date.now()) => {
  const batch = e?.batchId;
  if (!batch?.classDays?.length || !batch.startDate || batch.status === 'completed') return null;
  const [from, to] = parseTimes(batch.classTime);
  const dayOf = (d) => new Date(d).toISOString().slice(0, 10);
  const today = dayKey(now);
  const first = today > dayOf(batch.startDate) ? today : dayOf(batch.startDate);
  for (let i = 0; i < 15; i++) {
    const date = dayOf(Date.parse(first) + i * 86400000);
    const folder = folders.find((c) => dayOf(c.date) === date && c.status !== 'cancelled');
    const planned = batch.classDays.includes(new Date(date).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })) && (!batch.endDate || date <= dayOf(batch.endDate));
    const end = at(date, to || '23:59');
    if ((folder || planned) && +end >= now) {
      return { _id: `${batch._id}-${date}`, title: folder?.title || e.courseId?.title || 'Class', topic: folder?.topic, meetingLink: folder?.meetingLink, start: at(date, from), end, course: batch.name || batch.id, mentor: mentorOf(e) };
    }
  }
  return null;
};

// How much of the batch's time has passed, in percent
export const batchPassed = (batch, now = Date.now()) => {
  const start = Date.parse(batch?.startDate);
  const end = Date.parse(batch?.endDate) + 86400000;
  return end > start ? Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100)) : 0;
};

export const WEEK = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

// The student's orders (and, when asked, the classes of their batches)
export const useStudent = ({ classes: withClasses = false } = {}) => {
  const [state, setState] = useState({ loading: true, error: '', enrollments: [], classes: [] });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const { data } = await request('/enrollments/my-enrollments');
      const enrollments = (data || []).filter((e) => e.courseId && isOrder(e));
      let classes = [];
      const batches = [...new Set(enrollments.filter((e) => e.status === 'active' && e.batchId?._id).map((e) => e.batchId._id))];
      if (withClasses && batches.length) {
        const r = await request(`/classes/student/schedule?batchIds=${batches.join(',')}`);
        classes = (r.data || []).map((c) => {
          const enrollment = enrollments.find((e) => e.batchId?._id === (c.batchId?._id || c.batchId));
          return {
            ...c,
            start: at(c.date, c.startTime),
            end: at(c.date, c.endTime || c.startTime),
            course: c.courseId?.title || enrollment?.courseId?.title || '',
            batch: c.batchId?.name || enrollment?.batchId?.name || '',
            mentor: (c.mentorId?.firstName && { name: `${c.mentorId.firstName} ${c.mentorId.lastName || ''}`.trim() }) || mentorOf(enrollment),
          };
        });
      }
      setState({ loading: false, error: '', enrollments, classes });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message || 'Could not load your data' }));
    }
  }, [withClasses]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
};

// The time now, moving on every `ms` (for countdowns and "live now")
export const useNow = (ms = 1000) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
};

const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

// "Add to Google Calendar" for one class
export const calendarLink = (c) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: `${c.title}${c.course ? ` · ${c.course}` : ''}`,
    dates: `${stamp(c.start)}/${stamp(c.end)}`,
    details: [c.topic, 'Extrain Skills live class. The class link is on your dashboard.'].filter(Boolean).join('\n\n'),
    ctz: TZ,
  })}`;

// All the classes as one calendar file (phone and computer calendars open it)
export const downloadCalendar = (classes, name = 'class-schedule') => {
  const esc = (s = '') => String(s).replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Extrain Skills//Class schedule//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const c of classes) {
    if (c.status === 'cancelled') continue;
    lines.push('BEGIN:VEVENT', `UID:${c._id}@extrainskills.com`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(c.start)}`, `DTEND:${stamp(c.end)}`,
      `SUMMARY:${esc(`${c.title}${c.course ? ` · ${c.course}` : ''}`)}`, `DESCRIPTION:${esc(c.topic || '')}`,
      'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Class starts in 30 minutes', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${name}.ics` });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const greeting = () => {
  const h = Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: TZ }));
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};
