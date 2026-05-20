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
        <div className="space-y-6">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">My Courses</h1>
                <p className="text-slate-500 text-sm mt-1">Manage and continue your learning journey</p>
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
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {filteredEnrolled.map((enrollment) => {
                            const course = enrollment.courseId || {};
                            const progress = courseProgress[course._id];
                            const percent = progress?.overallPercent || enrollment.completionPercent || 0;
                            const isComplete = percent === 100;
                            const isPending = enrollment.status === 'pending';
                            const courseType = (course.type || '').toLowerCase();
                            const isRecorded = courseType === 'recorded';
                            const mentor = typeof course.mentor === 'object' ? course.mentor : null;

                            return (
                                <div key={enrollment._id} className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                                    {/* Thumbnail with overlay */}
                                    <div className="h-36 relative overflow-hidden">
                                        {course.image ? (
                                            <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-[#41bfb8] to-[#2d8a84]" />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                                        <div className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-bold backdrop-blur-sm ${isComplete
                                            ? 'bg-emerald-500/90 text-white'
                                            : isPending
                                                ? 'bg-orange-500/90 text-white'
                                                : 'bg-white/90 text-slate-700'
                                            }`}>
                                            {isComplete ? '✓ Completed' : isPending ? '⏳ Pending' : '● Active'}
                                        </div>

                                        {course.type && (
                                            <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-black/30 text-white/90 backdrop-blur-sm tracking-wider">
                                                {course.type}
                                            </div>
                                        )}

                                        <div className="absolute bottom-0 left-0 right-0 p-4">
                                            <h3 className="font-bold text-white text-sm leading-snug line-clamp-2 drop-shadow-md">
                                                {course.title || 'Course'}
                                            </h3>
                                        </div>
                                    </div>

                                    {/* Info Section */}
                                    <div className="p-4 flex-1 flex flex-col">
                                        {isRecorded ? (
                                            // ── RECORDED: progress + Start Course ──
                                            <>
                                                <div className="flex items-center gap-3 text-xs text-slate-400 mb-4">
                                                    {course.durationMonth && (
                                                        <span className="flex items-center gap-1">
                                                            <FiClock size={11} /> {course.durationMonth} mo
                                                        </span>
                                                    )}
                                                    {progress && (
                                                        <span className="flex items-center gap-1 text-teal-600">
                                                            <FiCheckCircle size={11} /> {progress.completedLessons}/{progress.totalLessons}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="mb-4">
                                                    <div className="flex justify-between text-[11px] mb-1.5">
                                                        <span className="text-slate-400 font-medium">Progress</span>
                                                        <span className={`font-bold ${isComplete ? 'text-emerald-500' : 'text-teal-600'}`}>{percent}%</span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full transition-all duration-700 ease-out ${isComplete
                                                                ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                                                                : 'bg-gradient-to-r from-teal-400 to-teal-500'
                                                                }`}
                                                            style={{ width: `${percent}%` }}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="mt-auto">
                                                    {isPending ? (
                                                        <div className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold rounded-xl bg-orange-50 text-orange-500 border border-orange-200/60">
                                                            <FiAlertCircle size={13} />
                                                            Awaiting Approval
                                                        </div>
                                                    ) : (
                                                        <Link
                                                            href={`/learn/${course._id}`}
                                                            className={`w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 ${isComplete
                                                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/60 hover:bg-emerald-500 hover:text-white hover:border-emerald-500'
                                                                : 'bg-teal-50 text-teal-600 border border-teal-200/60 hover:bg-gradient-to-r hover:from-teal-500 hover:to-teal-600 hover:text-white hover:border-teal-500'
                                                                }`}
                                                        >
                                                            <FiPlay size={12} />
                                                            {isComplete ? 'Review Course' : percent > 0 ? 'Continue Learning' : 'Start Course'}
                                                            <FiArrowRight size={12} />
                                                        </Link>
                                                    )}
                                                </div>
                                            </>
                                        ) : (
                                            // ── ONLINE / OFFLINE: organized details, no video button ──
                                            <>
                                                <div className="grid grid-cols-2 gap-2 mb-3">
                                                    {course.durationMonth ? (
                                                        <div className="rounded-lg bg-slate-50/70 border border-slate-100 p-2.5">
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Duration</p>
                                                            <p className="text-xs font-bold text-slate-700 mt-0.5 flex items-center gap-1">
                                                                <FiClock size={11} className="text-slate-400" />
                                                                {course.durationMonth} {course.durationMonth === 1 ? 'month' : 'months'}
                                                            </p>
                                                        </div>
                                                    ) : null}
                                                    {course.lectures ? (
                                                        <div className="rounded-lg bg-slate-50/70 border border-slate-100 p-2.5">
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Lectures</p>
                                                            <p className="text-xs font-bold text-slate-700 mt-0.5">{course.lectures}</p>
                                                        </div>
                                                    ) : null}
                                                    {course.totalProject ? (
                                                        <div className="rounded-lg bg-slate-50/70 border border-slate-100 p-2.5">
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Projects</p>
                                                            <p className="text-xs font-bold text-slate-700 mt-0.5">{course.totalProject}</p>
                                                        </div>
                                                    ) : null}
                                                    {course.totalExam ? (
                                                        <div className="rounded-lg bg-slate-50/70 border border-slate-100 p-2.5">
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Exams</p>
                                                            <p className="text-xs font-bold text-slate-700 mt-0.5">{course.totalExam}</p>
                                                        </div>
                                                    ) : null}
                                                </div>

                                                {mentor && (
                                                    <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-violet-50/40 border border-violet-100/60">
                                                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-violet-400 to-purple-500 flex-shrink-0">
                                                            {mentor.image ? (
                                                                <img src={mentor.image} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-white font-bold text-[10px]">
                                                                    {mentor.name?.charAt(0)}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Mentor</p>
                                                            <p className="text-[11px] font-bold text-slate-700 truncate">{mentor.name}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {course.technology && (
                                                    <div className="mb-3">
                                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Technology</p>
                                                        <p className="text-[11px] text-slate-600 line-clamp-1">{course.technology}</p>
                                                    </div>
                                                )}

                                                <div className="mt-auto">
                                                    {isPending ? (
                                                        <div className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold rounded-xl bg-orange-50 text-orange-500 border border-orange-200/60">
                                                            <FiAlertCircle size={13} />
                                                            Awaiting Approval
                                                        </div>
                                                    ) : (
                                                        <Link
                                                            href={`/dashboard/user/courses/${course._id}/details`}
                                                            className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 bg-teal-50 text-teal-600 border border-teal-200/60 hover:bg-gradient-to-r hover:from-teal-500 hover:to-teal-600 hover:text-white hover:border-teal-500"
                                                        >
                                                            <FiBook size={12} />
                                                            View Course Details
                                                            <FiArrowRight size={12} />
                                                        </Link>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>


        </div>
    );
}
