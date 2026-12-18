'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FiArrowLeft, FiBook, FiCalendar, FiCheck, FiClock, FiHash, FiLoader, FiSave, FiSearch, FiUser, FiUsers } from 'react-icons/fi';
import { API, Button, Field, Section, inputClass, useToast } from '@/components/Admin/course/adminUi';
import { Avatar, DayPicker, shortDate } from './batchShared';
import { parseTimes, timeText } from '@/lib/classTime';
import { sortDays } from './schedule';

const hdrs = () => ({ Authorization: `Bearer ${localStorage.getItem('token') || ''}` });
const EMPTY = { id: '', courseId: '', courseName: '', mentorId: '', name: '', startDate: '', endDate: '', startTime: '', endTime: '', classDays: [], maxStudents: '', status: 'upcoming' };
const idOf = (v) => (v && typeof v === 'object' ? v._id : v) || '';
const day = (d) => (d ? String(d).slice(0, 10) : '');

const fromBatch = (b) => {
  const [startTime, endTime] = parseTimes(b.classTime);
  return {
    ...EMPTY, id: b.id || '', courseId: idOf(b.courseId), courseName: b.courseName || '', mentorId: idOf(b.mentorId), name: b.name || '',
    startDate: day(b.startDate), endDate: day(b.endDate), startTime, endTime, classDays: b.classDays || [],
    maxStudents: b.maxStudents || '', status: b.status,
  };
};

