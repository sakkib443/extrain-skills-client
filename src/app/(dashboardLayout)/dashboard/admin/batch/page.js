'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiBook, FiCalendar, FiClock, FiEdit2, FiHash, FiPlus, FiRefreshCw, FiSearch, FiTrash2, FiUserPlus, FiUsers } from 'react-icons/fi';
import { API, Button, ConfirmBox, Field, Modal, authHeaders, inputClass, useToast } from '@/components/Admin/course/adminUi';
import { Avatar, StatusBadge, WEEKDAYS, shortDate } from './batchShared';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];
const th = 'px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500';
const idOf = (v) => (v && typeof v === 'object' ? v._id : v);

export default function AllBatchesPage() {
  const base = usePathname().replace(/\/$/, '');
  const [toast, toastNode] = useToast();
  const [batches, setBatches] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const [removing, setRemoving] = useState(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [pick, setPick] = useState({ enrollment: '', batch: '' });

  const load = async () => {
    setLoading(true);
    try {
      const get = (path) => fetch(`${API}/${path}`, { headers: authHeaders() }).then((r) => r.json());
      const [b, e, m] = await Promise.all([get('batches'), get('enrollments/all'), get('mentors')]);
      setBatches(b.data || []);
      setEnrollments(e.data || []);
      setMentors(Array.isArray(m) ? m : m.data || []);
    } catch {
      toast('Could not load the batches. Try Refresh.', 'error');
    } finally {
      setLoading(false);
    }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const unassigned = useMemo(() => enrollments.filter((e) => !e.batchId && e.status === 'active'), [enrollments]);
  const seatsUsed = (batch) => enrollments.filter((e) => idOf(e.batchId) === batch._id).length;

  const counts = useMemo(() => {
    const c = { all: batches.length, active: 0, upcoming: 0, completed: 0 };
    batches.forEach((b) => { if (c[b.status] !== undefined) c[b.status] += 1; });
    return c;
  }, [batches]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((b) => (tab === 'all' || b.status === tab) && (!q || [b.id, b.name, b.courseName, b.courseId?.title].some((v) => v?.toLowerCase().includes(q))));
  }, [batches, tab, search]);

  const mentorOf = (b) => mentors.find((m) => m._id === idOf(b.mentorId)) || (typeof b.mentorId === 'object' ? b.mentorId : null);

  const send = async (url, method, body) => {
    const res = await fetch(`${API}/${url}`, { method, headers: authHeaders(), body: body ? JSON.stringify(body) : undefined });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Something went wrong');
    return data;
  };

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await send(`batches/${removing.id}`, 'DELETE');
      toast('Batch deleted');
      setRemoving(null);
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const assign = async () => {
    if (!pick.enrollment || !pick.batch) return toast('Choose a student and a batch', 'error');
    setSaving(true);
    try {
      await send(`enrollments/${pick.enrollment}`, 'PATCH', { batchId: pick.batch });
      toast('Student added to the batch');
      setAssignOpen(false);
      setPick({ enrollment: '', batch: '' });
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const stats = [
    { label: 'Total batches', value: batches.length, note: `${counts.completed} completed`, Icon: FiBook, tint: 'bg-teal-50 text-teal-700' },
    { label: 'Active now', value: counts.active, note: 'Classes running', Icon: FiClock, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Upcoming', value: counts.upcoming, note: 'Not started yet', Icon: FiCalendar, tint: 'bg-sky-50 text-sky-700' },
    { label: 'Without a batch', value: unassigned.length, note: 'Paid students waiting', Icon: FiUsers, tint: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Batches</h1>
          <p className="mt-0.5 text-sm text-slate-500">Every batch with its course, mentor, schedule and seats.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="light" onClick={load} disabled={loading}><FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</Button>
          {unassigned.length > 0 && (
            <Button variant="light" onClick={() => setAssignOpen(true)}><FiUserPlus size={15} /> Assign students ({unassigned.length})</Button>
          )}
          <Link href={`${base}/create`} className="inline-flex items-center gap-2 rounded-lg bg-[#0b7f79] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#096a65]">
            <FiPlus size={15} /> Create batch
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm lg:grid-cols-4">
        {stats.map(({ label, value, note, Icon, tint }, i) => (
          <div key={label} className={`px-4 py-3.5 ${i % 2 ? 'border-l border-slate-100' : ''} ${i > 1 ? 'border-t border-slate-100 lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}>
            <div className="flex items-center gap-2.5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}><Icon size={15} aria-hidden="true" /></span>
              <p className="text-[13px] font-medium text-slate-500">{label}</p>
            </div>
            <p className="mt-2.5 text-[26px] font-bold leading-none tabular-nums text-slate-900 outfit">
              {loading ? <span className="inline-block h-7 w-12 animate-pulse rounded-md bg-slate-100" /> : value}
            </p>
            <p className="mt-2 text-xs text-slate-400">{note}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 pt-2">
          <div className="-mb-px flex gap-1 overflow-x-auto" role="tablist">
            {TABS.map((t) => (
              <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
                className={`flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${tab === t.key ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                {t.label}
                <span className={`rounded-full px-1.5 py-px text-[11px] tabular-nums ${tab === t.key ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-500'}`}>{loading ? '–' : counts[t.key]}</span>
              </button>
            ))}
          </div>
          <div className="relative pb-2">
            <FiSearch size={14} className="pointer-events-none absolute left-3 top-[calc(50%-4px)] -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, name or course" aria-label="Search batches"
              className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/10" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className={th}>Batch</th>
                <th className={th}>Course</th>
                <th className={th}>Mentor</th>
                <th className={th}>Schedule</th>
                <th className={th}>Seats</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(4)].map((_, i) => <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="h-11 animate-pulse rounded-lg bg-slate-50" /></td></tr>)
              ) : shown.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-16 text-center">
                  <FiBook className="mx-auto mb-3 text-slate-300" size={34} />
                  <p className="font-semibold text-slate-700">{batches.length ? 'No batch matches' : 'No batches yet'}</p>
                  <p className="mt-1 text-sm text-slate-500">{batches.length ? 'Try another word or tab.' : 'Create the first batch to start.'}</p>
                </td></tr>
              ) : shown.map((b) => {
                const used = seatsUsed(b);
                const max = b.maxStudents || 0;
                const pct = max ? Math.min(100, Math.round((used / max) * 100)) : 0;
                const mentor = mentorOf(b);
                return (
                  <tr key={b._id} className="transition hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700"><FiHash size={15} /></span>
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-bold uppercase text-slate-900">{b.id}</p>
                          {b.name && <p className="max-w-[170px] truncate text-xs text-slate-500">{b.name}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-[220px] truncate text-sm font-medium text-slate-800">{b.courseId?.title || b.courseName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      {mentor ? (
                        <span className="flex items-center gap-2 text-sm text-slate-700"><Avatar src={mentor.image} name={mentor.name} />{mentor.name}</span>
                      ) : <span className="text-sm text-slate-400">Not assigned</span>}
                    </td>
                    <td className="px-4 py-3.5 text-sm">
                      <p className="font-medium text-slate-700">{shortDate(b.startDate)} → {shortDate(b.endDate)}</p>
                      <p className="text-xs text-slate-500">
                        {(b.classDays || []).length ? [...b.classDays].sort((x, y) => WEEKDAYS.indexOf(x) - WEEKDAYS.indexOf(y)).map((d) => d.slice(0, 3)).join(', ') : 'No days set'}
                        {b.classTime ? ` · ${b.classTime}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-semibold tabular-nums text-slate-800">{used}<span className="font-normal text-slate-400">{max ? ` / ${max}` : ' students'}</span></p>
                      {max > 0 && <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Seats filled">
                        <div className={`h-full rounded-full ${pct >= 100 ? 'bg-rose-500' : 'bg-[#41bfb8]'}`} style={{ width: `${pct}%` }} />
                      </div>}
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Link href={`${base}/edit/${encodeURIComponent(b.id)}`} aria-label={`Edit ${b.id}`} title="Edit" className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-teal-50 hover:text-teal-700"><FiEdit2 size={15} /></Link>
                        <button onClick={() => setRemoving(b)} aria-label={`Delete ${b.id}`} title="Delete" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"><FiTrash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {removing && (
        <ConfirmBox title="Delete this batch?" text={`Batch ${removing.id} will be removed. Its coming classes leave the schedule. Students in it stay enrolled in the course.`} busy={saving} onConfirm={confirmDelete} onCancel={() => setRemoving(null)} />
      )}

      {assignOpen && (
        <Modal title="Assign a student to a batch" subtitle={`${unassigned.length} students have no batch`} size="md" onClose={() => setAssignOpen(false)}
          footer={<><Button variant="light" onClick={() => setAssignOpen(false)}>Cancel</Button><Button variant="teal" busy={saving} onClick={assign}>{saving ? 'Assigning…' : 'Assign'}</Button></>}>
          <div className="space-y-4">
            <Field label="Student">
              <select value={pick.enrollment} onChange={(e) => setPick({ ...pick, enrollment: e.target.value })} className={inputClass}>
                <option value="">Choose a student</option>
                {unassigned.map((e) => <option key={e._id} value={e._id}>{[e.studentId?.firstName, e.studentId?.lastName].filter(Boolean).join(' ') || e.studentId?.name || 'Student'} — {e.courseId?.title || 'Course'}</option>)}
              </select>
            </Field>
            <Field label="Batch">
              <select value={pick.batch} onChange={(e) => setPick({ ...pick, batch: e.target.value })} className={inputClass}>
                <option value="">Choose a batch</option>
                {batches.filter((b) => b.status !== 'completed').map((b) => <option key={b._id} value={b._id}>{b.id} — {b.courseName} ({b.status})</option>)}
              </select>
            </Field>
          </div>
        </Modal>
      )}
      {toastNode}
    </div>
  );
}
