'use client';

import React, { useState, useEffect } from 'react';
import {
  FiUsers, FiBook, FiDollarSign, FiAward, FiCalendar,
  FiLoader, FiTrendingUp, FiBarChart2, FiPieChart,
  FiActivity, FiTarget, FiClock,
} from 'react-icons/fi';
import { SkeletonCard, SkeletonChart } from '@/components/Shared/Skeleton';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';
const headers = () => ({ Authorization: `Bearer ${getToken()}` });

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [popular, setPopular] = useState([]);
  const [revSummary, setRevSummary] = useState(null);
  const [growth, setGrowth] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [s, t, r, p, rs, g] = await Promise.all([
          fetch(`${API}/analytics/dashboard`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/analytics/enrollment-trends`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/analytics/revenue-by-month`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/analytics/popular-courses`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/analytics/revenue-summary`, { headers: headers() }).then(r => r.json()),
          fetch(`${API}/analytics/student-growth`, { headers: headers() }).then(r => r.json()),
        ]);
        if (s.success) setStats(s.data);
        if (t.success) setTrends(t.data || []);
        if (r.success) setRevenue(r.data || []);
        if (p.success) setPopular(p.data || []);
        if (rs.success) setRevSummary(rs.data);
        if (g.success) setGrowth(g.data || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const maxTrend = Math.max(...trends.map(t => t.count), 1);
  const maxRev = Math.max(...revenue.map(r => r.revenue), 1);
  const maxGrowth = Math.max(...growth.map(g => g.count), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Comprehensive insights into your academy performance</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <FiCalendar size={14} />
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </div>

      {/* Top Stats */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Students', value: stats.totalStudents, icon: FiUsers, color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-100' },
            { label: 'Courses', value: stats.totalCourses, icon: FiBook, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' },
            { label: 'Enrollments', value: stats.totalEnrollments, icon: FiTrendingUp, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
            { label: 'Certificates', value: stats.totalCertificates, icon: FiAward, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
            { label: 'Mentors', value: stats.totalMentors, icon: FiUsers, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
            { label: 'Active', value: stats.activeEnrollments, icon: FiActivity, color: 'text-cyan-600', bg: 'bg-cyan-50', border: 'border-cyan-100' },
            { label: 'Pending Pay', value: stats.pendingPayments, icon: FiDollarSign, color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-100' },
            { label: 'Classes', value: stats.totalClasses, icon: FiClock, color: 'text-pink-600', bg: 'bg-pink-50', border: 'border-pink-100' },
          ].map(s => (
            <div key={s.label} className={`bg-white rounded-xl border ${s.border} p-4 shadow-sm hover:shadow-md transition`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon size={18} className={s.color} />
                </div>
                <div>
                  <p className={`text-xl font-bold text-slate-800 outfit`}>{s.value}</p>
                  <p className="text-sm text-slate-400">{s.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrollment Trends */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-slate-700 outfit-semibold">Enrollment Trends</h3>
              <p className="text-xs text-slate-400 mt-0.5">Monthly enrollments overview</p>
            </div>
            <FiTrendingUp size={18} className="text-teal-500" />
          </div>
          <div className="flex items-end gap-2 h-48">
            {trends.map((t, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="text-xs font-medium text-slate-600">{t.count}</span>
                <div className="w-full rounded-lg bg-gradient-to-t from-teal-500 to-teal-300 hover:from-teal-600 hover:to-teal-400 transition-all cursor-default"
                  style={{ height: `${Math.max((t.count / maxTrend) * 100, 6)}%` }} />
                <span className="text-[10px] text-slate-400">{t.month}</span>
              </div>
            ))}
            {trends.length === 0 && <p className="text-sm text-slate-400 mx-auto">No data</p>}
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-slate-700 outfit-semibold">Revenue by Month</h3>
              <p className="text-xs text-slate-400 mt-0.5">Monthly revenue breakdown</p>
            </div>
            <FiDollarSign size={18} className="text-emerald-500" />
          </div>
          <div className="flex items-end gap-2 h-48">
            {revenue.map((r, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="text-xs font-medium text-slate-600">৳{(r.revenue / 1000).toFixed(0)}k</span>
                <div className="w-full rounded-lg bg-gradient-to-t from-emerald-500 to-emerald-300 hover:from-emerald-600 hover:to-emerald-400 transition-all cursor-default"
                  style={{ height: `${Math.max((r.revenue / maxRev) * 100, 6)}%` }} />
                <span className="text-[10px] text-slate-400">{r.month}</span>
              </div>
            ))}
            {revenue.length === 0 && <p className="text-sm text-slate-400 mx-auto">No data</p>}
          </div>
        </div>
      </div>

      {/* Revenue Summary + Popular Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Summary */}
        {revSummary && (
          <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-slate-700 outfit-semibold">Revenue Summary</h3>
              <FiPieChart size={18} className="text-purple-500" />
            </div>
            <div className="text-center py-4 mb-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
              <p className="text-3xl font-bold text-slate-900 outfit">৳{revSummary.totalRevenue?.toLocaleString()}</p>
              <p className="text-sm text-slate-400 mt-1">Total Revenue</p>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-emerald-50 rounded-xl p-3.5 text-center border border-emerald-100">
                <p className="text-lg font-bold text-emerald-600">৳{revSummary.thisMonthRevenue?.toLocaleString()}</p>
                <p className="text-xs text-slate-500 mt-0.5">This Month</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3.5 text-center border border-blue-100">
                <p className="text-lg font-bold text-blue-600">{revSummary.totalTransactions}</p>
                <p className="text-xs text-slate-500 mt-0.5">Transactions</p>
              </div>
            </div>
            {revSummary.paymentMethods?.length > 0 && (
              <div>
                <p className="text-sm font-medium text-slate-500 mb-2">Payment Methods</p>
                <div className="space-y-2">
                  {revSummary.paymentMethods.map((m, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-2 px-3 bg-slate-50 rounded-lg">
                      <span className="text-slate-600 capitalize">{m.method}</span>
                      <span className="font-semibold text-slate-800">৳{m.amount?.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Popular Courses */}
        <div className={`bg-white rounded-xl border border-slate-200/60 shadow-sm p-6 ${revSummary ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-700 outfit-semibold">Popular Courses</h3>
              <p className="text-xs text-slate-400 mt-0.5">Ranked by enrollment count</p>
            </div>
            <FiBarChart2 size={18} className="text-amber-500" />
          </div>
          <div className="space-y-4">
            {popular.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No enrollment data available</p>
            ) : (
              popular.map((c, i) => (
                <div key={c.courseId} className="flex items-center gap-4">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                    i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-slate-200 text-slate-600' : i === 2 ? 'bg-orange-50 text-orange-500' : 'bg-slate-100 text-slate-500'
                  }`}>{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700">{c.title}</p>
                    <div className="w-full bg-slate-100 rounded-full h-2 mt-1.5">
                      <div className="h-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all"
                        style={{ width: `${(c.enrollments / Math.max(popular[0]?.enrollments, 1)) * 100}%` }} />
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-teal-600">{c.enrollments}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Student Growth */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-semibold text-slate-700 outfit-semibold">Student Growth</h3>
            <p className="text-xs text-slate-400 mt-0.5">New student registrations over time</p>
          </div>
          <FiUsers size={18} className="text-blue-500" />
        </div>
        <div className="flex items-end gap-2 h-44">
          {growth.map((g, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <span className="text-xs font-medium text-slate-600">{g.count}</span>
              <div className="w-full rounded-lg bg-gradient-to-t from-blue-500 to-blue-300 hover:from-blue-600 hover:to-blue-400 transition-all cursor-default"
                style={{ height: `${Math.max((g.count / maxGrowth) * 100, 6)}%` }} />
              <span className="text-[10px] text-slate-400">{g.month}</span>
            </div>
          ))}
          {growth.length === 0 && <p className="text-sm text-slate-400 mx-auto">No data</p>}
        </div>
      </div>
    </div>
  );
}