// Creates a batch; with `batch` it edits that one
export default function BatchForm({ batch }) {
  const router = useRouter();
  const list = usePathname().replace(/\/(create|edit\/.*)$/, ''); // the admin's or the training manager's batches
  const [toast, toastNode] = useToast();
  const [saving, setSaving] = useState(false);
  const [courses, setCourses] = useState(null);
  const [mentors, setMentors] = useState([]);
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(() => (batch ? fromBatch(batch) : EMPTY));

  useEffect(() => {
    Promise.all([
      fetch(`${API}/courses?status=all`, { headers: hdrs() }).then((r) => r.json()),
      fetch(`${API}/mentors`, { headers: hdrs() }).then((r) => r.json()),
    ])
      .then(([c, m]) => {
        setCourses(c.data || []);
        setMentors(Array.isArray(m) ? m : m.data || []);
      })
      .catch(() => {
        setCourses([]);
        toast('Could not load courses and mentors. Refresh the page.', 'error');
      });
  }, [toast]);

  const set = (changes) => {
    setForm((f) => ({ ...f, ...changes }));
    setErrors((e) => {
      const left = { ...e };
      Object.keys(changes).forEach((k) => delete left[k]);
      return left;
    });
  };

  const course = courses?.find((c) => c._id === form.courseId);
  const mentor = mentors.find((m) => m._id === form.mentorId);
  const shown = useMemo(() => (courses || []).filter((c) => c.title?.toLowerCase().includes(search.toLowerCase())), [courses, search]);
  const batchName = form.name.trim() || (form.courseName && form.id.trim() ? `${form.courseName} - ${form.id.trim()}` : '');

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.courseId) found.courseId = 'Pick the course for this batch';
    if (!form.id.trim()) found.id = 'Give the batch an ID';
    if (!form.startDate) found.startDate = 'Choose the start date';
    if (!form.endDate) found.endDate = 'Choose the end date';
    else if (form.startDate && form.endDate < form.startDate) found.endDate = 'The end date is before the start date';
    const live = course?.type !== 'Recorded';
    if (live && !form.classDays.length) found.classDays = 'Pick at least one day';
    if (live && !form.startTime) found.startTime = 'Choose when the class starts';
    if (live && !form.endTime) found.endTime = 'Choose when the class ends';
    else if (form.startTime && form.endTime && form.endTime <= form.startTime) found.endTime = 'The end must be after the start';
    setErrors(found);
    if (Object.keys(found).length) {
      toast('Some details are missing. See the marked fields.', 'error');
      return;
    }
    setSaving(true);
    try {
      const { startTime, endTime, ...fields } = form;
      if (!batch) delete fields.status; // the server works it out from the dates
      const body = {
        ...fields,
        id: form.id.trim(),
        name: form.name.trim() || undefined,
        maxStudents: form.maxStudents ? Number(form.maxStudents) : batch ? null : undefined,
        classDays: sortDays(form.classDays),
        classTime: timeText(startTime, endTime),
      };
      const res = await fetch(batch ? `${API}/batches/${encodeURIComponent(batch.id)}` : `${API}/batches`, {
        method: batch ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', ...hdrs() },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Could not save the batch');
      router.push(list);
    } catch (err) {
      toast(err.message || 'Could not save the batch', 'error');
    } finally {
      setSaving(false);
    }
  };

  const invalid = (k) => (errors[k] ? 'border-red-400 focus:border-red-400 focus:ring-red-200' : '');

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href={list} aria-label="Back to batches" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50">
            <FiArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 outfit">{batch ? `Edit batch ${batch.id}` : 'Create Batch'}</h1>
            <p className="mt-0.5 text-sm text-slate-500">{batch ? 'Change the mentor, dates or class schedule.' : 'Pick the course, then set the dates and the class schedule.'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="light" onClick={() => router.push(list)}>Cancel</Button>
          <Button variant="teal" busy={saving} onClick={submit}>
            {saving ? <FiLoader className="animate-spin" size={15} /> : <FiSave size={15} />} {saving ? 'Saving…' : batch ? 'Save changes' : 'Create batch'}
          </Button>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Section title="1. Course" text="The course this batch will study.">
            <div className="relative mb-3">
              <FiSearch size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses" aria-label="Search courses" className={`${inputClass} pl-9`} />
            </div>
            {courses === null ? (
              <p className="flex items-center gap-2 text-sm text-slate-400"><FiLoader className="animate-spin" size={14} /> Loading courses…</p>
            ) : shown.length === 0 ? (
              <p className="text-sm text-slate-500">No course matches.</p>
            ) : (
              <div role="radiogroup" aria-label="Course" className={`grid max-h-[300px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 ${errors.courseId ? 'rounded-lg ring-2 ring-red-300 ring-offset-4' : ''}`}>
                {shown.map((c) => {
                  const on = form.courseId === c._id;
                  return (
                    <button
                      key={c._id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => set({ courseId: c._id, courseName: c.title })}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-left transition ${on ? 'border-[#0b7f79] bg-teal-50/60 ring-1 ring-[#0b7f79]' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                    >
                      <span className="h-11 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {c.image && <img src={c.image} alt="" className="h-full w-full object-cover" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-[13px] font-semibold ${on ? 'text-[#0b7f79]' : 'text-slate-800'}`}>{c.title}</span>
                        <span className="text-[11px] font-medium text-slate-500">{c.type || 'Course'}</span>
                      </span>
                      {on && <FiCheck size={16} className="shrink-0 text-[#0b7f79]" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            )}
            {errors.courseId && <p className="mt-2 text-xs font-medium text-red-600">{errors.courseId}</p>}
          </Section>

          <Section title="2. Batch details" text="The ID must be unique across all batches.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Batch ID" required error={errors.id} hint="e.g. WEB-01">
                <input value={form.id} onChange={(e) => set({ id: e.target.value })} placeholder="WEB-01" className={`${inputClass} font-mono uppercase ${invalid('id')}`} />
              </Field>
              <Field label="Batch name" hint="Optional">
                <input value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Web Development Batch 1" className={inputClass} />
              </Field>
              <Field label="Max students" hint="Optional. Empty means no limit">
                <input type="number" min={1} value={form.maxStudents} onChange={(e) => set({ maxStudents: e.target.value })} placeholder="No limit" className={inputClass} />
              </Field>
              <Field label="Mentor" hint="Optional">
                <select value={form.mentorId} onChange={(e) => set({ mentorId: e.target.value })} className={inputClass}>
                  <option value="">No mentor yet</option>
                  {mentors.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}{m.designation ? ` — ${m.designation}` : ''}</option>
                  ))}
                </select>
              </Field>
              {batch && (
                <Field label="Status">
                  <select value={form.status} onChange={(e) => set({ status: e.target.value })} className={inputClass}>
                    <option value="upcoming">Upcoming</option><option value="active">Active</option><option value="completed">Completed</option>
                  </select>
                </Field>
              )}
            </div>
          </Section>

          <Section title="3. Class schedule" text="The days and the time of the classes.">
            <div className="space-y-5">
              <Field label="Class days" required error={errors.classDays}>
                <DayPicker value={form.classDays} onChange={(classDays) => set({ classDays })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Class starts at" required error={errors.startTime}>
                  <input type="time" aria-label="Class starts at" value={form.startTime} onChange={(e) => set({ startTime: e.target.value })} className={`${inputClass} ${invalid('startTime')}`} />
                </Field>
                <Field label="Class ends at" required error={errors.endTime}>
                  <input type="time" aria-label="Class ends at" value={form.endTime} onChange={(e) => set({ endTime: e.target.value })} className={`${inputClass} ${invalid('endTime')}`} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Start date" required error={errors.startDate}>
                  <input type="date" aria-label="Start date" value={form.startDate} onChange={(e) => set({ startDate: e.target.value })} className={`${inputClass} ${invalid('startDate')}`} />
                </Field>
                <Field label="End date" required error={errors.endDate}>
                  <input type="date" aria-label="End date" value={form.endDate} min={form.startDate || undefined} onChange={(e) => set({ endDate: e.target.value })} className={`${inputClass} ${invalid('endDate')}`} />
                </Field>
              </div>
            </div>
          </Section>

        </div>

        {/* Preview */}
        <aside className="rounded-xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-24">
          <header className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-800">Preview</h2>
            <p className="text-xs text-slate-500">How this batch will look in the list</p>
          </header>
          <div className="space-y-4 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700"><FiHash size={17} /></span>
              <div className="min-w-0">
                <p className="truncate font-mono text-base font-bold uppercase text-slate-900">{form.id.trim() || 'BATCH-ID'}</p>
                <p className="truncate text-xs text-slate-500">{batchName || 'Batch name'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-2.5">
              <span className="flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-200 text-slate-400">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {course?.image ? <img src={course.image} alt="" className="h-full w-full object-cover" /> : <FiBook size={16} />}
              </span>
              <p className="min-w-0 flex-1 text-[13px] font-semibold text-slate-700">{course?.title || 'No course picked'}</p>
            </div>

            <dl className="space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-slate-500"><FiUser size={14} /> Mentor</dt>
                <dd className="flex items-center gap-2 font-medium text-slate-800">{mentor ? (<><Avatar src={mentor.image} name={mentor.name} size="h-6 w-6" />{mentor.name}</>) : <span className="text-slate-400">Not assigned</span>}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-slate-500"><FiUsers size={14} /> Seats</dt>
                <dd className="font-medium text-slate-800">{form.maxStudents || 'No limit'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-slate-500"><FiCalendar size={14} /> Dates</dt>
                <dd className="font-medium text-slate-800">{form.startDate ? shortDate(form.startDate) : '—'} → {form.endDate ? shortDate(form.endDate) : '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-slate-500"><FiClock size={14} /> Time</dt>
                <dd className="font-medium text-slate-800">{timeText(form.startTime, form.endTime) || '—'}</dd>
              </div>
            </dl>
            {form.classDays.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                {sortDays(form.classDays).map((d) => (
                  <span key={d} className="rounded-md bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-700">{d.slice(0, 3)}</span>
                ))}
              </div>
            )}
          </div>
        </aside>
      </form>
      {toastNode}
    </div>
  );
}
