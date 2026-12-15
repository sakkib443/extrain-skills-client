'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FiAlertCircle, FiBookOpen, FiCheck, FiChevronLeft, FiChevronRight, FiCopy, FiDownload, FiInfo, FiKey,
  FiLayers, FiLoader, FiRefreshCw, FiRepeat, FiSearch, FiTrash2, FiTrendingUp, FiUserCheck, FiUsers, FiX,
} from 'react-icons/fi';
import OrderStatement, { Rows, Section } from '@/components/Admin/orders/OrderStatement';
import {
  STUDENT, Pill, dateText, fullName, numberOrders, orderState, paidOf, request, taka,
} from '@/components/Admin/orders/orderUtils';

const PAGE_SIZE = 15;

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'nobatch', label: 'Needs a batch' },
  { key: 'active', label: 'Learning' },
  { key: 'completed', label: 'Completed' },
  { key: 'dropped', label: 'Dropped / inactive' },
];

const field = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-500/10 disabled:opacity-60';

const courseIdOf = (b) => (typeof b.courseId === 'object' ? b.courseId?._id : b.courseId);
const enrolledOn = (o) => o.payment?.paidAt || o.enrolledAt || o.createdAt;

// Easy to read out on the phone: no 0/O or 1/l/I
const newPassword = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};

