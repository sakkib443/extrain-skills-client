'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FiBook, FiUsers, FiCalendar, FiArrowRight, FiClock,
  FiActivity, FiLoader, FiCheckCircle,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function MentorDashboard() {
  const [mentorName, setMentorName] = useState('Mentor');
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const u = JSON.parse(user);
        setMentorName(u.firstName || u.name || 'Mentor');
      } catch (e) {}
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [batchRes, enrollRes] = await Promise.all([
        fetch(`${API}/batches/my-batches`, { headers }).then(r => r.json()),
        fetch(`${API}/enrollments/all`, { headers }).then(r => r.json()),
      ]);
      setBatches(batchRes.data || []);
      setEnrollments(enrollRes.data || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate real stats
  const activeBatches = batches.filter(b => b.status === 'active');
  const upcomingBatches = batches.filter(b => b.status === 'upcoming');
  const batchIds = batches.map(b => b._id);

  // Real student count per batch
  const getStudentCount = (batchId) => {
    return enrollments.filter(e => {
      const eBatch = typeof e.batchId === 'object' ? e.batchId?._id : e.batchId;
      return eBatch === batchId;
    }).length;
  };

  const totalStudents = batchIds.reduce((sum, id) => sum + getStudentCount(id), 0);

  // Today's classes
  const todayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date().getDay()];
  const todaysClasses = activeBatches.filter(b => b.classDays?.includes(todayName));

  const stats = [
    { title: 'My Batches', value: batches.length, icon: FiBook, color: '#F79952', bg: 'bg-orange-50', border: 'border-orange-200' },
    { title: 'Total Students', value: totalStudents, icon: FiUsers, color: '#41bfb8', bg: 'bg-teal-50', border: 'border-teal-200' },
    { title: 'Active Batches', value: activeBatches.length, icon: FiCheckCircle, color: '#10B981', bg: 'bg-emerald-50', border: 'border-emerald-200' },
    { title: "Today's Classes", value: todaysClasses.length, icon: FiCalendar, color: '#8B5CF6', bg: 'bg-purple-50', border: 'border-purple-200' },
  ];

  const quickActions = [
    { title: 'My Batches', href: '/dashboard/mentor/my-batches', icon: FiBook, color: '#F79952' },
    { title: 'My Students', href: '/dashboard/mentor/students', icon: FiUsers, color: '#41bfb8' },
    { title: 'My Courses', href: '/dashboard/mentor/courses', icon: FiBook, color: '#8B5CF6' },
    { title: 'Profile', href: '/dashboard/mentor/profile', icon: FiUsers, color: '#EF4444' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 outfit">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm">Welcome back, {mentorName}! Here's your teaching summary.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 shadow-sm">
          <FiClock className="text-[#41bfb8]" />
          <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className={`bg-white rounded-xl border ${stat.border} p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">{stat.title}</p>
                  <p className="text-3xl font-bold text-slate-800 mt-2 outfit">
                    {loading ? <span className="inline-block w-12 h-8 bg-slate-200 animate-pulse rounded" /> : stat.value}
                  </p>
                </div>
                <div className={`${stat.bg} p-3 rounded-xl`}>
                  <Icon className="text-xl" style={{ color: stat.color }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Classes */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-800 outfit">Today's Classes ({todayName})</h2>
              <p className="text-xs text-slate-500">{todaysClasses.length} class{todaysClasses.length !== 1 ? 'es' : ''} scheduled</p>
            </div>
            <Link href="/dashboard/mentor/my-batches" className="flex items-center gap-1 text-sm text-[#41bfb8] hover:text-[#38a89d] font-medium transition-colors">
              View All <FiArrowRight />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center"><FiLoader className="mx-auto animate-spin text-teal-500" size={24} /></div>
            ) : todaysClasses.length === 0 ? (
              <div className="p-8 text-center">
                <FiCalendar className="mx-auto text-slate-300 mb-3" size={32} />
                <p className="text-sm text-slate-500">No classes scheduled for today</p>
              </div>
            ) : (
              todaysClasses.map(cls => (
                <div key={cls._id} className="flex items-center justify-between p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#41bfb8] to-[#38a89d] flex items-center justify-center text-white">
                      <FiBook size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">{cls.name || cls.courseName}</h3>
                      <p className="text-xs text-slate-500">{cls.courseId?.title || cls.courseName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-amber-600">{cls.classTime || '—'}</p>
                    <p className="text-xs text-slate-400">
                      <FiUsers className="inline mr-1" size={11} />
                      {getStudentCount(cls._id)} students
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 outfit">Quick Actions</h2>
          </div>
          <div className="p-4 space-y-3">
            {quickActions.map(action => {
              const Icon = action.icon;
              return (
                <Link key={action.title} href={action.href}
                  className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 hover:shadow-md hover:border-slate-300 transition-all group">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${action.color}15` }}>
                    <Icon className="text-lg" style={{ color: action.color }} />
                  </div>
                  <div className="flex-1"><p className="text-sm font-semibold text-slate-800">{action.title}</p></div>
                  <FiArrowRight className="text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" />
                </Link>
              );
            })}
          </div>
          <div className="p-4">
            <div className="bg-gradient-to-br from-[#41bfb8] to-[#38a89d] rounded-xl p-5 text-white">
              <div className="flex items-center gap-2 mb-2">
                <FiActivity />
                <span className="text-sm font-medium opacity-90">Upcoming</span>
              </div>
              <p className="text-3xl font-bold">{loading ? '...' : upcomingBatches.length}</p>
              <p className="text-sm opacity-80 mt-1">batches starting soon</p>
            </div>
          </div>
        </div>
      </div>

      {/* All Batches Table with Real Data */}
      {!loading && batches.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 outfit">All My Batches</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-[11px] font-bold text-slate-400 uppercase">Batch</th>
                  <th className="text-left px-5 py-3 text-[11px] font-bold text-slate-400 uppercase">Course</th>
                  <th className="text-center px-5 py-3 text-[11px] font-bold text-slate-400 uppercase">Students</th>
                  <th className="text-center px-5 py-3 text-[11px] font-bold text-slate-400 uppercase">Schedule</th>
                  <th className="text-center px-5 py-3 text-[11px] font-bold text-slate-400 uppercase">Time</th>
                  <th className="text-center px-5 py-3 text-[11px] font-bold text-slate-400 uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {batches.map(b => {
                  const sc = getStudentCount(b._id);
                  return (
                    <tr key={b._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-800">{b.id}</p>
                        <p className="text-[11px] text-slate-400">{b.name}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{b.courseId?.title || b.courseName}</td>
                      <td className="px-5 py-3 text-center">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          <FiUsers size={12} className="text-teal-500" /> {sc}/{b.maxStudents || 50}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <div className="flex flex-wrap justify-center gap-1">
                          {(b.classDays || []).map(d => (
                            <span key={d} className="text-[9px] font-bold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded">{d.slice(0,3)}</span>
                          ))}
                          {(!b.classDays || b.classDays.length === 0) && <span className="text-slate-400 text-xs">—</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center text-xs font-medium text-amber-600">{b.classTime || '—'}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                          b.status === 'active' ? 'bg-emerald-50 text-emerald-700' :
                          b.status === 'upcoming' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'
                        }`}>{b.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
