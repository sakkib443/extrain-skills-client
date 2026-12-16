'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiEye, FiMonitor, FiRefreshCw, FiRepeat, FiSmartphone, FiTablet, FiUsers } from 'react-icons/fi';
import { request } from '@/components/Admin/orders/orderUtils';
import SalesTrendChart from '@/components/Admin/SalesTrendChart';

const PAGE = '/earn-with-ai-video-editing';
const SOURCES = { facebook: 'Facebook', instagram: 'Instagram', google: 'Google', youtube: 'YouTube', whatsapp: 'WhatsApp', website: 'Our website', direct: 'Direct / typed link', other: 'Other sites' };
const DEVICE = { mobile: ['Mobile', FiSmartphone], desktop: ['Computer', FiMonitor], tablet: ['Tablet', FiTablet] };

const num = (n) => (n || 0).toLocaleString('en-IN');
const pct = (n, of) => (of ? Math.round((n / of) * 100) : 0);

// The same wave chart as the dashboard: one line at a time, and the hover card lists both for that date
const CHART_SERIES = [
  { key: 'visits', label: 'Visits', color: '#0d9488', whole: true, axis: (v) => String(v), full: (v) => num(v), count: (v) => `${num(v)} visit${v === 1 ? '' : 's'}` },
  { key: 'devices', label: 'Devices', color: '#0284c7', whole: true, axis: (v) => String(v), full: (v) => num(v), count: (v) => `${num(v)} device${v === 1 ? '' : 's'}` },
];
const toggle = (on) => `rounded-md px-3 py-1.5 text-sm font-medium transition ${on ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`;

export default function PageViews() {
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState('visits');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await request(`/views/summary?page=${encodeURIComponent(PAGE)}&days=${days}`);
      setData(r.data);
    } catch (e) {
      setError(e.message || 'Could not load the visits');
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  // Midday in Dhaka, so each date stays on its own day in the chart
  const chartDays = useMemo(() => (data?.byDay || []).map((d) => ({ ...d, date: new Date(`${d.date}T12:00:00+06:00`) })), [data]);
  const best = chartDays.reduce((top, d) => (d[metric] > (top?.[metric] || 0) ? d : top), null);
  const series = CHART_SERIES.find((x) => x.key === metric);

  const t = data?.totals || {};
  const mobile = data?.deviceTypes?.find((d) => d.type === 'mobile')?.devices || 0;
  const stats = [
    { label: 'Visits', value: num(t.visits), note: `${num(data?.today?.visits)} today`, Icon: FiEye, tint: 'bg-teal-50 text-teal-600' },
    { label: 'Devices', value: num(t.devices), note: `${num(data?.today?.devices)} today`, Icon: FiUsers, tint: 'bg-sky-50 text-sky-600' },
    { label: 'Came back', value: num(t.cameBack), note: `${pct(t.cameBack, t.devices)}% of devices came again`, Icon: FiRepeat, tint: 'bg-violet-50 text-violet-600' },
    { label: 'On mobile', value: `${pct(mobile, t.devices)}%`, note: `${num(mobile)} of ${num(t.devices)} devices`, Icon: FiSmartphone, tint: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Page Views</h1>
          <p className="mt-1 text-sm text-slate-500">
            Earn with AI Video Editing page
            {data?.countingSince && <> · counting since {new Date(data.countingSince).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' })}</>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Days">
            {[7, 30, 90].map((n) => (
              <button key={n} onClick={() => setDays(n)} aria-pressed={days === n} className={toggle(days === n)}>{n} days</button>
            ))}
          </div>
          <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60">
            <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>}

      {/* The four numbers, in one panel like the dashboard */}
      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm lg:grid-cols-4">
        {stats.map(({ label, value, note, Icon, tint }, i) => (
          <div key={label} className={`px-4 py-3.5 ${i % 2 ? 'border-l border-slate-100' : ''} ${i > 1 ? 'border-t border-slate-100 lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}>
            <div className="flex items-center gap-2.5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}><Icon size={15} aria-hidden="true" /></span>
              <p className="text-[13px] font-medium text-slate-500">{label}</p>
            </div>
            <p className="mt-2.5 text-[26px] font-bold leading-none text-slate-900 outfit">
              {loading && !data ? <span className="inline-block h-7 w-16 animate-pulse rounded-md bg-slate-100" /> : value}
            </p>
            <p className="mt-2 text-xs text-slate-500">{loading && !data ? ' ' : note}</p>
          </div>
        ))}
      </div>

      <section className="flex flex-col rounded-xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4">
          <div>
            <h2 className="text-base font-semibold text-slate-800 outfit">{metric === 'visits' ? 'Visits' : 'Devices'} per day</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {data ? <><span className="font-semibold text-slate-800">{num(t.visits)} visits</span> from {num(t.devices)} devices in the last {data.days} days · point at a date to see its numbers</> : 'Loading…'}
            </p>
          </div>
          {/* Click to switch the line between visits and devices */}
          <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Show">
            {CHART_SERIES.map((x) => (
              <button key={x.key} onClick={() => setMetric(x.key)} aria-pressed={metric === x.key} className={`${toggle(metric === x.key)} inline-flex items-center gap-1.5`}>
                <span className="h-2 w-2 rounded-full" style={{ background: x.color }} /> {x.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-2 pb-1 pt-2">
          {!data ? <div className="mx-2 h-[272px] animate-pulse rounded-lg bg-slate-50" /> : <SalesTrendChart days={chartDays} series={CHART_SERIES} active={metric} />}
        </div>

        {best && (
          <p className="mt-auto border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">
            Best day: <span className="font-semibold text-slate-700">{best.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            {' '}with {series.count(best[metric])}
          </p>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Breakdown
          title="How often they came"
          note="Devices, by number of visits"
          total={t.devices}
          rows={data ? [['1 time', data.repeat.once], ['2 times', data.repeat.twice], ['3 times or more', data.repeat.more]] : null}
        />
        <Breakdown
          title="Device"
          note="Which devices opened the page"
          total={t.devices}
          rows={data ? data.deviceTypes.map((d) => [DEVICE[d.type][0], d.devices, DEVICE[d.type][1]]) : null}
        />
        <Breakdown
          title="Where they came from"
          note="Visits, by the link they used"
          total={t.visits}
          rows={data ? data.sources.map((s) => [SOURCES[s.source] || s.source, s.visits]) : null}
        />
      </div>

      <p className="text-xs text-slate-400">
        A visit is one opening of the page; opening it again within 30 minutes is the same visit. A device is one phone or computer
        browser, so one person on two devices counts twice. Your own visits while signed in as staff are not counted.
      </p>
    </div>
  );
}

function Breakdown({ title, note, rows, total }) {
  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold text-slate-800 outfit">{title}</h2>
      <p className="mt-0.5 text-sm text-slate-500">{note}</p>
      <ul className="mt-4 space-y-3.5">
        {!rows && [0, 1, 2].map((i) => <li key={i} className="h-8 animate-pulse rounded-lg bg-slate-50" />)}
        {rows && rows.length === 0 && <li className="py-6 text-center text-sm text-slate-400">Nothing yet</li>}
        {rows && rows.map(([name, value, Icon]) => (
          <li key={name}>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="inline-flex items-center gap-2 text-slate-700">{Icon && <Icon size={13} className="text-slate-400" aria-hidden="true" />}{name}</span>
              <span className="font-semibold text-slate-900">{num(value)} <span className="text-xs font-normal text-slate-400">{pct(value, total)}%</span></span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-teal-500 transition-[width] duration-700" style={{ width: `${pct(value, total)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
