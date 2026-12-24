'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FiCheckCircle, FiChevronLeft, FiChevronRight, FiDollarSign, FiDownload, FiInfo, FiRefreshCw,
  FiSearch, FiShoppingCart, FiAlertCircle, FiX,
} from 'react-icons/fi';
import OrderStatement from '@/components/Admin/orders/OrderStatement';
import {
  ORDER, PAYMENT, Pill, channelOf, dateText, fullName, methodLabel, numberOrders, orderState, paidOf, paymentState, request, taka, timeText,
} from '@/components/Admin/orders/orderUtils';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const auth = () => ({ Authorization: `Bearer ${localStorage.getItem('token') || ''}` });
const PAGE_SIZE = 15;

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'installment', label: 'Instalments' },
  { key: 'deleted', label: 'Deleted' },
];

// The short channel under the payment badge: "bKash", "Visa card", "Send Money"
const viaOf = (p = {}) => (p.method === 'sslcommerz' ? channelOf(p.gatewayData?.cardType).replace(/ \(.*\)$/, '') || 'SSLCommerz' : methodLabel(p));

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [installments, setInstallments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [course, setCourse] = useState('all');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [orderRes, instRes] = await Promise.all([
        fetch(`${API}/enrollments/all?includeDeleted=true&limit=2000`, { headers: auth() }).then((r) => r.json()),
        fetch(`${API}/installments/all`, { headers: auth() }).then((r) => r.json()).catch(() => ({})),
      ]);
      if (!orderRes.success) throw new Error(orderRes.message || 'Could not load orders');
      setOrders(orderRes.data || []);
      // One request for every plan, grouped by order, instead of one request per order
      const byOrder = {};
      for (const i of instRes?.data || []) {
        const id = i.enrollmentId?._id || i.enrollmentId;
        if (id) (byOrder[id] ||= []).push(i);
      }
      Object.values(byOrder).forEach((list) => list.sort((a, b) => (a.installmentNumber || 0) - (b.installmentNumber || 0)));
      setInstallments(byOrder);
    } catch (e) {
      setError(e.message || 'Could not load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => {
    const numberOf = numberOrders(orders);
    return orders.map((o) => {
      const inst = installments[o._id] || [];
      return {
        o,
        inst,
        number: numberOf.get(o._id),
        state: orderState(o),
        pay: paymentState(o, inst),
        total: o.payment?.amount || 0,
        paid: paidOf(o, inst),
        name: fullName(o.studentId),
      };
    });
  }, [orders, installments]);

  const live = rows.filter((r) => r.state !== 'deleted');
  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const counts = {
    all: live.length,
    pending: live.filter((r) => r.state === 'pending').length,
    confirmed: live.filter((r) => r.state === 'confirmed').length,
    cancelled: live.filter((r) => r.state === 'cancelled').length,
    installment: live.filter((r) => r.inst.length).length,
    deleted: rows.length - live.length,
  };
  const collected = live.reduce((s, r) => s + r.paid, 0);
  const owing = live.filter((r) => r.state !== 'cancelled' && r.total > r.paid);
  const due = owing.reduce((s, r) => s + (r.total - r.paid), 0);

  const courses = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => o.courseId?._id && map.set(o.courseId._id, o.courseId.title));
    return [...map].map(([id, title]) => ({ id, title })).sort((a, b) => a.title.localeCompare(b.title));
  }, [orders]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (tab === 'deleted' ? r.state !== 'deleted' : r.state === 'deleted') return false;
      if (tab === 'installment' && !r.inst.length) return false;
      if (['pending', 'confirmed', 'cancelled'].includes(tab) && r.state !== tab) return false;
      if (course !== 'all' && r.o.courseId?._id !== course) return false;
      if (!term) return true;
      const s = r.o.studentId || {};
      const g = r.o.payment?.gatewayData || {};
      return [r.number, r.name, s.email, s.phoneNumber, r.o.courseId?.title, r.o.payment?.transactionId, g.tranId, g.bankTranId]
        .some((v) => v && String(v).toLowerCase().includes(term));
    });
  }, [rows, tab, course, search]);

  useEffect(() => { setPage(1); }, [tab, course, search]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const open = rows.find((r) => r.o._id === openId);

  // true once the change is saved
  const act = async (url, method, question) => {
    if (!confirm(question)) return false;
    setBusy(true);
    try {
      const data = await fetch(url, { method, headers: auth() }).then((r) => r.json());
      if (!data.success) throw new Error(data.message || 'Something went wrong');
      await load();
      return true;
    } catch (e) {
      alert(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  // true once saved, otherwise the reason it was not
  const saveOrder = async (id, changes) => {
    setBusy(true);
    try {
      await request(`/enrollments/order/${id}/details`, 'PATCH', changes);
      await load();
      return true;
    } catch (e) {
      return e.message;
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = () => {
    const head = ['Order', 'Name', 'Email', 'Phone', 'Date', 'Course', 'Total', 'Paid', 'Payment', 'Order status', 'Method', 'Transaction ID'];
    const lines = filtered.map((r) => [
      r.number, r.name, r.o.studentId?.email, r.o.studentId?.phoneNumber, new Date(r.o.createdAt).toISOString().slice(0, 16).replace('T', ' '),
      r.o.courseId?.title, r.total, r.paid, PAYMENT[r.pay].label, ORDER[r.state].label, methodLabel(r.o.payment), r.o.payment?.transactionId,
    ]);
    const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const stats = [
    { label: 'Total orders', value: counts.all, note: `${live.filter((r) => new Date(r.o.createdAt) >= today).length} today`, Icon: FiShoppingCart, tint: 'bg-slate-100 text-slate-600' },
    { label: 'Confirmed', value: counts.confirmed, note: counts.all ? `${Math.round((counts.confirmed / counts.all) * 100)}% of all orders` : '—', Icon: FiCheckCircle, tint: 'bg-teal-50 text-teal-600' },
    { label: 'Collected', value: taka(collected), note: `${live.filter((r) => r.paid > 0).length} orders paid`, Icon: FiDollarSign, tint: 'bg-emerald-50 text-emerald-600' },
    { label: 'Still to collect', value: taka(due), note: `${owing.length} orders not fully paid`, Icon: FiAlertCircle, tint: 'bg-amber-50 text-amber-600' },
  ];

  const th = 'px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500';

  return (
    <div className="w-full space-y-4">
      {/* Title */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Orders</h1>
          <p className="mt-0.5 text-sm text-slate-500">Every course order, its payment and its confirmation. SSLCommerz payments confirm themselves.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60">
            <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button onClick={exportCsv} disabled={loading || !filtered.length} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50">
            <FiDownload size={14} /> Export
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>}

      {/* Summary */}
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
            <p className="mt-2 text-xs text-slate-400">{loading ? ' ' : note}</p>
          </div>
        ))}
      </div>

      {/* Table */}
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
                <span className={`rounded-full px-1.5 py-px text-[11px] tabular-nums ${tab === t.key ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-500'}`}>{loading ? '–' : counts[t.key]}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pb-2">
            <div className="relative">
              <FiSearch size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order, name, phone, transaction…"
                className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/10"
              />
              {search && <button onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><FiX size={14} /></button>}
            </div>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className={`max-w-[220px] rounded-lg border px-3 py-2 text-sm outline-none transition ${course !== 'all' ? 'border-teal-300 bg-teal-50 text-teal-700' : 'border-slate-200 bg-white text-slate-600'}`}
            >
              <option value="all">All courses</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Customer</th>
                <th className={th}>Date</th>
                <th className={th}>Course</th>
                <th className={`${th} text-right`}>Total</th>
                <th className={`${th} text-right`}>Paid</th>
                <th className={th}>Payment</th>
                <th className={th}>Order status</th>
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
                    <FiShoppingCart size={28} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm font-medium text-slate-600">No orders here</p>
                    <p className="text-xs text-slate-400">{search || course !== 'all' ? 'Try another search or course.' : 'New orders show up here the moment they are placed.'}</p>
                  </td>
                </tr>
              )}

              {!loading && shown.map((r) => {
                const created = new Date(r.o.createdAt);
                const auto = r.state === 'confirmed' && r.o.payment?.method === 'sslcommerz' && r.o.payment?.status === 'paid';
                return (
                  <tr key={r.o._id} onClick={() => setOpenId(r.o._id)} className="group cursor-pointer transition hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-[13px] font-medium text-slate-700">{r.number}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-50 to-teal-100 text-sm font-semibold text-teal-700">
                          {r.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-[200px] truncate text-sm font-semibold text-slate-800">{r.name}</p>
                          <p className="max-w-[200px] truncate text-xs text-slate-500">{r.o.studentId?.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <p className="text-sm text-slate-700">{dateText(created)}</p>
                      <p className="text-xs text-slate-400">{timeText(created)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="line-clamp-2 max-w-[230px] text-sm text-slate-700">{r.o.courseId?.title || 'Course'}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-semibold tabular-nums text-slate-800">
                      {taka(r.total)}
                      {r.o.payment?.gatewayData?.coupon && <span className="block text-[11px] font-medium text-teal-600">{r.o.payment.gatewayData.coupon} −{taka(r.o.payment.gatewayData.couponDiscount)}</span>}
                    </td>
                    <td className={`whitespace-nowrap px-4 py-3 text-right text-sm font-semibold tabular-nums ${r.paid >= r.total && r.total ? 'text-emerald-700' : r.paid ? 'text-sky-700' : 'text-slate-400'}`}>
                      {taka(r.paid)}
                    </td>
                    <td className="px-4 py-3">
                      <Pill state={PAYMENT[r.pay]} />
                      <p className="mt-1 text-[11px] text-slate-400">{viaOf(r.o.payment)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Pill state={ORDER[r.state]} />
                      {auto && <p className="mt-1 text-[11px] text-slate-400">Auto-confirmed</p>}
                      {r.state === 'pending' && r.pay === 'verify' && <p className="mt-1 text-[11px] text-amber-600">Check payment</p>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setOpenId(r.o._id); }}
                        aria-label={`Statement for order ${r.number}`}
                        title="Full statement"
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
              <span className="font-medium text-slate-700">{filtered.length}</span> orders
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
          order={open.o}
          number={open.number}
          installments={open.inst}
          busy={busy}
          onClose={() => setOpenId(null)}
          onSave={(changes) => saveOrder(open.o._id, changes)}
          enrollmentHref={`/dashboard/admin/enrollments?open=${open.o._id}`}
          onConfirm={() => act(`${API}/enrollments/approve/${open.o._id}`, 'PATCH', `Confirm ${open.number}? This marks it paid and opens the course for ${open.name}.`)}
          onCancel={() => act(`${API}/enrollments/cancel/${open.o._id}`, 'PATCH', `Cancel ${open.number}? ${open.name} will lose access to the course.`)}
          onDelete={() => act(`${API}/enrollments/order/${open.o._id}`, 'DELETE', `Delete ${open.number} for good? This cannot be undone.`).then((ok) => ok && setOpenId(null))}
        />
      )}
    </div>
  );
}
