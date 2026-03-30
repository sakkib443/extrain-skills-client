'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  FiUsers, FiBook, FiDollarSign, FiAward, FiCalendar,
  FiTrendingUp, FiBarChart2, FiPieChart, FiGrid,
  FiActivity, FiClock, FiFilter, FiRefreshCw,
  FiArrowLeft, FiCheckCircle,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';
const hdrs = () => ({ Authorization: `Bearer ${getToken()}` });

const QUICK_FILTERS = [
  { label: 'This Month', key: 'thisMonth' },
  { label: '3 Months', key: '3m' },
  { label: '6 Months', key: '6m' },
  { label: 'This Year', key: 'year' },
  { label: 'All Time', key: 'all' },
];

const getQuickFilterDates = (key) => {
  const now = new Date();
  const end = now.toISOString().split('T')[0];
  let start;
  switch (key) {
    case 'thisMonth':
      start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]; break;
    case '3m': { const d = new Date(now); d.setMonth(d.getMonth() - 2); d.setDate(1); start = d.toISOString().split('T')[0]; break; }
    case '6m': { const d = new Date(now); d.setMonth(d.getMonth() - 5); d.setDate(1); start = d.toISOString().split('T')[0]; break; }
    case 'year': start = `${now.getFullYear()}-01-01`; break;
    case 'all': return { startDate: '', endDate: '' };
    default: return { startDate: '', endDate: '' };
  }
  return { startDate: start, endDate: end };
};