// ── Inside the panel: batch, status, progress, and a move to another course ──
function LearningSection({ row, batches, courses, moving, setMoving, onChange, onTransfer }) {
  const o = row.o;
  const [saving, setSaving] = useState('');
  const [target, setTarget] = useState({ course: '', batch: '' });
  const own = batches.filter((b) => courseIdOf(b) === o.courseId?._id);
  const pct = o.completionPercent || 0;

  const update = async (key, value) => {
    setSaving(key);
    await onChange({ [key]: value });
    setSaving('');
  };

  return (
    <Section title="Learning" Icon={FiBookOpen}>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">Batch {saving === 'batchId' && <FiLoader size={11} className="animate-spin" />}</span>
          <select value={o.batchId?._id || ''} disabled={!!saving} onChange={(e) => update('batchId', e.target.value)} className={field}>
            <option value="">No batch yet</option>
            {own.map((b) => <option key={b._id} value={b._id}>{b.name || b.id}</option>)}
          </select>
          {own.length === 0 && <span className="mt-1 block text-[11px] text-amber-600">This course has no batch yet.</span>}
        </label>
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">Student status {saving === 'studentStatus' && <FiLoader size={11} className="animate-spin" />}</span>
          <select value={o.studentStatus || 'active'} disabled={!!saving} onChange={(e) => update('studentStatus', e.target.value)} className={field}>
            {Object.entries(STUDENT).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">Course progress</span>
          <span className="font-semibold tabular-nums text-slate-800">{pct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-teal-500 transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {moving && (
        <div className="mt-4 space-y-3 rounded-lg border border-violet-200 bg-violet-50/50 p-3.5">
          <p className="text-sm font-medium text-slate-800">Move to another course</p>
          <select value={target.course} onChange={(e) => setTarget({ course: e.target.value, batch: '' })} className={field}>
            <option value="">Choose the new course</option>
            {courses.filter((c) => c._id !== o.courseId?._id).map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
          </select>
          {target.course && (
            <select value={target.batch} onChange={(e) => setTarget((t) => ({ ...t, batch: e.target.value }))} className={field}>
              <option value="">No batch for now</option>
              {batches.filter((b) => courseIdOf(b) === target.course).map((b) => <option key={b._id} value={b._id}>{b.name || b.id}</option>)}
            </select>
          )}
          <p className="text-xs text-violet-800">The old batch and progress are cleared.</p>
          <div className="flex gap-2">
            <button type="button" disabled={!target.course || saving === 'move'} onClick={async () => { setSaving('move'); await onTransfer(target.course, target.batch); setSaving(''); }} className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-violet-700 disabled:opacity-50">
              {saving === 'move' ? <FiLoader size={14} className="animate-spin" /> : <FiRepeat size={14} />} Move
            </button>
            <button type="button" onClick={() => setMoving(false)} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-white">Cancel</button>
          </div>
        </div>
      )}
    </Section>
  );
}

// ── Inside the panel: sign-in details and a new password ──
function PasswordSection({ row, onSet }) {
  const s = row.o.studentId || {};
  const [value, setValue] = useState('');
  const [state, setState] = useState({ busy: false, error: '', done: '' });
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (value.length < 6) return setState({ busy: false, error: 'Use at least 6 characters.', done: '' });
    setState({ busy: true, error: '', done: '' });
    const result = await onSet(value);
    if (result === true) { setState({ busy: false, error: '', done: value }); setValue(''); }
    else setState({ busy: false, error: result, done: '' });
  };

  return (
    <Section title="Sign-in & password" Icon={FiKey}>
      <Rows rows={[
        { label: 'Signs in with', value: s.email, copy: true },
        { label: 'Or with phone', value: s.phoneNumber, copy: true },
      ]} />
      <form onSubmit={submit} className="mt-3">
        <span className="mb-1 block text-xs font-medium text-slate-600">Set a new password</span>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" className={`${field} pr-20 font-mono`} />
            <button type="button" onClick={() => setValue(newPassword())} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[11px] font-medium text-teal-700 hover:bg-teal-50">
              Generate
            </button>
          </div>
          <button type="submit" disabled={state.busy || !value} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50">
            {state.busy && <FiLoader size={14} className="animate-spin" />} Set password
          </button>
        </div>
        {state.error && <p className="mt-2 text-xs text-rose-600" role="alert">{state.error}</p>}
        {state.done && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
            <span>Password changed. Send it to {fullName(s)}: <span className="font-mono font-semibold">{state.done}</span></span>
            <button type="button" onClick={() => { navigator.clipboard?.writeText(state.done); setCopied(true); setTimeout(() => setCopied(false), 1200); }} className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 font-medium hover:bg-emerald-100">
              {copied ? <FiCheck size={12} /> : <FiCopy size={12} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </form>
    </Section>
  );
}

export default function EnrollmentsPage() {
  const [orders, setOrders] = useState([]);
  const [installments, setInstallments] = useState({});
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [course, setCourse] = useState('all');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [moving, setMoving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rowBusy, setRowBusy] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      // Every order, so order numbers match the Orders page; only confirmed ones are shown here
      const [orderRes, instRes, batchRes, courseRes] = await Promise.all([
        request('/enrollments/all?includeDeleted=true&limit=2000'),
        request('/installments/all').catch(() => ({})),
        request('/batches').catch(() => ({})),
        request('/courses').catch(() => ({})),
      ]);
      setOrders(orderRes.data || []);
      const byOrder = {};
      for (const i of instRes?.data || []) {
        const id = i.enrollmentId?._id || i.enrollmentId;
        if (id) (byOrder[id] ||= []).push(i);
      }
      Object.values(byOrder).forEach((list) => list.sort((a, b) => (a.installmentNumber || 0) - (b.installmentNumber || 0)));
      setInstallments(byOrder);
      setBatches(batchRes?.data || []);
      setCourses(courseRes?.data || []);
    } catch (e) {
      setError(e.message || 'Could not load enrollments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    // Opened from an order's "View in Enrollments"
    const id = new URLSearchParams(window.location.search).get('open');
    if (id) setOpenId(id);
  }, [load]);

  const rows = useMemo(() => {
    const numberOf = numberOrders(orders);
    return orders.filter((o) => orderState(o) === 'confirmed').map((o) => {
      const inst = installments[o._id] || [];
      return {
        o,
        inst,
        number: numberOf.get(o._id),
        name: fullName(o.studentId),
        status: STUDENT[o.studentStatus] ? o.studentStatus : 'active',
        total: o.payment?.amount || 0,
        paid: paidOf(o, inst),
        at: new Date(enrolledOn(o)),
      };
    }).sort((a, b) => b.at - a.at);
  }, [orders, installments]);

  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const counts = {
    all: rows.length,
    nobatch: rows.filter((r) => !r.o.batchId).length,
    active: rows.filter((r) => r.status === 'active').length,
    completed: rows.filter((r) => r.status === 'completed').length,
    dropped: rows.filter((r) => ['dropout', 'inactive'].includes(r.status)).length,
  };
  const owing = rows.filter((r) => r.total > r.paid);
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + (r.o.completionPercent || 0), 0) / rows.length) : 0;

  const courseList = useMemo(() => {
    const map = new Map();
    rows.forEach((r) => r.o.courseId?._id && map.set(r.o.courseId._id, r.o.courseId.title));
    return [...map].map(([id, title]) => ({ id, title })).sort((a, b) => a.title.localeCompare(b.title));
  }, [rows]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (tab === 'nobatch' && r.o.batchId) return false;
      if (['active', 'completed'].includes(tab) && r.status !== tab) return false;
      if (tab === 'dropped' && !['dropout', 'inactive'].includes(r.status)) return false;
      if (course !== 'all' && r.o.courseId?._id !== course) return false;
      if (!term) return true;
      const s = r.o.studentId || {};
      return [r.number, r.name, s.email, s.phoneNumber, r.o.courseId?.title, r.o.batchId?.name].some((v) => v && String(v).toLowerCase().includes(term));
    });
  }, [rows, tab, course, search]);

  useEffect(() => { setPage(1); }, [tab, course, search]);
  useEffect(() => { setMoving(false); }, [openId]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const open = rows.find((r) => r.o._id === openId);

  // Each returns true once saved, otherwise the reason it was not
  const run = async (fn) => {
    setBusy(true);
    try { await fn(); await load(); return true; } catch (e) { return e.message; } finally { setBusy(false); }
  };
  const update = (id, body) => run(() => request(`/enrollments/${id}`, 'PATCH', body)).then((r) => { if (r !== true) alert(r); return r; });

  const setBatch = async (r, batchId) => {
    setRowBusy(r.o._id);
    await update(r.o._id, { batchId });
    setRowBusy(null);
  };

  const remove = async (r) => {
    if (!confirm(`Remove ${r.name} from ${r.o.courseId?.title || 'this course'}? The order stays in Orders, marked Deleted.`)) return;
    const result = await run(() => request(`/enrollments/enrollment/${r.o._id}`, 'DELETE'));
    if (result === true) setOpenId(null); else alert(result);
  };

  const exportCsv = () => {
    const head = ['Order', 'Name', 'Email', 'Phone', 'Course', 'Batch', 'Enrolled', 'Progress %', 'Status', 'Total', 'Paid'];
    const lines = filtered.map((r) => [
      r.number, r.name, r.o.studentId?.email, r.o.studentId?.phoneNumber, r.o.courseId?.title, r.o.batchId?.name || '',
      r.at.toISOString().slice(0, 10), r.o.completionPercent || 0, STUDENT[r.status].label, r.total, r.paid,
    ]);
    const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `enrollments-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const stats = [
    { label: 'Enrolled students', value: counts.all, note: `${rows.filter((r) => r.at >= monthStart).length} joined this month`, Icon: FiUsers, tint: 'bg-teal-50 text-teal-600' },
    { label: 'Need a batch', value: counts.nobatch, note: counts.nobatch ? 'Assign one so they can join classes' : 'Everyone has a batch', Icon: FiLayers, tint: 'bg-amber-50 text-amber-600' },
    { label: 'Average progress', value: `${avg}%`, note: `${counts.completed} finished the course`, Icon: FiTrendingUp, tint: 'bg-sky-50 text-sky-600' },
    { label: 'Still to collect', value: taka(owing.reduce((s, r) => s + r.total - r.paid, 0)), note: `${owing.length} not fully paid`, Icon: FiAlertCircle, tint: 'bg-orange-50 text-orange-600' },
  ];

  const th = 'px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500';

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Enrollments</h1>
          <p className="mt-0.5 text-sm text-slate-500">Everyone whose order is confirmed. Online payments land here on their own.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setLoading(true); load(); }} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60">
            <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button onClick={exportCsv} disabled={loading || !filtered.length} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50">
            <FiDownload size={14} /> Export
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>}

      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm lg:grid-cols-4">
        {stats.map(({ label, value, note, Icon, tint }, i) => (
          <div key={label} className={`px-4 py-3.5 ${i % 2 ? 'border-l border-slate-100' : ''} ${i > 1 ? 'border-t border-slate-100 lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}>
            <div className="flex items-center gap-2.5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}><Icon size={15} aria-hidden="true" /></span>
              <p className="text-[13px] font-medium text-slate-500">{label}</p>
            </div>
            <p className="mt-2.5 text-[26px] font-bold leading-none tabular-nums text-slate-900 outfit">
              {loading ? <span className="inline-block h-7 w-20 animate-pulse rounded-md bg-slate-100" /> : value}
            </p>
            <p className="mt-2 text-xs text-slate-400">{loading ? ' ' : note}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 pt-2">
          <div className="-mb-px flex gap-1 overflow-x-auto" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${tab === t.key ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 py-px text-[11px] tabular-nums ${tab === t.key ? 'bg-teal-50 text-teal-700' : t.key === 'nobatch' && counts.nobatch ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>{loading ? '–' : counts[t.key]}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pb-2">
            <div className="relative">
              <FiSearch size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, order, batch…"
                className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/10"
              />
              {search && <button onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><FiX size={14} /></button>}
            </div>
            <select value={course} onChange={(e) => setCourse(e.target.value)} className={`max-w-[220px] rounded-lg border px-3 py-2 text-sm outline-none transition ${course !== 'all' ? 'border-teal-300 bg-teal-50 text-teal-700' : 'border-slate-200 bg-white text-slate-600'}`}>
              <option value="all">All courses</option>
              {courseList.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Student</th>
                <th className={th}>Enrolled</th>
                <th className={th}>Course</th>
                <th className={th}>Batch</th>
                <th className={th}>Progress</th>
                <th className={`${th} text-right`}>Paid</th>
                <th className={th}>Status</th>
                <th className={`${th} w-12`}><span className="sr-only">Details</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && [0, 1, 2, 3, 4].map((i) => (
                <tr key={i}><td colSpan={9} className="px-4 py-3"><div className="h-10 animate-pulse rounded-lg bg-slate-50" /></td></tr>
              ))}

              {!loading && shown.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center">
                    <FiUserCheck size={28} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm font-medium text-slate-600">No enrollments here</p>
                    <p className="text-xs text-slate-400">{search || course !== 'all' ? 'Try another search or course.' : 'A student shows up here as soon as their order is confirmed.'}</p>
                  </td>
                </tr>
              )}

              {!loading && shown.map((r) => {
                const own = batches.filter((b) => courseIdOf(b) === r.o.courseId?._id);
                const pct = r.o.completionPercent || 0;
                return (
                  <tr key={r.o._id} onClick={() => setOpenId(r.o._id)} className="group cursor-pointer transition hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-[13px] font-medium text-slate-700">{r.number}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-50 to-teal-100 text-sm font-semibold text-teal-700">{r.name.charAt(0).toUpperCase()}</span>
                        <div className="min-w-0">
                          <p className="max-w-[190px] truncate text-sm font-semibold text-slate-800">{r.name}</p>
                          <p className="max-w-[190px] truncate text-xs text-slate-500">{r.o.studentId?.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">{dateText(r.at)}</td>
                    <td className="px-4 py-3"><p className="line-clamp-2 max-w-[210px] text-sm text-slate-700">{r.o.courseId?.title || 'Course'}</p></td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="relative inline-flex items-center gap-2">
                        <select
                          value={r.o.batchId?._id || ''}
                          disabled={rowBusy === r.o._id}
                          onChange={(e) => setBatch(r, e.target.value)}
                          aria-label={`Batch for ${r.name}`}
                          className={`max-w-[160px] rounded-md border px-2 py-1.5 text-xs font-medium outline-none transition disabled:opacity-50 ${r.o.batchId ? 'border-slate-200 bg-white text-slate-700' : 'border-amber-300 bg-amber-50 text-amber-800'}`}
                        >
                          <option value="">{own.length ? 'Choose batch' : 'No batch yet'}</option>
                          {own.map((b) => <option key={b._id} value={b._id}>{b.name || b.id}</option>)}
                        </select>
                        {rowBusy === r.o._id && <FiLoader size={13} className="animate-spin text-teal-600" />}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-teal-500" style={{ width: `${pct}%` }} /></div>
                        <span className="w-9 text-xs tabular-nums text-slate-600">{pct}%</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <p className={`text-sm font-semibold tabular-nums ${r.paid >= r.total ? 'text-emerald-700' : 'text-slate-800'}`}>{taka(r.paid)}</p>
                      <p className={`text-[11px] ${r.paid >= r.total ? 'text-slate-400' : 'text-orange-600'}`}>{r.paid >= r.total ? 'Fully paid' : `${taka(r.total - r.paid)} due`}</p>
                    </td>
                    <td className="px-4 py-3"><Pill state={STUDENT[r.status]} /></td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setOpenId(r.o._id); }}
                        aria-label={`Details for ${r.name}`}
                        title="Full details"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition group-hover:border-teal-300 group-hover:bg-teal-50 group-hover:text-teal-700"
                      >
                        <FiInfo size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
            <p>
              Showing <span className="font-medium text-slate-700">{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)}</span> of{' '}
              <span className="font-medium text-slate-700">{filtered.length}</span> students
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} aria-label="Previous page" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 transition hover:bg-slate-50 disabled:opacity-40"><FiChevronLeft size={15} /></button>
              <span className="px-2 tabular-nums">{page} / {pages}</span>
              <button onClick={() => setPage((p) => p + 1)} disabled={page === pages} aria-label="Next page" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 transition hover:bg-slate-50 disabled:opacity-40"><FiChevronRight size={15} /></button>
            </div>
          </div>
        )}
      </div>

      {open && (
        <OrderStatement
          key={open.o._id}
          title="Enrollment"
          order={open.o}
          number={open.number}
          installments={open.inst}
          busy={busy}
          onClose={() => setOpenId(null)}
          onSave={(changes) => run(() => request(`/enrollments/order/${open.o._id}/details`, 'PATCH', changes))}
          actions={(
            <>
              <button type="button" onClick={() => setMoving(true)} disabled={busy || moving} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60">
                <FiRepeat size={14} /> Move to another course
              </button>
              <button type="button" onClick={() => remove(open)} disabled={busy} className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-60">
                <FiTrash2 size={14} /> Remove
              </button>
            </>
          )}
        >
          <LearningSection
            row={open}
            batches={batches}
            courses={courses}
            moving={moving}
            setMoving={setMoving}
            onChange={(body) => update(open.o._id, body)}
            onTransfer={async (newCourseId, newBatchId) => {
              if (!confirm(`Move ${open.name} to the new course? Their batch and progress start over.`)) return;
              const r = await run(() => request(`/enrollments/${open.o._id}/transfer`, 'PATCH', { newCourseId, newBatchId: newBatchId || undefined }));
              if (r === true) setMoving(false); else alert(r);
            }}
          />
          <PasswordSection row={open} onSet={(password) => run(() => request(`/enrollments/${open.o._id}/password`, 'PATCH', { password }))} />
        </OrderStatement>
      )}
    </div>
  );
}
