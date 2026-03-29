/* eslint-disable react/no-unescaped-entities */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FiUsers, FiBook, FiAward, FiGrid, FiTrendingUp, FiPlus,
  FiArrowRight, FiCalendar, FiActivity, FiShoppingCart,
  FiLoader, FiDollarSign, FiClock, FiCheckCircle,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ users: 0, courses: 0, mentors: 0, categories: 0, enrollments: 0, pendingOrders: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [recentCourses, setRecentCourses] = useState([]);
  const [recentMentors, setRecentMentors] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) try { setUser(JSON.parse(storedUser)); } catch(e) {}
    
    let mounted = true;
    async function fetchData() {
      try {
        const [coursesRes, mentorsRes, categoriesRes, enrollRes] = await Promise.all([
          fetch(`${API}/courses`),
          fetch(`${API}/mentors`),
          fetch(`${API}/categories`),
          fetch(`${API}/enrollments/all`, { headers: { Authorization: `Bearer ${getToken()}` } }),
        ]);

        const coursesData = await coursesRes.json();
        const mentorsData = await mentorsRes.json();
        const categoriesData = await categoriesRes.json();
        const enrollData = await enrollRes.json();

        const courses = Array.isArray(coursesData) ? coursesData : (coursesData.data || []);
        const mentors = Array.isArray(mentorsData) ? mentorsData : (mentorsData.data || []);
        const categories = Array.isArray(categoriesData) ? categoriesData : (categoriesData.data || []);
        const enrollments = enrollData.data || [];

        const activeEnroll = enrollments.filter(e => e.status === 'active');
        const pending = enrollments.filter(e => e.status === 'pending');
        const revenue = enrollments.filter(e => e.payment?.status === 'paid').reduce((s, e) => s + (e.payment?.amount || 0), 0);

        if (mounted) {
          setCounts({
            users: enrollments.length,
            courses: courses.length,
            mentors: mentors.length,
            categories: categories.length,
            enrollments: activeEnroll.length,
            pendingOrders: pending.length,
            revenue,
          });
          setRecentCourses(courses.slice(0, 5));
          setRecentMentors(mentors.slice(0, 4));
          setRecentOrders(pending.slice(0, 5));
          setLoading(false);
        }
      } catch (err) {
        console.error('Fetch error:', err);
        if (mounted) setLoading(false);
      }
    }

    fetchData();
    return () => { mounted = false; };
  }, []);

  const userName = user?.firstName ? `${user.firstName}` : user?.name?.split(' ')[0] || 'Admin';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const stats = [
    { title: 'Total Students', count: counts.users, icon: FiUsers, color: '#3B82F6', bg: 'bg-blue-50', border: 'border-blue-100', change: '+12%' },
    { title: 'Active Courses', count: counts.courses, icon: FiBook, color: '#F79952', bg: 'bg-orange-50', border: 'border-orange-100', change: `${counts.courses}` },
    { title: 'Enrollments', count: counts.enrollments, icon: FiCheckCircle, color: '#10b981', bg: 'bg-emerald-50', border: 'border-emerald-100', change: 'Active' },
    { title: 'Revenue', count: `৳${counts.revenue.toLocaleString()}`, icon: FiDollarSign, color: '#8B5CF6', bg: 'bg-purple-50', border: 'border-purple-100', change: 'Total' },
  ];

  // Simple chart data
  const chartData = [
    { month: 'Jan', value: 65 }, { month: 'Feb', value: 78 },
    { month: 'Mar', value: 90 }, { month: 'Apr', value: 81 },
    { month: 'May', value: 95 }, { month: 'Jun', value: 110 },
  ];
  const maxValue = Math.max(...chartData.map(d => d.value));

  const quickActions = [
    { title: 'Create Course', desc: 'Add new course', href: '/dashboard/admin/course/create', icon: FiBook, color: '#F79952' },
    { title: 'Add Mentor', desc: 'Invite mentor', href: '/dashboard/admin/mentor/create', icon: FiUsers, color: '#41bfb8' },
    { title: 'New Category', desc: 'Add category', href: '/dashboard/admin/category/create', icon: FiGrid, color: '#8B5CF6' },
    { title: 'Create Batch', desc: 'New student batch', href: '/dashboard/admin/batch/create', icon: FiCalendar, color: '#3B82F6' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <FiLoader className="animate-spin text-teal-500" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative">
          <p className="text-teal-100 text-sm">{greeting} 👋</p>
          <h1 className="text-2xl lg:text-3xl font-bold mt-1 outfit">{userName}, Welcome Back!</h1>
          <p className="text-teal-100 text-sm mt-2 max-w-lg">
            Here's what's happening with your academy today. You have <strong className="text-white">{counts.pendingOrders} pending orders</strong> to review.
          </p>
          <div className="flex items-center gap-3 mt-5">
            <Link href="/dashboard/admin/orders" className="px-5 py-2.5 bg-white text-teal-600 rounded-xl text-sm font-medium hover:bg-teal-50 transition">
              View Orders
            </Link>
            <Link href="/dashboard/admin/reports" className="px-5 py-2.5 bg-white/15 text-white rounded-xl text-sm font-medium hover:bg-white/25 transition backdrop-blur-sm border border-white/20">
              Reports
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className={`bg-white rounded-xl border ${stat.border} p-5 hover:shadow-md transition-all`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.title}</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1 outfit">
                    {typeof stat.count === 'number' && loading ? (
                      <span className="inline-block w-12 h-7 bg-slate-200 animate-pulse rounded" />
                    ) : stat.count}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.bg} p-3 rounded-xl`}>
                  <Icon size={20} style={{ color: stat.color }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/60 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-800 outfit-semibold">Enrollment Trends</h2>
              <p className="text-xs text-slate-400 mt-0.5">Monthly student enrollments</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium">
              <FiTrendingUp /> +24%
            </div>
          </div>
          <div className="p-5">
            <div className="flex items-end justify-between gap-4 h-48">
              {chartData.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">{item.value}</span>
                  <div
                    className="w-full bg-gradient-to-t from-teal-500 to-emerald-400 rounded-lg hover:from-teal-600 hover:to-emerald-500 transition-all cursor-default"
                    style={{ height: `${(item.value / maxValue) * 100}%` }}
                  />
                  <span className="text-xs text-slate-400">{item.month}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-800 outfit-semibold">Quick Actions</h2>
          </div>
          <div className="p-4 space-y-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.title} href={action.href}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition group">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${action.color}12` }}>
                    <Icon size={18} style={{ color: action.color }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700">{action.title}</p>
                    <p className="text-xs text-slate-400">{action.desc}</p>
                  </div>
                  <FiPlus className="text-slate-300 group-hover:text-slate-500 transition" size={16} />
                </Link>
              );
            })}
          </div>

          {/* Stats Card */}
          <div className="p-4 pt-0">
            <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl p-5 text-white">
              <div className="flex items-center gap-2 mb-2">
                <FiActivity size={16} />
                <span className="text-sm font-medium text-teal-100">Pending</span>
              </div>
              <p className="text-3xl font-bold outfit">{counts.pendingOrders}</p>
              <p className="text-sm text-teal-100 mt-1">orders awaiting review</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Courses */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-800 outfit-semibold">Recent Courses</h2>
            <Link href="/dashboard/admin/course" className="flex items-center gap-1 text-sm text-teal-600 hover:text-teal-700 font-medium transition">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentCourses.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">No courses found</div>
            ) : (
              recentCourses.map((course, idx) => (
                <div key={course._id || idx} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/50 transition">
                  <div className="w-11 h-11 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                    {course.image ? (
                      <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-teal-400 to-orange-400 flex items-center justify-center text-white font-bold text-sm">
                        {course.title?.charAt(0) || 'C'}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm text-slate-700 truncate">{course.title}</h3>
                    <p className="text-xs text-slate-400">{course.type || 'Online'} • {course.durationMonth || '3'} months</p>
                  </div>
                  <p className="text-sm font-medium text-slate-700">৳{course.fee || '0'}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Mentors */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-800 outfit-semibold">Our Mentors</h2>
            <Link href="/dashboard/admin/mentor" className="flex items-center gap-1 text-sm text-teal-600 hover:text-teal-700 font-medium transition">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="p-4 grid grid-cols-2 gap-3">
            {recentMentors.length === 0 ? (
              <div className="col-span-2 p-8 text-center text-slate-400 text-sm">No mentors found</div>
            ) : (
              recentMentors.map((mentor, idx) => (
                <div key={mentor._id || idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 hover:bg-slate-100 transition">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 shrink-0">
                    {mentor.image ? (
                      <img src={mentor.image} alt={mentor.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-teal-400 to-orange-400 flex items-center justify-center text-white font-bold text-sm">
                        {mentor.name?.charAt(0) || 'M'}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm text-slate-700 truncate">{mentor.name}</h3>
                    <p className="text-xs text-slate-400 truncate">{mentor.designation}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
