'use client';

import React, { useState, useEffect } from 'react';
import {
  FiUsers, FiBook, FiDollarSign, FiAward, FiCalendar,
  FiLoader, FiTrendingUp, FiBarChart2, FiPieChart,
} from 'react-icons/fi';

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

  if (loading) return <div className="p-6 min-h-screen bg-slate-50 flex items-center justify-center"><FiLoader className="animate-spin text-[#41bfb8]" size={30} /></div>;

  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      <div className="mb-8"><h1 className="text-3xl font-bold text-slate-900 outfit">Analytics Dashboard</h1></div>

      {/* Top Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Students', value: stats.totalStudents, icon: FiUsers, color: '#41bfb8', bg: 'bg-teal-50' },
            { label: 'Courses', value: stats.totalCourses, icon: FiBook, color: '#6366f1', bg: 'bg-indigo-50' },
            { label: 'Enrollments', value: stats.totalEnrollments, icon: FiTrendingUp, color: '#f59e0b', bg: 'bg-amber-50' },
            { label: 'Certificates', value: stats.totalCertificates, icon: FiAward, color: '#10b981', bg: 'bg-emerald-50' },
            { label: 'Mentors', value: stats.totalMentors, icon: FiUsers, color: '#8b5cf6', bg: 'bg-purple-50' },
            { label: 'Active', value: stats.activeEnrollments, icon: FiBarChart2, color: '#06b6d4', bg: 'bg-cyan-50' },
            { label: 'Pending Pay', value: stats.pendingPayments, icon: FiDollarSign, color: '#ef4444', bg: 'bg-red-50' },
            { label: 'Classes', value: stats.totalClasses, icon: FiCalendar, color: '#ec4899', bg: 'bg-pink-50' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon style={{ color: s.color }} size={22} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Enrollment Trends Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><FiTrendingUp className="text-[#41bfb8]" /> Enrollment Trends</h3>
          <div className="flex items-end gap-1 h-48">
            {trends.map((t, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[9px] font-bold text-slate-600">{t.count}</span>
                <div className="w-full rounded-t-md bg-gradient-to-t from-[#41bfb8] to-[#41bfb8]/60 transition-all duration-500"
                  style={{ height: `${Math.max((t.count / maxTrend) * 100, 4)}%` }} />
                <span className="text-[8px] text-slate-400">{t.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><FiDollarSign className="text-emerald-600" /> Revenue by Month</h3>
          <div className="flex items-end gap-1 h-48">
            {revenue.map((r, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[9px] font-bold text-slate-600">৳{(r.revenue / 1000).toFixed(0)}k</span>
                <div className="w-full rounded-t-md bg-gradient-to-t from-emerald-500 to-emerald-300 transition-all duration-500"
                  style={{ height: `${Math.max((r.revenue / maxRev) * 100, 4)}%` }} />
                <span className="text-[8px] text-slate-400">{r.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Summary */}
        {revSummary && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><FiPieChart className="text-purple-600" /> Revenue Summary</h3>
            <div className="space-y-4">
              <div className="text-center py-4">
                <p className="text-4xl font-bold text-slate-900">৳{revSummary.totalRevenue?.toLocaleString()}</p>
                <p className="text-xs text-slate-500 mt-1">Total Revenue</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-emerald-50 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-emerald-600">৳{revSummary.thisMonthRevenue?.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500">This Month</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-blue-600">{revSummary.totalTransactions}</p>
                  <p className="text-[10px] text-slate-500">Transactions</p>
                </div>
              </div>
              {revSummary.paymentMethods?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-600 mb-2">By Method</p>
                  {revSummary.paymentMethods.map((m, i) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1 border-b last:border-0">
                      <span className="text-slate-600 capitalize">{m.method}</span>
                      <span className="font-bold text-slate-800">৳{m.amount?.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Popular Courses */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm lg:col-span-2">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><FiBarChart2 className="text-amber-600" /> Popular Courses</h3>
          <div className="space-y-3">
            {popular.length === 0 ? <p className="text-slate-500 text-sm">No data</p> :
              popular.map((c, i) => (
                <div key={c.courseId} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800">{c.title}</p>
                    <div className="w-full bg-slate-100 rounded-full h-2 mt-1">
                      <div className="h-2 rounded-full bg-gradient-to-r from-[#41bfb8] to-emerald-400"
                        style={{ width: `${(c.enrollments / Math.max(popular[0]?.enrollments, 1)) * 100}%` }} />
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#41bfb8]">{c.enrollments}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Student Growth */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><FiUsers className="text-blue-600" /> Student Growth</h3>
        <div className="flex items-end gap-1 h-40">
          {growth.map((g, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[9px] font-bold text-slate-600">{g.count}</span>
              <div className="w-full rounded-t-md bg-gradient-to-t from-blue-500 to-blue-300 transition-all"
                style={{ height: `${Math.max((g.count / maxGrowth) * 100, 4)}%` }} />
              <span className="text-[8px] text-slate-400">{g.month}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
