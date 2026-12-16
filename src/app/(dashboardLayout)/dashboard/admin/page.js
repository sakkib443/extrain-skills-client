'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FiArrowRight, FiCheckCircle, FiClock, FiRefreshCw, FiShoppingBag,
  FiTrendingDown, FiTrendingUp, FiUserPlus, FiXCircle, FiDollarSign, FiCreditCard, FiEye,
} from 'react-icons/fi';
import SalesTrendChart from '@/components/Admin/SalesTrendChart';
import { paidOf } from '@/components/Admin/orders/orderUtils';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

const DAY = 24 * 60 * 60 * 1000;
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const LANDING_PAGE = '/earn-with-ai-video-editing';
const taka = (n) => `৳${Math.round(n || 0).toLocaleString('en-IN')}`;

const compactTaka = (n) => (n >= 100000 ? `৳${+(n / 100000).toFixed(1)}L` : n >= 1000 ? `৳${+(n / 1000).toFixed(1)}k` : `৳${Math.round(n)}`);

// The chart shows one of these at a time: how many people ordered each day, or how much money came in.
// Teal and the site's orange pass the colour-blind and contrast checks together.
const CHART_SERIES = [
  { key: 'orders', label: 'Orders', color: '#0d9488', whole: true, axis: (v) => String(v), full: (v) => `${v}`, count: (v) => `${v} order${v === 1 ? '' : 's'}` },
  { key: 'revenue', label: 'Payments', color: '#ea580c', axis: compactTaka, full: taka, count: taka },
];

// Paid, waiting for a Send Money check, or did not go through
const stateOf = (order) => {
  if (order.payment?.status === 'paid') return 'paid';
  if (order.status === 'cancelled' || ['failed', 'refunded'].includes(order.payment?.status)) return 'failed';
  return 'pending';
};
const STATE = {
  paid: { label: 'Paid', Icon: FiCheckCircle, pill: 'bg-emerald-50 text-emerald-700', bar: 'bg-emerald-500' },
  pending: { label: 'Pending', Icon: FiClock, pill: 'bg-amber-50 text-amber-700', bar: 'bg-amber-400' },
  failed: { label: 'Failed', Icon: FiXCircle, pill: 'bg-rose-50 text-rose-600', bar: 'bg-rose-400' },
};

