'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  FiCalendar, FiUsers, FiBook, FiClock,
  FiCheckCircle, FiArrowRight, FiRefreshCw,
  FiArrowLeft, FiTrendingUp, FiAlertCircle,
  FiPlay, FiTarget, FiSearch, FiFilter, FiX,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';
const hdrs = () => ({ Authorization: `Bearer ${getToken()}` });

const formatDate = (d) => {
  if (!d) return '—';
  const date = new Date(d);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const daysUntil = (d) => {
  if (!d) return 0;
  const diff = new Date(d) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const STATUS_STYLES = {
  upcoming: { label: 'Upcoming', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', dot: 'bg-blue-500' },
  active: { label: 'Running', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  completed: { label: 'Completed', bg: 'bg-slate-100', text: 'text-slate-500', border: 'border-slate-200', dot: 'bg-slate-400' },
};

export default function BatchAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('running');
  const [courses, setCourses] = useState([]);

  // Advanced filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [capacityFilter, setCapacityFilter] = useState('all');

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const CAPACITY_OPTIONS = [
    { key: 'all', label: 'All Capacity' },
    { key: 'full', label: 'Almost Full (80%+)' },
    { key: 'half', label: 'Half Filled (50-79%)' },
    { key: 'low', label: 'Low (<50%)' },
    { key: 'empty', label: 'Empty (0%)' },
  ];

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [batchRes, courseRes] = await Promise.all([
        fetch(`${API}/analytics/batch-overview`, { headers: hdrs() }).then(r => r.json()),
        fetch(`${API}/courses`).then(r => r.json()),
      ]);
      if (batchRes.success) setData(batchRes.data);
      const courseList = Array.isArray(courseRes) ? courseRes : (courseRes.data || []);
      setCourses(courseList);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const summary = data?.summary || { total: 0, upcoming: 0, running: 0, completed: 0 };
  const tabs = [
    { key: 'running', label: 'Running', count: summary.running, icon: FiPlay, color: 'emerald' },
    { key: 'upcoming', label: 'Upcoming', count: summary.upcoming, icon: FiClock, color: 'blue' },
    { key: 'completed', label: 'Completed', count: summary.completed, icon: FiCheckCircle, color: 'slate' },
  ];

  // Apply filters
  const rawBatches = data?.[activeTab] || [];
  const hasActiveFilter = searchQuery || selectedCourse || selectedMonth || capacityFilter !== 'all';

  const currentBatches = rawBatches.filter(batch => {
    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = (batch.name || batch.id || '').toLowerCase().includes(q);
      const matchCourse = (batch.courseName || batch.courseId?.title || '').toLowerCase().includes(q);
      if (!matchName && !matchCourse) return false;
    }
    // Course filter
    if (selectedCourse) {
      const courseId = typeof batch.courseId === 'object' ? batch.courseId?._id : batch.courseId;
      if (courseId !== selectedCourse) return false;
    }
    // Month filter
    if (selectedMonth) {
      const startMonth = new Date(batch.startDate).getMonth();
      if (startMonth !== parseInt(selectedMonth)) return false;
    }
    // Capacity filter
    if (capacityFilter !== 'all') {
      const pct = batch.seatsFilled || 0;
      if (capacityFilter === 'full' && pct < 80) return false;
      if (capacityFilter === 'half' && (pct < 50 || pct >= 80)) return false;
      if (capacityFilter === 'low' && (pct >= 50 || pct === 0)) return false;
      if (capacityFilter === 'empty' && pct !== 0) return false;
    }
    return true;
  });

  const clearFilters = () => {
    setSearchQuery(''); setSelectedCourse(''); setSelectedMonth(''); setCapacityFilter('all');
  };

  return (
    <div className="space-y-5">
      {/* ═══ Header ═══ */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white">
            <FiCalendar size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 outfit">Batch Analytics</h1>
            <p className="text-xs text-slate-400">Batch planning, enrollment & status overview</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/admin" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition">
            <FiArrowLeft size={12} /> Dashboard
          </Link>
          <button onClick={fetchData} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition">
            <FiRefreshCw size={12} /> Reload
          </button>
          <Link href="/dashboard/admin/batch/create" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition shadow-sm">
            <FiCalendar size={12} /> New Batch
          </Link>
        </div>
      </div>

      {/* ═══ Summary Cards ═══ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { title: 'TOTAL BATCHES', val: summary.total, icon: FiBook, bg: 'from-violet-400 to-violet-600' },
          { title: 'RUNNING', val: summary.running, icon: FiPlay, bg: 'from-emerald-400 to-emerald-600' },
          { title: 'UPCOMING', val: summary.upcoming, icon: FiClock, bg: 'from-blue-400 to-blue-600' },
          { title: 'COMPLETED', val: summary.completed, icon: FiCheckCircle, bg: 'from-slate-400 to-slate-500' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="bg-white rounded-xl border border-slate-200/60 p-5 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.bg} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0`}>
                  <Icon size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 outfit leading-none">
                    {loading ? <span className="inline-block w-8 h-6 bg-slate-100 animate-pulse rounded" /> : s.val}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400 tracking-wider mt-1">{s.title}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ═══ Filters Bar ═══ */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search - compact */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 w-44">
            <FiSearch size={12} className="text-slate-400 shrink-0" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="text-[11px] text-slate-600 outline-none bg-transparent w-full placeholder:text-slate-400" />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600"><FiX size={10} /></button>
            )}
          </div>

          <div className="w-px h-6 bg-slate-200 hidden sm:block" />

          {/* Course */}
          <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}
            className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-violet-300 transition max-w-[160px]">
            <option value="">All Courses</option>
            {courses.map(c => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>

          {/* Month */}
          <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
            className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-violet-300 transition">
            <option value="">All Months</option>
            {MONTHS.map((m, i) => (
              <option key={i} value={i}>{m}</option>
            ))}
          </select>

          {/* Capacity */}
          <select value={capacityFilter} onChange={e => setCapacityFilter(e.target.value)}
            className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-violet-300 transition">
            {CAPACITY_OPTIONS.map(o => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>

          {/* Clear */}
          {hasActiveFilter && (
            <button onClick={clearFilters}
              className="flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-red-500 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition">
              <FiX size={10} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* ═══ Tab Switcher + Batch List ═══ */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
        <div className="flex items-center justify-between px-4 pt-4 pb-0">
          <div className="flex items-center gap-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-xs font-medium transition-all border-b-2 ${isActive
                    ? `border-${tab.color}-500 text-${tab.color}-600 bg-${tab.color}-50/50`
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`}>
                  <Icon size={13} />
                  {tab.label}
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${isActive ? `bg-${tab.color}-100 text-${tab.color}-600` : 'bg-slate-100 text-slate-500'}`}>{tab.count}</span>
                </button>
              );
            })}
          </div>
          {hasActiveFilter && (
            <span className="text-[10px] text-slate-400 font-medium">
              Showing {currentBatches.length} of {rawBatches.length}
            </span>
          )}
        </div>

        <div className="border-t border-slate-100" />

        {/* ═══ Batch List ═══ */}
        <div className="p-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-[100px] bg-slate-50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : currentBatches.length === 0 ? (
            <div className="text-center py-12">
              <FiCalendar size={32} className="text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-400">
                {hasActiveFilter ? 'No batches match your filters' : `No ${activeTab} batches found`}
              </p>
              {hasActiveFilter && (
                <button onClick={clearFilters} className="mt-2 text-xs text-violet-600 hover:underline">Clear filters</button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {currentBatches.map((batch, idx) => {
                const course = batch.courseId || {};
                const statusKey = batch.status || activeTab;
                const style = STATUS_STYLES[statusKey] || STATUS_STYLES.upcoming;
                const days = daysUntil(batch.startDate);
                const seatPct = batch.seatsFilled || 0;

                return (
                  <div key={batch._id || idx}
                    className="bg-white border border-slate-200/60 rounded-xl p-4 hover:shadow-md transition-all group">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Course Image */}
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                        {course.image ? (
                          <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                            {(batch.courseName || course.title || 'B')?.charAt(0)}
                          </div>
                        )}
                      </div>

                      {/* Batch Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-semibold text-slate-800 truncate">
                            {batch.name || batch.id}
                          </h3>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${style.bg} ${style.text} border ${style.border}`}>
                            {style.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mb-2">
                          {batch.courseName || course.title || 'Course'}
                          {course.type && <span className="text-slate-300"> • {course.type}</span>}
                        </p>

                        {/* Date + Students Info */}
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <FiCalendar size={11} className="text-slate-300" />
                            {formatDate(batch.startDate)} — {formatDate(batch.endDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <FiUsers size={11} className="text-slate-300" />
                            <span className="font-semibold text-slate-600">{batch.enrolledStudents}</span>
                            /{batch.maxStudents || 50} students
                          </span>
                          {activeTab === 'upcoming' && days > 0 && (
                            <span className="flex items-center gap-1 text-blue-500 font-medium">
                              <FiClock size={11} />
                              Starts in {days} day{days > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Seats Progress */}
                      <div className="sm:w-[120px] shrink-0">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] text-slate-400 font-medium">Seats Filled</span>
                          <span className={`text-[11px] font-bold ${seatPct >= 80 ? 'text-emerald-600' : seatPct >= 50 ? 'text-amber-600' : 'text-slate-500'}`}>
                            {seatPct}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${seatPct >= 80 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' :
                              seatPct >= 50 ? 'bg-gradient-to-r from-amber-400 to-amber-500' :
                                'bg-gradient-to-r from-blue-400 to-blue-500'
                              }`}
                            style={{ width: `${Math.min(seatPct, 100)}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 text-center">
                          {batch.enrolledStudents}/{batch.maxStudents || 50}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ═══ Upcoming Timeline (if upcoming tab) ═══ */}
      {activeTab === 'upcoming' && !loading && data?.upcoming?.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white">
              <FiTarget size={14} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Upcoming Schedule</h2>
              <p className="text-[11px] text-slate-400">Next batch start dates</p>
            </div>
          </div>
          <div className="relative pl-6 border-l-2 border-blue-100 space-y-4">
            {data.upcoming.slice(0, 6).map((batch, idx) => {
              const days = daysUntil(batch.startDate);
              return (
                <div key={batch._id || idx} className="relative">
                  <div className="absolute -left-[29px] top-1 w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-sm" />
                  <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100/60">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{batch.name || batch.id}</p>
                        <p className="text-xs text-slate-500">{batch.courseName || batch.courseId?.title}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold text-blue-600">{formatDate(batch.startDate)}</p>
                        {days > 0 && <p className="text-[10px] text-slate-400">{days} days left</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-400">
                      <span><FiUsers size={10} className="inline mr-1" />{batch.enrolledStudents}/{batch.maxStudents || 50} enrolled</span>
                      <span>{batch.seatsFilled}% filled</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═══ Running Batches Summary (if running tab) ═══ */}
      {activeTab === 'running' && !loading && data?.running?.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white">
              <FiTrendingUp size={14} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Active Batch Performance</h2>
              <p className="text-[11px] text-slate-400">Enrollment vs capacity for running batches</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.running.map((batch, idx) => {
              const pct = batch.seatsFilled || 0;
              return (
                <div key={batch._id || idx} className="bg-emerald-50/50 border border-emerald-100/60 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-slate-700 truncate">{batch.name || batch.id}</h3>
                  <p className="text-[11px] text-slate-400 truncate mb-3">{batch.courseName || batch.courseId?.title}</p>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-slate-500">{batch.enrolledStudents}/{batch.maxStudents || 50}</span>
                    <span className={`text-xs font-bold ${pct >= 80 ? 'text-emerald-600' : 'text-amber-600'}`}>{pct}%</span>
                  </div>
                  <div className="w-full bg-emerald-100 rounded-full h-2.5">
                    <div className="h-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all"
                      style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
                    <span>Started: {formatDate(batch.startDate)}</span>
                    <span>Ends: {formatDate(batch.endDate)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
