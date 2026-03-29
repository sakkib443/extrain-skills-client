'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    FiBook, FiClock, FiPlay, FiSearch, FiGrid, FiList,
    FiLoader, FiArrowRight, FiCheckCircle, FiBarChart2,
    FiAward, FiFilter, FiAlertCircle,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function UserCoursesPage() {
    const [viewMode, setViewMode] = useState('grid');
    const [searchTerm, setSearchTerm] = useState('');
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [availableCourses, setAvailableCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [courseProgress, setCourseProgress] = useState({});
    const [filter, setFilter] = useState('all');
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) { }
        }
    }, []);

    // Fetch enrolled courses & all courses
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem('token') || '';

                // Fetch enrolled courses
                const enrollRes = await fetch(`${API}/enrollments/my-enrollments`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const enrollData = await enrollRes.json();
                const enrollments = enrollData.success ? (enrollData.data || []) : [];
                setEnrolledCourses(enrollments);

                // Fetch progress for each enrolled course
                const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
                if (storedUser._id && enrollments.length > 0) {
                    const progressPromises = enrollments.map(async (enrollment) => {
                        const courseId = enrollment.courseId?._id || enrollment.courseId;
                        try {
                            const progRes = await fetch(`${API}/lessons/progress/${courseId}/${storedUser._id}`, {
                                headers: { Authorization: `Bearer ${token}` },
                            });
                            const progData = await progRes.json();
                            return {
                                courseId,
                                progress: progData.success ? progData.data : null,
                            };
                        } catch {
                            return { courseId, progress: null };
                        }
                    });
                    const progressResults = await Promise.all(progressPromises);
                    const progMap = {};
                    progressResults.forEach(r => {
                        if (r.progress) progMap[r.courseId] = r.progress;
                    });
                    setCourseProgress(progMap);
                }

                // Fetch all available courses
                const coursesRes = await fetch(`${API}/courses`);
                const coursesData = await coursesRes.json();
                setAvailableCourses(
                    Array.isArray(coursesData) ? coursesData : coursesData.data || []
                );
            } catch (error) {
                console.error('Error fetching courses:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Filter enrolled course IDs to exclude from "available"
    const enrolledCourseIds = enrolledCourses.map(e => e.courseId?._id || e.courseId);

    const filteredEnrolled = enrolledCourses.filter(e => {
        const course = e.courseId || {};
        const matchesSearch = course.title?.toLowerCase().includes(searchTerm.toLowerCase());
        if (filter === 'active') return e.status === 'active' && matchesSearch;
        if (filter === 'pending') return e.status === 'pending' && matchesSearch;
        if (filter === 'completed') return (e.status === 'completed' || (courseProgress[course._id]?.overallPercent === 100)) && matchesSearch;
        return matchesSearch;
    });

    const filteredAvailable = availableCourses
        .filter(c => !enrolledCourseIds.includes(c._id))
        .filter(c => c.title?.toLowerCase().includes(searchTerm.toLowerCase()));

    if (loading) {
        return (
            <div className="p-6 lg:p-8 min-h-screen bg-slate-50 flex items-center justify-center">
                <FiLoader className="animate-spin text-[#41bfb8]" size={30} />
                <p className="ml-3 text-slate-500">Loading courses...</p>
            </div>
        );
    }

    return (
        <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 outfit">My Courses</h1>
                <p className="text-slate-500 mt-1">Manage and continue your learning journey</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-teal-50 flex items-center justify-center">
                            <FiBook className="text-[#41bfb8]" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Enrolled</p>
                            <p className="text-xl font-bold text-slate-900 outfit">{enrolledCourses.length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                            <FiPlay className="text-blue-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">In Progress</p>
                            <p className="text-xl font-bold text-slate-900 outfit">
                                {enrolledCourses.filter(e => e.status === 'active').length}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center">
                            <FiCheckCircle className="text-emerald-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Completed</p>
                            <p className="text-xl font-bold text-slate-900 outfit">
                                {Object.values(courseProgress).filter(p => p.overallPercent === 100).length}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center">
                            <FiAlertCircle className="text-orange-500" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Pending</p>
                            <p className="text-xl font-bold text-slate-900 outfit">
                                {enrolledCourses.filter(e => e.status === 'pending').length}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Enrolled Courses ────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <FiBook className="text-[#41bfb8]" />
                        Enrolled Courses
                    </h2>
                    <div className="flex items-center gap-3">
                        {/* Filter */}
                        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                            {[
                                { id: 'all', label: 'All' },
                                { id: 'active', label: 'Active' },
                                { id: 'pending', label: 'Pending' },
                                { id: 'completed', label: 'Done' },
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setFilter(tab.id)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${filter === tab.id
                                        ? 'bg-white text-[#41bfb8] shadow-sm'
                                        : 'text-slate-500 hover:text-slate-700'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                        <span className="text-sm text-slate-500">{filteredEnrolled.length} courses</span>
                    </div>
                </div>

                {filteredEnrolled.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FiBook className="text-3xl text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-700 mb-2">No Courses Found</h3>
                        <p className="text-slate-500 mb-6 max-w-md mx-auto">
                            {filter !== 'all'
                                ? 'No courses match the selected filter.'
                                : "You haven't enrolled in any courses yet. Browse our catalog and start your learning journey!"}
                        </p>
                        <Link
                            href="/courses"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white font-semibold rounded-xl hover:shadow-lg transition"
                        >
                            <FiSearch size={18} />
                            Browse Courses
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {filteredEnrolled.map((enrollment) => {
                            const course = enrollment.courseId || {};
                            const progress = courseProgress[course._id];
                            const percent = progress?.overallPercent || enrollment.completionPercent || 0;
                            const isComplete = percent === 100;

                            return (
                                <div key={enrollment._id} className="bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all group">
                                    {/* Thumbnail */}
                                    <div className="h-36 bg-gradient-to-br from-[#41bfb8] to-[#38a89d] relative overflow-hidden">
                                        {course.image && (
                                            <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        )}
                                        {/* Status Badge */}
                                        <div className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${isComplete
                                            ? 'bg-emerald-500 text-white'
                                            : enrollment.status === 'active'
                                                ? 'bg-blue-500 text-white'
                                                : enrollment.status === 'pending'
                                                    ? 'bg-orange-500 text-white'
                                                    : 'bg-amber-500 text-white'
                                            }`}>
                                            {isComplete ? '✓ Completed' : enrollment.status === 'active' ? '● Active' : enrollment.status === 'pending' ? '⏳ Pending' : enrollment.status}
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="p-4">
                                        <h3 className="font-bold text-slate-800 mb-1 line-clamp-2 text-sm">
                                            {course.title || 'Course'}
                                        </h3>

                                        <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                                            {course.durationMonth && (
                                                <span className="flex items-center gap-1"><FiClock size={12} /> {course.durationMonth} months</span>
                                            )}
                                            {progress && (
                                                <span className="flex items-center gap-1">
                                                    <FiCheckCircle size={12} /> {progress.completedLessons}/{progress.totalLessons} lessons
                                                </span>
                                            )}
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="mb-3">
                                            <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                                                <span>Progress</span>
                                                <span className={`font-bold ${isComplete ? 'text-emerald-500' : 'text-[#41bfb8]'}`}>{percent}%</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${isComplete
                                                        ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                                                        : 'bg-gradient-to-r from-[#41bfb8] to-[#38a89d]'
                                                        }`}
                                                    style={{ width: `${percent}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Continue / Pending Button */}
                                        {enrollment.status === 'pending' ? (
                                            <div className="w-full flex items-center justify-center gap-2 py-2.5 font-semibold text-sm rounded-xl bg-orange-100 text-orange-600 cursor-not-allowed">
                                                <FiAlertCircle size={14} />
                                                Awaiting Payment Approval
                                            </div>
                                        ) : (
                                            <Link
                                                href={`/dashboard/user/courses/${course._id}/learn`}
                                                className={`w-full flex items-center justify-center gap-2 py-2.5 font-semibold text-sm rounded-xl hover:shadow-lg transition ${isComplete
                                                    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                                                    : 'bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white group-hover:shadow-teal-200'
                                                    }`}
                                            >
                                                <FiPlay size={14} />
                                                {isComplete ? 'Review Course' : percent > 0 ? 'Continue Learning' : 'Start Course'}
                                                <FiArrowRight size={14} />
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── Browse Available Courses ────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Browse Available Courses</h2>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-2.5 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20 outline-none w-64"
                            />
                        </div>

                        <div className="flex border border-slate-200 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 ${viewMode === 'grid' ? 'bg-[#41bfb8] text-white' : 'bg-white text-slate-600'}`}
                            >
                                <FiGrid size={18} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 ${viewMode === 'list' ? 'bg-[#41bfb8] text-white' : 'bg-white text-slate-600'}`}
                            >
                                <FiList size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Courses Grid */}
                {filteredAvailable.length === 0 ? (
                    <div className="text-center py-12">
                        <FiSearch className="text-slate-300 mx-auto mb-3" size={40} />
                        <p className="text-slate-500">No courses found</p>
                    </div>
                ) : (
                    <div className={`grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                        {filteredAvailable.map((course) => (
                            <div
                                key={course._id}
                                className={`bg-slate-50 rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-[#41bfb8]/30 transition-all group ${viewMode === 'list' ? 'flex' : ''
                                    }`}
                            >
                                {/* Thumbnail */}
                                <div className={`relative ${viewMode === 'list' ? 'w-48 flex-shrink-0' : 'h-40'} bg-gradient-to-br from-[#41bfb8] to-[#38a89d]`}>
                                    {course.image && (
                                        <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                                    )}
                                    <div className="absolute top-3 left-3 px-2 py-1 bg-[#41bfb8] text-white text-[10px] font-bold uppercase rounded-md">
                                        {course.type}
                                    </div>
                                </div>

                                {/* Info */}
                                <div className="p-4 flex-1">
                                    <h3 className="font-bold text-slate-800 mb-2 group-hover:text-[#41bfb8] transition line-clamp-2">
                                        {course.title}
                                    </h3>
                                    <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                                        <span className="flex items-center gap-1"><FiClock size={14} />{course.durationMonth} months</span>
                                        <span className="flex items-center gap-1"><FiPlay size={14} />{course.lectures} lessons</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-lg font-bold text-[#41bfb8]">৳{course.fee}</span>
                                        <Link
                                            href={`/courses/${course._id || course.id}`}
                                            className="px-4 py-2 bg-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-[#41bfb8] hover:text-white transition"
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