// Smooth bezier curve helper
function smoothLine(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [popular, setPopular] = useState([]);
  const [revSummary, setRevSummary] = useState(null);
  const [growth, setGrowth] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeFilter, setActiveFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [appliedStart, setAppliedStart] = useState('');
  const [appliedEnd, setAppliedEnd] = useState('');

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();
    if (appliedStart) params.set('startDate', appliedStart);
    if (appliedEnd) params.set('endDate', appliedEnd);
    const q = params.toString();
    return q ? `?${q}` : '';
  }, [appliedStart, appliedEnd]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const q = buildQuery();
    try {
      const [s, t, r, p, rs, g] = await Promise.all([
        fetch(`${API}/analytics/dashboard${q}`, { headers: hdrs() }).then(r => r.json()),
        fetch(`${API}/analytics/enrollment-trends${q}`, { headers: hdrs() }).then(r => r.json()),
        fetch(`${API}/analytics/revenue-by-month${q}`, { headers: hdrs() }).then(r => r.json()),
        fetch(`${API}/analytics/popular-courses${q}`, { headers: hdrs() }).then(r => r.json()),
        fetch(`${API}/analytics/revenue-summary${q}`, { headers: hdrs() }).then(r => r.json()),
        fetch(`${API}/analytics/student-growth${q}`, { headers: hdrs() }).then(r => r.json()),
      ]);
      if (s.success) setStats(s.data);
      if (t.success) setTrends(t.data || []);
      if (r.success) setRevenue(r.data || []);
      if (p.success) setPopular(p.data || []);
      if (rs.success) setRevSummary(rs.data);
      if (g.success) setGrowth(g.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [buildQuery]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleQuickFilter = (key) => {
    setActiveFilter(key);
    const { startDate: s, endDate: e } = getQuickFilterDates(key);
    setStartDate(s); setEndDate(e); setAppliedStart(s); setAppliedEnd(e);
  };
  const handleApply = () => { setActiveFilter('custom'); setAppliedStart(startDate); setAppliedEnd(endDate); };
  const handleReset = () => { setActiveFilter('all'); setStartDate(''); setEndDate(''); setAppliedStart(''); setAppliedEnd(''); };

  const filterLabel = activeFilter === 'custom'
    ? `${startDate} — ${endDate}`
    : QUICK_FILTERS.find(f => f.key === activeFilter)?.label || 'All Time';

  // ─── Revenue Line Chart ────────────────────────────────────
  const maxRev = Math.max(...revenue.map(r => r.revenue), 1);
  const RW = 700, RH = 220, RPX = 50, RPY = 15;
  const rUsableW = RW - RPX - 20, rUsableH = RH - RPY - 30;

  const revPts = useMemo(() => revenue.map((r, i) => {
    const x = RPX + (i / Math.max(revenue.length - 1, 1)) * rUsableW;
    const y = RPY + rUsableH - (r.revenue / maxRev) * rUsableH;
    return [x, y];
  }), [revenue, maxRev, rUsableW, rUsableH]);

  const revLine = useMemo(() => smoothLine(revPts), [revPts]);
  const revArea = useMemo(() => {
    if (revPts.length < 2) return '';
    return `${revLine} L ${revPts[revPts.length - 1][0]},${RPY + rUsableH} L ${revPts[0][0]},${RPY + rUsableH} Z`;
  }, [revLine, revPts, rUsableH]);

  const revGrid = useMemo(() => {
    const lines = [];
    for (let i = 0; i <= 4; i++) {
      const y = RPY + (i / 4) * rUsableH;
      const val = maxRev * ((4 - i) / 4);
      lines.push({ y, label: val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(0) });
    }
    return lines;
  }, [maxRev, rUsableH]);

  // ─── Enrollment Trends Line Chart ─────────────────────────
  const maxTrend = Math.max(...trends.map(t => t.count), 1);
  const trendPts = useMemo(() => trends.map((t, i) => {
    const x = RPX + (i / Math.max(trends.length - 1, 1)) * rUsableW;
    const y = RPY + rUsableH - (t.count / maxTrend) * rUsableH;
    return [x, y];
  }), [trends, maxTrend, rUsableW, rUsableH]);

  const trendLine = useMemo(() => smoothLine(trendPts), [trendPts]);
  const trendArea = useMemo(() => {
    if (trendPts.length < 2) return '';
    return `${trendLine} L ${trendPts[trendPts.length - 1][0]},${RPY + rUsableH} L ${trendPts[0][0]},${RPY + rUsableH} Z`;
  }, [trendLine, trendPts, rUsableH]);

  const trendGrid = useMemo(() => {
    const lines = [];
    for (let i = 0; i <= 4; i++) {
      const y = RPY + (i / 4) * rUsableH;
      const val = Math.round(maxTrend * ((4 - i) / 4));
      lines.push({ y, label: val });
    }
    return lines;
  }, [maxTrend, rUsableH]);

  // ─── Student Growth Bar Chart data ─────────────────────────
  const maxGrowth = Math.max(...growth.map(g => g.count), 1);

  // ─── Payment Methods donut ─────────────────────────────────
  const DONUT_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6'];
  const paymentMethods = revSummary?.paymentMethods || [];
  const payTotal = paymentMethods.reduce((s, m) => s + (m.amount || 0), 0);

  // ─── Stats ─────────────────────────────────────────────────
  const statCards = stats ? [
    { title: 'TOTAL STUDENTS', val: stats.totalStudents, icon: FiUsers, bg: 'from-blue-400 to-blue-600' },
    { title: 'TOTAL COURSES', val: stats.totalCourses, icon: FiBook, bg: 'from-indigo-400 to-indigo-600' },
    { title: 'ENROLLMENTS', val: stats.totalEnrollments, icon: FiTrendingUp, bg: 'from-amber-400 to-amber-600' },
    { title: 'CERTIFICATES', val: stats.totalCertificates, icon: FiAward, bg: 'from-emerald-400 to-emerald-600' },
    { title: 'MENTORS', val: stats.totalMentors, icon: FiUsers, bg: 'from-purple-400 to-purple-600' },
    { title: 'ACTIVE ENROLL', val: stats.activeEnrollments, icon: FiActivity, bg: 'from-cyan-400 to-cyan-600' },
    { title: 'PENDING PAY', val: stats.pendingPayments, icon: FiDollarSign, bg: 'from-rose-400 to-rose-600' },
    { title: 'TOTAL CLASSES', val: stats.totalClasses, icon: FiClock, bg: 'from-pink-400 to-pink-600' },
  ] : [];

  return (
    <div className="space-y-5">
      {/* ═══ Header ═══ */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
            <FiBarChart2 size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 outfit">Full Analytics</h1>
            <p className="text-xs text-slate-400">
              Comprehensive insights — <span className="font-medium text-teal-600">{filterLabel}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/admin" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition">
            <FiArrowLeft size={12} /> Dashboard
          </Link>
          <button onClick={handleReset} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition">
            <FiRefreshCw size={12} /> Reset
          </button>
        </div>
      </div>

      {/* ═══ Filters ═══ */}
      <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_FILTERS.map(f => (
            <button key={f.key} onClick={() => handleQuickFilter(f.key)}
              className={`px-3.5 py-1.5 text-xs rounded-lg font-medium transition-all ${activeFilter === f.key
                ? 'bg-teal-600 text-white shadow-sm shadow-teal-200'
                : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-teal-300 hover:text-teal-600'
              }`}>
              {f.label}
            </button>
          ))}
          <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block" />
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
              <FiCalendar size={11} className="text-slate-400" />
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                className="text-xs text-slate-600 outline-none bg-transparent w-[110px]" />
            </div>
            <span className="text-slate-400 text-xs">to</span>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
              <FiCalendar size={11} className="text-slate-400" />
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
                className="text-xs text-slate-600 outline-none bg-transparent w-[110px]" />
            </div>
            <button onClick={handleApply} disabled={!startDate || !endDate}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 disabled:opacity-40 transition shadow-sm">
              <FiFilter size={11} /> Apply
            </button>
          </div>
        </div>
      </div>

      {/* ═══ Stats Grid ═══ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200/60 p-5 h-[90px] animate-pulse" />
          ))
        ) : (
          statCards.map(s => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.bg} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0`}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-800 outfit">{s.val ?? 0}</p>
                    <p className="text-[10px] font-semibold text-slate-400 tracking-wider">{s.title}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ═══ Charts Row 1: Revenue + Enrollment Trends ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Revenue Line Chart */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
          <div className="flex items-center justify-between px-5 pt-5 pb-2">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-800 outfit-semibold">Revenue by Month</h2>
              <p className="text-xs text-slate-400 mt-0.5">{activeFilter === 'all' ? 'Last 12 months' : filterLabel}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Revenue
              </span>
            </div>
          </div>
          <div className="px-2 pb-1">
            {loading ? (
              <div className="h-[220px] bg-slate-50 rounded-lg animate-pulse mx-3 my-2" />
            ) : revenue.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-sm text-slate-400">No data</div>
            ) : (
              <svg viewBox={`0 0 ${RW} ${RH}`} className="w-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {revGrid.map((line, i) => (
                  <g key={i}>
                    <line x1={RPX} y1={line.y} x2={RPX + rUsableW} y2={line.y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x={RPX - 8} y={line.y + 3.5} fontSize="9" fill="#94a3b8" textAnchor="end" fontFamily="Inter, sans-serif">{line.label}</text>
                  </g>
                ))}
                <line x1={RPX} y1={RPY + rUsableH} x2={RPX + rUsableW} y2={RPY + rUsableH} stroke="#e2e8f0" strokeWidth="1" />
                {revenue.map((r, i) => {
                  const x = RPX + (i / Math.max(revenue.length - 1, 1)) * rUsableW;
                  return <text key={i} x={x} y={RH - 5} fontSize="9" fill="#94a3b8" textAnchor="middle" fontFamily="Inter, sans-serif">{r.month}</text>;
                })}
                {revArea && <path d={revArea} fill="url(#revAreaGrad)" />}
                {revLine && <path d={revLine} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
                {revPts.map(([x, y], i) => (
                  <g key={i} className="group/dot">
                    <circle cx={x} cy={y} r="12" fill="transparent" className="cursor-pointer" />
                    <circle cx={x} cy={y} r="3" fill="#10b981" stroke="white" strokeWidth="2" className="opacity-0 group-hover/dot:opacity-100 transition-opacity" />
                    <rect x={x - 25} y={y - 26} width="50" height="18" rx="4" fill="#1e293b" className="opacity-0 group-hover/dot:opacity-100 transition-opacity" />
                    <text x={x} y={y - 14} fontSize="9" fill="white" textAnchor="middle" fontWeight="600" className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                      ৳{revenue[i]?.revenue?.toLocaleString() || 0}
                    </text>
                  </g>
                ))}
              </svg>
            )}
          </div>
        </div>

        {/* Enrollment Trends Line Chart */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
          <div className="flex items-center justify-between px-5 pt-5 pb-2">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-800 outfit-semibold">Enrollment Trends</h2>
              <p className="text-xs text-slate-400 mt-0.5">{activeFilter === 'all' ? 'Last 12 months' : filterLabel}</p>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-indigo-500" /> Enrollments
            </span>
          </div>
          <div className="px-2 pb-1">
            {loading ? (
              <div className="h-[220px] bg-slate-50 rounded-lg animate-pulse mx-3 my-2" />
            ) : trends.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-sm text-slate-400">No data</div>
            ) : (
              <svg viewBox={`0 0 ${RW} ${RH}`} className="w-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {trendGrid.map((line, i) => (
                  <g key={i}>
                    <line x1={RPX} y1={line.y} x2={RPX + rUsableW} y2={line.y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x={RPX - 8} y={line.y + 3.5} fontSize="9" fill="#94a3b8" textAnchor="end" fontFamily="Inter, sans-serif">{line.label}</text>
                  </g>
                ))}
                <line x1={RPX} y1={RPY + rUsableH} x2={RPX + rUsableW} y2={RPY + rUsableH} stroke="#e2e8f0" strokeWidth="1" />
                {trends.map((t, i) => {
                  const x = RPX + (i / Math.max(trends.length - 1, 1)) * rUsableW;
                  return <text key={i} x={x} y={RH - 5} fontSize="9" fill="#94a3b8" textAnchor="middle" fontFamily="Inter, sans-serif">{t.month}</text>;
                })}
                {trendArea && <path d={trendArea} fill="url(#trendAreaGrad)" />}
                {trendLine && <path d={trendLine} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
                {trendPts.map(([x, y], i) => (
                  <g key={i} className="group/dot">
                    <circle cx={x} cy={y} r="12" fill="transparent" className="cursor-pointer" />
                    <circle cx={x} cy={y} r="3" fill="#6366f1" stroke="white" strokeWidth="2" className="opacity-0 group-hover/dot:opacity-100 transition-opacity" />
                    <rect x={x - 16} y={y - 24} width="32" height="16" rx="4" fill="#1e293b" className="opacity-0 group-hover/dot:opacity-100 transition-opacity" />
                    <text x={x} y={y - 13} fontSize="9" fill="white" textAnchor="middle" fontWeight="600" className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                      {trends[i]?.count || 0}
                    </text>
                  </g>
                ))}
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* ═══ Row 2: Revenue Summary + Payment Donut + Student Growth ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Revenue Summary Card */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white">
              <FiDollarSign size={14} />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-slate-800">Revenue Summary</h2>
              {revSummary?.isFiltered && <p className="text-[10px] text-teal-500 font-medium">📅 Filtered</p>}
            </div>
          </div>
          {loading ? (
            <div className="space-y-3">
              <div className="h-16 bg-slate-50 rounded-xl animate-pulse" />
              <div className="h-12 bg-slate-50 rounded-xl animate-pulse" />
            </div>
          ) : revSummary ? (
            <>
              <div className="text-center py-4 mb-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
                <p className="text-3xl font-bold text-slate-900 outfit">৳{revSummary.totalRevenue?.toLocaleString()}</p>
                <p className="text-xs text-slate-400 mt-1">{revSummary.isFiltered ? 'Filtered Revenue' : 'Total Revenue'}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-100">
                  <p className="text-lg font-bold text-emerald-600 outfit">৳{revSummary.thisMonthRevenue?.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-500">This Month</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                  <p className="text-lg font-bold text-blue-600 outfit">{revSummary.totalTransactions}</p>
                  <p className="text-[11px] text-slate-500">Transactions</p>
                </div>
              </div>
            </>
          ) : <p className="text-sm text-slate-400 text-center py-8">No data</p>}
        </div>

        {/* Payment Methods Donut */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white">
              <FiPieChart size={14} />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-slate-800">Payment Methods</h2>
              <p className="text-[11px] text-slate-400">Revenue by payment gateway</p>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center py-1">
            {loading ? (
              <div className="w-[140px] h-[140px] bg-slate-100 rounded-full animate-pulse" />
            ) : paymentMethods.length === 0 ? (
              <p className="text-sm text-slate-400">No data</p>
            ) : (
              <div className="relative" style={{ width: 160, height: 160 }}>
                <svg viewBox="0 0 160 160" className="w-full h-full">
                  {(() => {
                    const cx = 80, cy = 80, r = 65, innerR = 44;
                    let accAngle = -90;
                    return paymentMethods.map((m, i) => {
                      const angle = (m.amount / payTotal) * 360;
                      const gap = paymentMethods.length > 1 ? 2.5 : 0;
                      const startAngle = accAngle + gap / 2;
                      const endAngle = accAngle + angle - gap / 2;
                      accAngle += angle;
                      const startRad = (startAngle * Math.PI) / 180;
                      const endRad = (endAngle * Math.PI) / 180;
                      const largeArc = (endAngle - startAngle) > 180 ? 1 : 0;
                      const x1 = cx + r * Math.cos(startRad), y1 = cy + r * Math.sin(startRad);
                      const x2 = cx + r * Math.cos(endRad), y2 = cy + r * Math.sin(endRad);
                      const ix1 = cx + innerR * Math.cos(endRad), iy1 = cy + innerR * Math.sin(endRad);
                      const ix2 = cx + innerR * Math.cos(startRad), iy2 = cy + innerR * Math.sin(startRad);
                      const d = `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2} Z`;
                      return <path key={i} d={d} fill={DONUT_COLORS[i % DONUT_COLORS.length]} className="hover:opacity-80 transition-opacity cursor-default drop-shadow-sm" />;
                    });
                  })()}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-slate-800 outfit">{paymentMethods.length}</span>
                  <span className="text-[10px] text-teal-500 font-medium">Methods</span>
                </div>
              </div>
            )}
          </div>
          <div className="space-y-2 mt-2">
            {paymentMethods.map((m, i) => {
              const pct = payTotal > 0 ? Math.round((m.amount / payTotal) * 100) : 0;
              return (
                <div key={i} className="flex items-center justify-between group cursor-default">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                    <span className="text-sm text-slate-600 capitalize group-hover:text-slate-900 transition">{m.method}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-800">৳{m.amount?.toLocaleString()}</span>
                    <span className="text-xs text-slate-400 w-8 text-right">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Student Growth */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white">
              <FiUsers size={14} />
            </div>
            <h2 className="text-[15px] font-semibold text-slate-800">Student Growth</h2>
          </div>
          {loading ? (
            <div className="h-[180px] bg-slate-50 rounded-lg animate-pulse" />
          ) : growth.length === 0 ? (
            <div className="h-[180px] flex items-center justify-center text-sm text-slate-400">No data</div>
          ) : (
            <div className="flex items-end gap-1.5 h-[180px]">
              {growth.map((g, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[9px] font-semibold text-slate-500">{g.count}</span>
                  <div className="w-full rounded-lg bg-gradient-to-t from-blue-500 to-blue-300 hover:from-blue-600 hover:to-blue-400 transition-all cursor-default shadow-sm"
                    style={{ height: `${Math.max((g.count / maxGrowth) * 100, 6)}%` }} />
                  <span className="text-[8px] text-slate-400 truncate w-full text-center">{g.month}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ═══ Popular Courses ═══ */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white">
              <FiBarChart2 size={14} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Popular Courses</h2>
              <p className="text-[11px] text-slate-400">Ranked by enrollment {activeFilter !== 'all' ? `(${filterLabel})` : ''}</p>
            </div>
          </div>
          <Link href="/dashboard/admin/course" className="text-xs text-teal-600 hover:text-teal-700 font-medium transition">
            View All →
          </Link>
        </div>
        <div className="p-5">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-10 bg-slate-50 rounded-lg animate-pulse" />)}
            </div>
          ) : popular.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">No enrollment data</p>
          ) : (
            <div className="space-y-3">
              {popular.map((c, i) => {
                const maxEnroll = popular[0]?.enrollments || 1;
                const barColors = [
                  'from-amber-400 to-amber-500',
                  'from-slate-400 to-slate-500',
                  'from-orange-300 to-orange-400',
                  'from-teal-400 to-teal-500',
                  'from-blue-400 to-blue-500',
                ];
                return (
                  <div key={c.courseId} className="flex items-center gap-3 group">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-slate-200 text-slate-600' : i === 2 ? 'bg-orange-50 text-orange-500' : 'bg-slate-100 text-slate-500'
                      }`}>{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 truncate mb-1 group-hover:text-slate-900 transition">{c.title}</p>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className={`h-2 rounded-full bg-gradient-to-r ${barColors[i % barColors.length]} transition-all`}
                          style={{ width: `${(c.enrollments / maxEnroll) * 100}%` }} />
                      </div>
                    </div>
                    <span className="text-sm font-bold text-teal-600 shrink-0">{c.enrollments}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