const whenText = (date) => {
  const mins = Math.round((Date.now() - date) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  if (date >= dayStart(new Date())) return `${Math.round(mins / 60)} h ago`;
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (date >= new Date(dayStart(new Date()) - DAY)) return `Yesterday, ${time}`;
  return `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`;
};

const greeting = () => {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 17 ? 'Good afternoon' : 'Good evening';
};

const Change = ({ value, suffix }) => {
  if (value === null || value === undefined) return null;
  const up = value >= 0;
  const Icon = up ? FiTrendingUp : FiTrendingDown;
  return (
    <span className={`inline-flex items-center gap-1 font-medium ${up ? 'text-emerald-600' : 'text-rose-500'}`}>
      <Icon size={12} aria-hidden="true" /> {up ? '+' : '−'}{Math.abs(value)}% <span className="font-normal text-slate-400">{suffix}</span>
    </span>
  );
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [students, setStudents] = useState({ total: 0, newThisMonth: 0 });
  const [landing, setLanding] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [range, setRange] = useState(7);
  const [metric, setMetric] = useState('orders');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [orderRes, monthRes, viewRes] = await Promise.all([
        fetch(`${API}/enrollments/all?limit=1000`, { headers: headers() }).then((r) => r.json()),
        fetch(`${API}/analytics/monthly-dashboard`, { headers: headers() }).then((r) => r.json()),
        // The landing page's visits; the rest of the dashboard still loads if this fails
        fetch(`${API}/views/overview?page=${encodeURIComponent(LANDING_PAGE)}`, { headers: headers() }).then((r) => r.json()).catch(() => null),
      ]);
      setLanding(viewRes?.success ? viewRes.data : null);
      if (!orderRes.success) throw new Error(orderRes.message || 'Could not load orders');
      setOrders((orderRes.data || []).map((o) => ({ ...o, at: new Date(o.createdAt) })));
      if (monthRes.success) {
        setStudents({ total: monthRes.data?.totals?.totalStudents ?? 0, newThisMonth: monthRes.data?.current?.newStudents ?? 0 });
      }
    } catch (e) {
      setError(e.message || 'Could not load the dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setName(user.firstName || user.name?.split(' ')[0] || 'Admin');
    } catch { setName('Admin'); }
    load();
  }, [load]);

  const view = useMemo(() => {
    const today = dayStart(new Date());
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    // Last `range` days, oldest first, today last
    const days = Array.from({ length: range }, (_, i) => ({ date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - (range - 1 - i)), orders: 0, revenue: 0 }));
    const first = days[0].date;
    const paidIn = (from, to) => orders.filter((o) => o.at >= from && o.at < to).reduce((s, o) => s + paidOf(o), 0);

    for (const o of orders) {
      if (o.at < first) continue;
      const day = days[Math.round((dayStart(o.at) - first) / DAY)];
      if (!day) continue;
      day.orders += 1;
      day.revenue += paidOf(o);
    }

    const monthOrders = orders.filter((o) => o.at >= monthStart);
    const status = { paid: 0, pending: 0, failed: 0 };
    const amounts = { paid: 0, pending: 0, failed: 0 };
    for (const o of monthOrders) { const s = stateOf(o); status[s] += 1; amounts[s] += o.payment?.amount || 0; }

    // Money actually in: whole payments, and the part paid on orders paid in part
    const monthSales = monthOrders.reduce((s, o) => s + paidOf(o), 0);
    const prevSales = paidIn(prevMonthStart, monthStart);
    const yesterday = new Date(today - DAY);
    const todayCount = orders.filter((o) => o.at >= today).length;
    const yesterdayCount = orders.filter((o) => o.at >= yesterday && o.at < today).length;
    const best = days.reduce((b, d) => (d[metric] > b[metric] ? d : b), days[0]);

    // The courses that sold best over the same days, ranked by the measure on the chart
    const byCourse = new Map();
    for (const o of orders) {
      if (o.at < first) continue;
      const id = o.courseId?._id || 'none';
      const c = byCourse.get(id) || { id, title: o.courseId?.title || 'Course', orders: 0, revenue: 0 };
      c.orders += 1;
      c.revenue += paidOf(o);
      byCourse.set(id, c);
    }
    const topCourses = [...byCourse.values()].sort((a, b) => b[metric] - a[metric] || b.orders - a.orders).slice(0, 5);

    return {
      days,
      todayCount,
      yesterdayCount,
      todaySales: paidIn(today, new Date(+today + DAY)),
      yesterdaySales: paidIn(yesterday, today),
      monthSales,
      salesChange: prevSales > 0 ? Math.round(((monthSales - prevSales) / prevSales) * 100) : null,
      status,
      amounts,
      monthCount: monthOrders.length,
      rangeOrders: days.reduce((s, d) => s + d.orders, 0),
      rangeRevenue: days.reduce((s, d) => s + d.revenue, 0),
      best,
      topCourses,
      recent: orders.slice(0, 6),
    };
  }, [orders, range, metric]);
  const series = CHART_SERIES.find((x) => x.key === metric);
  const monthName = new Date().toLocaleDateString('en-GB', { month: 'long' });
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const stats = [
    {
      label: "Today's orders",
      value: view.todayCount,
      note: <span className="text-slate-400">Yesterday {view.yesterdayCount}</span>,
      Icon: FiShoppingBag,
      tint: 'bg-teal-50 text-teal-600',
    },
    {
      label: "Today's payments",
      value: taka(view.todaySales),
      note: <span className="text-slate-400">Yesterday {taka(view.yesterdaySales)}</span>,
      Icon: FiCreditCard,
      tint: 'bg-orange-50 text-orange-600',
    },
    {
      label: `Sales in ${monthName}`,
      value: taka(view.monthSales),
      note: view.salesChange !== null ? <Change value={view.salesChange} suffix="vs last month" /> : <span className="text-slate-400">Paid orders only</span>,
      Icon: FiDollarSign,
      tint: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: `Students in ${monthName}`,
      value: students.newThisMonth.toLocaleString('en-IN'),
      note: <span className="text-slate-400">New since 1 {monthName}</span>,
      Icon: FiUserPlus,
      tint: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Landing page views',
      value: landing ? landing.visits.toLocaleString('en-IN') : '–',
      note: landing
        ? <span className="text-slate-400"><span className="font-medium text-emerald-600">+{landing.today.toLocaleString('en-IN')}</span> new today</span>
        : <span className="text-slate-400">Could not load</span>,
      Icon: FiEye,
      tint: 'bg-violet-50 text-violet-600',
      href: '/dashboard/admin/page-views',
    },
  ];
  // Two a row on phones (the fifth across both), three then two on tablets and small laptops, five from 1360px wide
  const SPANS = ['md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-3', 'col-span-2 md:col-span-3'];

  const toggle = (active) => `rounded-md px-3 py-1.5 text-xs font-medium transition ${active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`;

  return (
    <div className="w-full space-y-4">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{today}</p>
          <h1 className="mt-0.5 text-2xl font-bold text-slate-900 outfit">{greeting()}, {name}</h1>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>}

      {/* The five numbers that matter, in one panel instead of a wall of cards; the gaps show as the lines between them */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200/70 bg-slate-100 shadow-sm md:grid-cols-6 min-[85rem]:grid-cols-5">
        {stats.map(({ label, value, note, Icon, tint, href }, i) => {
          const Cell = href ? Link : 'div';
          return (
          <Cell
            key={label}
            {...(href ? { href, title: 'See all page views' } : {})}
            className={`bg-white px-4 py-3.5 min-[85rem]:col-span-1 ${SPANS[i]} ${href ? 'transition hover:bg-slate-50' : ''}`}
          >
            <div className="flex items-center gap-2.5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}><Icon size={15} aria-hidden="true" /></span>
              <p className="text-[13px] font-medium text-slate-500">{label}</p>
            </div>
            <p className="mt-2.5 text-[26px] font-bold leading-none text-slate-900 outfit">
              {loading ? <span className="inline-block h-7 w-20 animate-pulse rounded-md bg-slate-100" /> : value}
            </p>
            <p className="mt-2 text-xs">{loading ? ' ' : note}</p>
          </Cell>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
      {/* Ups and downs of orders or payments, day by day */}
      <div className="flex flex-col rounded-xl border border-slate-200/70 bg-white shadow-sm lg:col-span-2 xl:col-span-3">
        <div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4">
          <div>
            <h2 className="text-base font-semibold text-slate-800 outfit">Sales progress</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {loading ? 'Loading…' : metric === 'orders' ? (
                <><span className="font-semibold text-slate-800">{view.rangeOrders} orders</span> in the last {range} days</>
              ) : (
                <><span className="font-semibold text-slate-800">{taka(view.rangeRevenue)}</span> paid in the last {range} days</>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Click to switch the line between orders and payments */}
            <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Show">
              {CHART_SERIES.map((x) => (
                <button key={x.key} onClick={() => setMetric(x.key)} aria-pressed={metric === x.key} className={`${toggle(metric === x.key)} inline-flex items-center gap-1.5`}>
                  <span className="h-2 w-2 rounded-full" style={{ background: x.color }} /> {x.label}
                </button>
              ))}
            </div>
            <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Range">
              {[7, 30].map((n) => (
                <button key={n} onClick={() => setRange(n)} aria-pressed={range === n} className={toggle(range === n)}>{n} days</button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-2 pb-1 pt-2">
          {loading ? <div className="mx-2 h-[272px] animate-pulse rounded-lg bg-slate-50" /> : <SalesTrendChart days={view.days} series={CHART_SERIES} active={metric} />}
        </div>

        {!loading && view.best?.[metric] > 0 && (
          <p className="mt-auto border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">
            Best day: <span className="font-semibold text-slate-700">{view.best.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            {' '}with {series.count(view.best[metric])}
          </p>
        )}
      </div>

      {/* Best-selling courses over the same days, by the same measure as the chart */}
      <div className="flex flex-col rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
        <h2 className="text-base font-semibold text-slate-800 outfit">Top courses</h2>
        <p className="mt-0.5 text-sm text-slate-500">Last {range} days, by {metric === 'orders' ? 'orders' : 'payments'}</p>
        <ol className="mt-4 flex-1 space-y-4">
          {loading && [0, 1, 2].map((i) => <li key={i} className="h-9 animate-pulse rounded-lg bg-slate-50" />)}
          {!loading && view.topCourses.length === 0 && <li className="pt-8 text-center text-sm text-slate-400">No orders in these days</li>}
          {!loading && view.topCourses.map((c, i) => {
            const topValue = view.topCourses[0][metric] || 1;
            return (
              <li key={c.id}>
                <div className="flex items-start gap-2.5">
                  <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-semibold text-slate-500">{i + 1}</span>
                  <p className="line-clamp-2 min-w-0 flex-1 text-sm leading-snug text-slate-700" title={c.title}>{c.title}</p>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900">{metric === 'orders' ? c.orders : taka(c.revenue)}</span>
                </div>
                <div className="ml-[30px] mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${(c[metric] / topValue) * 100}%`, background: series.color }} />
                </div>
              </li>
            );
          })}
        </ol>
        <Link href="/dashboard/admin/orders" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700">
          See all orders <FiArrowRight size={14} />
        </Link>
      </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Latest orders */}
        <div className="rounded-xl border border-slate-200/70 bg-white shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="text-base font-semibold text-slate-800 outfit">Latest orders</h2>
            <Link href="/dashboard/admin/orders" className="inline-flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700">
              All orders <FiArrowRight size={14} />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {loading && [0, 1, 2, 3].map((i) => <li key={i} className="px-4 py-3"><div className="h-9 animate-pulse rounded-lg bg-slate-50" /></li>)}
            {!loading && view.recent.length === 0 && <li className="px-4 py-10 text-center text-sm text-slate-400">No orders yet</li>}
            {!loading && view.recent.map((o) => {
              const s = STATE[stateOf(o)];
              const student = o.studentId || {};
              const fullName = [student.firstName, student.lastName].filter(Boolean).join(' ') || 'Student';
              return (
                <li key={o._id} className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-slate-50/70">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-50 to-teal-100 text-sm font-semibold text-teal-700">
                    {fullName.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{fullName}</p>
                    <p className="truncate text-xs text-slate-500">{o.courseId?.title || 'Course'}</p>
                  </div>
                  <div className="hidden shrink-0 text-right text-xs text-slate-400 sm:block">{whenText(o.at)}</div>
                  <div className="w-[88px] shrink-0 text-right">
                    <p className="text-sm font-semibold text-slate-800">{taka(o.payment?.amount)}</p>
                    <span className={`mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${s.pill}`}>
                      <s.Icon size={11} aria-hidden="true" /> {s.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* This month's orders by payment state */}
        <div className="flex flex-col rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-800 outfit">Orders in {monthName}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{loading ? ' ' : `${view.monthCount} orders so far`}</p>

          <div className="mt-5 space-y-5">
            {Object.entries(STATE).map(([key, s]) => {
              const count = view.status[key];
              const pct = view.monthCount ? Math.round((count / view.monthCount) * 100) : 0;
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 text-slate-600"><s.Icon size={14} aria-hidden="true" className={s.pill.split(' ')[1]} /> {s.label}</span>
                    <span className="text-slate-500"><span className="font-semibold text-slate-800">{loading ? '–' : count}</span> · {taka(view.amounts[key])}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${s.bar} transition-[width] duration-700 ease-out`} style={{ width: loading ? '0%' : `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
            <Link href="/dashboard/admin/orders" className="rounded-lg bg-teal-600 px-3 py-2 text-center text-sm font-medium text-white transition hover:bg-teal-700">Orders</Link>
            <Link href="/dashboard/admin/incomplete-orders" className="rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-600 transition hover:bg-slate-50">Incomplete</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
