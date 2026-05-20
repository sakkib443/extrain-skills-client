'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    FiBook, FiAward, FiClock, FiTrendingUp, FiArrowRight, FiArrowUpRight,
    FiUser, FiMail, FiPhone, FiCalendar, FiLoader,
    FiPlay, FiCheckCircle, FiCreditCard, FiActivity,
    FiTarget, FiBarChart2, FiAlertCircle, FiZap,
    FiGrid, FiFileText, FiChevronRight,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function UserDashboard() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        enrolled: 0, active: 0, pending: 0, completed: 0,
    });
    const [recentCourses, setRecentCourses] = useState([]);
    const [totalPaid, setTotalPaid] = useState(0);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try { setUser(JSON.parse(storedUser)); } catch (e) { }
        }

        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token') || '';
                const res = await fetch(`${API}/enrollments/my-enrollments`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (data.success && data.data) {
                    const enrollments = data.data;
                    setStats({
                        enrolled: enrollments.length,
                        active: enrollments.filter(e => e.status === 'active').length,
                        pending: enrollments.filter(e => e.status === 'pending').length,
                        completed: enrollments.filter(e => e.status === 'completed').length,
                    });
                    setRecentCourses(enrollments.slice(0, 4));
                    setTotalPaid(
                        enrollments
                            .filter(e => e.payment?.status === 'paid')
                            .reduce((s, e) => s + (e.payment?.amount || 0), 0)
                    );
                }
            } catch (e) { console.error(e); }
            setLoading(false);
        };
        fetchData();
    }, []);

    const greeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good Morning';
        if (h < 17) return 'Good Afternoon';
        if (h < 20) return 'Good Evening';
        return 'Good Night';
    };

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    });

    if (loading) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative w-12 h-12">
                        <div className="absolute inset-0 border-[3px] border-slate-100 rounded-full" />
                        <div className="absolute inset-0 border-[3px] border-transparent border-t-teal-500 rounded-full animate-spin" />
                    </div>
                    <p className="text-sm text-slate-400 font-medium">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5 max-w-[1400px]">
            {/* ═══════ Welcome Section ═══════ */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                <div>
                    <p className="text-slate-400 text-sm font-medium">{today}</p>
                    <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-1">
                        {greeting()}, <span className="text-teal-600">{user?.firstName || 'Student'}</span> 👋
                    </h1>
                    <p className="text-slate-500 text-base mt-1">Here's what's happening with your learning journey.</p>
                </div>
                <Link
                    href="/courses"
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 shadow-sm hover:shadow-md hover:shadow-teal-600/20 transition-all active:scale-[0.98]"
                >
                    <FiBook size={15} />
                    Explore Courses
                    <FiArrowUpRight size={14} />
                </Link>
            </div>

            {/* ═══════ Stats Bento Grid ═══════ */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                    {
                        label: 'Total Enrolled',
                        value: stats.enrolled,
                        icon: FiBook,
                        iconBg: 'bg-blue-100',
                        iconColor: 'text-blue-600',
                        trend: stats.active > 0 ? `${stats.active} active` : null,
                        trendColor: 'text-emerald-600',
                    },
                    {
                        label: 'Active Courses',
                        value: stats.active,
                        icon: FiActivity,
                        iconBg: 'bg-emerald-100',
                        iconColor: 'text-emerald-600',
                        trend: null,
                    },
                    {
                        label: 'Pending',
                        value: stats.pending,
                        icon: FiClock,
                        iconBg: 'bg-amber-100',
                        iconColor: 'text-amber-600',
                        trend: stats.pending > 0 ? 'Awaiting approval' : null,
                        trendColor: 'text-amber-600',
                    },
                    {
                        label: 'Completed',
                        value: stats.completed,
                        icon: FiCheckCircle,
                        iconBg: 'bg-violet-100',
                        iconColor: 'text-violet-600',
                        trend: null,
                    },
                ].map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="bg-white rounded-xl border border-slate-200/60 p-4 hover:border-slate-300 hover:shadow-sm transition-all"
                        >
                            <div className="flex items-center justify-between">
                                <div className={`w-9 h-9 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                                    <Icon size={16} className={card.iconColor} />
                                </div>
                            </div>
                            <div className="mt-3">
                                <p className="text-3xl font-bold text-slate-900 tabular-nums">{card.value}</p>
                                <p className="text-sm text-slate-400 font-medium mt-0.5">{card.label}</p>
                            </div>
                            {card.trend && (
                                <p className={`text-[11px] font-medium mt-2 ${card.trendColor || 'text-slate-400'}`}>
                                    {card.trend}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* ═══════ Main Content Grid ═══════ */}
            <div className="grid lg:grid-cols-12 gap-5">
                {/* ─── Recent Courses ─── */}
                <div className="lg:col-span-8">
                    <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <div className="w-1 h-4 bg-teal-500 rounded-full" />
                                <h2 className="font-bold text-slate-800 text-base">Recent Courses</h2>
                            </div>
                            <Link
                                href="/dashboard/user/courses"
                                className="text-sm font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1 transition"
                            >
                                View all <FiChevronRight size={12} />
                            </Link>
                        </div>

                        {recentCourses.length === 0 ? (
                            <div className="py-16 px-6 text-center">
                                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <FiBook size={22} className="text-slate-300" />
                                </div>
                                <h3 className="font-semibold text-slate-700 text-base mb-1">No courses enrolled</h3>
                                <p className="text-sm text-slate-400 mb-5">Start your learning journey by enrolling in a course.</p>
                                <Link
                                    href="/courses"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-700 text-sm font-medium rounded-lg hover:bg-teal-100 transition"
                                >
                                    <FiBook size={14} /> Browse Courses
                                </Link>
                            </div>
                        ) : (
                            <div>
                                {recentCourses.map((enrollment, idx) => {
                                    const course = enrollment.courseId || {};
                                    const percent = enrollment.completionPercent || 0;
                                    const isPending = enrollment.status === 'pending';
                                    const isCompleted = enrollment.status === 'completed' || percent >= 100;
                                    const isRecorded = (course.type || '').toLowerCase() === 'recorded';

                                    return (
                                        <div
                                            key={enrollment._id}
                                            className={`flex items-center gap-4 p-4 hover:bg-slate-50/70 transition group ${idx < recentCourses.length - 1 ? 'border-b border-slate-50' : ''}`}
                                        >
                                            {/* Thumbnail */}
                                            <div className="w-[72px] h-[50px] rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200/60">
                                                {course.image ? (
                                                    <img src={course.image} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
                                                        <FiBook className="text-white" size={16} />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-[15px] font-semibold text-slate-800 truncate">{course.title || 'Course'}</h4>
                                                <div className="flex items-center gap-2 mt-1.5">
                                                    {isPending ? (
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                                                            <FiClock size={10} /> Pending
                                                        </span>
                                                    ) : isCompleted ? (
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                                                            <FiCheckCircle size={10} /> Completed
                                                        </span>
                                                    ) : (
                                                        <div className="flex items-center gap-2 flex-1 max-w-[200px]">
                                                            <div className="flex-1 h-[5px] bg-slate-100 rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full bg-teal-500 rounded-full transition-all duration-500"
                                                                    style={{ width: `${Math.max(percent, 2)}%` }}
                                                                />
                                                            </div>
                                                            <span className="text-[11px] font-semibold text-slate-400 tabular-nums w-8">{percent}%</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action */}
                                            {!isPending && (
                                                isRecorded ? (
                                                    <Link
                                                        href={`/learn/${course._id}`}
                                                        className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-lg hover:bg-teal-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                                                    >
                                                        <FiPlay size={11} />
                                                        {isCompleted ? 'Review' : 'Continue'}
                                                    </Link>
                                                ) : (
                                                    <Link
                                                        href={`/dashboard/user/courses/${course._id}/details`}
                                                        className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-lg hover:bg-teal-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                                                    >
                                                        <FiBook size={11} />
                                                        Details
                                                    </Link>
                                                )
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* ─── Right Column ─── */}
                <div className="lg:col-span-4 space-y-4">
                    {/* Profile Summary Card */}
                    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white text-lg font-bold shadow-sm">
                                {user?.firstName?.charAt(0) || 'S'}
                            </div>
                            <div className="min-w-0">
                                <p className="text-[15px] font-semibold text-slate-800 truncate">
                                    {user?.firstName} {user?.lastName}
                                </p>
                                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            {[
                                { icon: FiMail, value: user?.email || '—' },
                                { icon: FiPhone, value: user?.phoneNumber || 'Not added' },
                            ].map((item, i) => {
                                const Icon = item.icon;
                                return (
                                    <div key={i} className="flex items-center gap-3 text-sm">
                                        <Icon size={13} className="text-slate-300 flex-shrink-0" />
                                        <span className="text-slate-500 truncate text-xs">{item.value}</span>
                                    </div>
                                );
                            })}
                        </div>

                        <Link
                            href="/dashboard/user/profile"
                            className="flex items-center justify-center gap-2 mt-4 w-full py-2 text-xs font-semibold text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100 transition"
                        >
                            <FiUser size={12} /> Edit Profile
                        </Link>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-xl border border-slate-200/60 p-4">
                        <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 px-1">Quick Actions</p>
                        <div className="space-y-1">
                            {[
                                { title: 'My Courses', href: '/dashboard/user/courses', icon: FiBook, color: 'text-blue-600 bg-blue-50' },
                                { title: 'Payments', href: '/dashboard/user/payments', icon: FiCreditCard, color: 'text-emerald-600 bg-emerald-50' },
                                { title: 'Schedule', href: '/dashboard/user/schedule', icon: FiCalendar, color: 'text-violet-600 bg-violet-50' },
                                { title: 'Certificates', href: '/dashboard/user/certificates', icon: FiAward, color: 'text-amber-600 bg-amber-50' },
                                { title: 'Exams', href: '/dashboard/user/exams', icon: FiFileText, color: 'text-rose-600 bg-rose-50' },
                            ].map((link) => {
                                const Icon = link.icon;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition group"
                                    >
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${link.color} flex-shrink-0`}>
                                            <Icon size={14} />
                                        </div>
                                        <span className="text-[15px] font-medium text-slate-600 flex-1">{link.title}</span>
                                        <FiChevronRight size={14} className="text-slate-300 group-hover:text-slate-400 transition" />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Payment Summary */}
                    {totalPaid > 0 && (
                        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-5 text-white">
                            <div className="flex items-center gap-2 mb-3">
                                <FiCreditCard size={14} className="text-emerald-400" />
                                <span className="text-xs font-medium text-slate-300">Total Invested</span>
                            </div>
                            <p className="text-2xl font-bold tabular-nums">
                                ৳{totalPaid.toLocaleString()}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1">
                                Across {stats.enrolled} course{stats.enrolled > 1 ? 's' : ''}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
