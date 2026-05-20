'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    FiBook, FiClock, FiPlay, FiSearch, FiGrid, FiList,
    FiLoader, FiArrowRight, FiCheckCircle, FiBarChart2,
    FiAward, FiFilter, FiAlertCircle, FiX, FiUser,
    FiBriefcase, FiTrendingUp, FiBookOpen, FiTarget, FiCpu,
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
    const [detailsCourse, setDetailsCourse] = useState(null); // inline details modal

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
                                                        <button
                                                            type="button"
                                                            onClick={() => setDetailsCourse(course)}
                                                            className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 bg-teal-50 text-teal-600 border border-teal-200/60 hover:bg-gradient-to-r hover:from-teal-500 hover:to-teal-600 hover:text-white hover:border-teal-500"
                                                        >
                                                            <FiBook size={12} />
                                                            View Course Details
                                                            <FiArrowRight size={12} />
                                                        </button>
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

            {/* ═══════ INLINE COURSE DETAILS MODAL ═══════ */}
            {detailsCourse && (() => {
                const c = detailsCourse;
                const m = typeof c.mentor === 'object' ? c.mentor : null;
                const curriculum = Array.isArray(c.curriculum) ? c.curriculum : [];
                const software = Array.isArray(c.softwareYoullLearn) ? c.softwareYoullLearn : [];
                const jobs = Array.isArray(c.jobPositions) ? c.jobPositions : [];
                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
                        onClick={(e) => { if (e.target === e.currentTarget) setDetailsCourse(null); }}>
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col">
                            {/* Header */}
                            <div className="relative h-40 flex-shrink-0 overflow-hidden">
                                {c.image ? (
                                    <img src={c.image} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-[#41bfb8] to-[#2d8a84]" />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                                <button onClick={() => setDetailsCourse(null)}
                                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white flex items-center justify-center text-slate-600 transition shadow-sm">
                                    <FiX size={16} />
                                </button>
                                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                                    {c.type && (
                                        <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/20 backdrop-blur-sm mb-2 tracking-wider">
                                            {c.type}
                                        </span>
                                    )}
                                    <h2 className="text-xl sm:text-2xl font-bold drop-shadow-md">{c.title}</h2>
                                </div>
                            </div>

                            {/* Body — two columns */}
                            <div className="grid md:grid-cols-[2fr_1fr] gap-0 overflow-hidden flex-1">
                                {/* LEFT — Course Details */}
                                <div className="overflow-y-auto p-6 space-y-5 custom-scroll">
                                    {/* Quick stats */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                        {c.durationMonth ? (
                                            <div className="rounded-xl bg-slate-50/70 border border-slate-100 p-3 text-center">
                                                <FiClock className="mx-auto text-blue-500 mb-1" size={14} />
                                                <p className="text-sm font-bold text-slate-800">{c.durationMonth} mo</p>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Duration</p>
                                            </div>
                                        ) : null}
                                        {c.lectures ? (
                                            <div className="rounded-xl bg-slate-50/70 border border-slate-100 p-3 text-center">
                                                <FiBookOpen className="mx-auto text-emerald-500 mb-1" size={14} />
                                                <p className="text-sm font-bold text-slate-800">{c.lectures}</p>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Lectures</p>
                                            </div>
                                        ) : null}
                                        {c.totalProject ? (
                                            <div className="rounded-xl bg-slate-50/70 border border-slate-100 p-3 text-center">
                                                <FiTarget className="mx-auto text-amber-500 mb-1" size={14} />
                                                <p className="text-sm font-bold text-slate-800">{c.totalProject}</p>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Projects</p>
                                            </div>
                                        ) : null}
                                        {c.totalExam ? (
                                            <div className="rounded-xl bg-slate-50/70 border border-slate-100 p-3 text-center">
                                                <FiAward className="mx-auto text-rose-500 mb-1" size={14} />
                                                <p className="text-sm font-bold text-slate-800">{c.totalExam}</p>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Exams</p>
                                            </div>
                                        ) : null}
                                    </div>

                                    {/* Overview */}
                                    {c.courseOverview && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Course Overview</h3>
                                            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{c.courseOverview}</p>
                                        </div>
                                    )}

                                    {/* Details */}
                                    {c.details && c.details !== c.courseOverview && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Details</h3>
                                            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{c.details}</p>
                                        </div>
                                    )}

                                    {/* Technology */}
                                    {c.technology && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                <FiCpu size={11} /> Technology
                                            </h3>
                                            <p className="text-sm text-slate-700">{c.technology}</p>
                                        </div>
                                    )}

                                    {/* Curriculum */}
                                    {curriculum.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Curriculum ({curriculum.length} modules)</h3>
                                            <ul className="space-y-1.5">
                                                {curriculum.map((item, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                                        <span className="w-5 h-5 rounded-md bg-teal-50 text-teal-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Software / Tools */}
                                    {software.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">You&apos;ll Learn</h3>
                                            <div className="flex flex-wrap gap-1.5">
                                                {software.map((s, i) => (
                                                    <span key={i} className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-[11px] font-semibold border border-blue-100">
                                                        {s}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Career */}
                                    {jobs.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                <FiBriefcase size={11} /> Career Opportunities
                                            </h3>
                                            <div className="flex flex-wrap gap-1.5">
                                                {jobs.map((j, i) => (
                                                    <span key={i} className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-100">
                                                        {j}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Course start */}
                                    {c.courseStart && (
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Course Starts</h3>
                                            <p className="text-sm text-slate-700">{c.courseStart}</p>
                                        </div>
                                    )}
                                </div>

                                {/* RIGHT — Mentor */}
                                <div className="overflow-y-auto bg-gradient-to-b from-violet-50/50 to-white border-l border-slate-100 custom-scroll">
                                    {m ? (
                                        <div className="p-6 space-y-4">
                                            <div className="text-center">
                                                <div className="w-24 h-24 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-violet-400 to-purple-500 ring-4 ring-white shadow-lg mb-3">
                                                    {m.image ? (
                                                        <img src={m.image} alt={m.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">
                                                            {m.name?.charAt(0) || 'M'}
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-[10px] font-bold text-violet-500 uppercase tracking-widest mb-1">Your Mentor</p>
                                                <h3 className="text-base font-bold text-slate-800">{m.name}</h3>
                                                {m.designation && (
                                                    <p className="text-xs text-slate-500 mt-0.5">{m.designation}</p>
                                                )}
                                                {m.subject && (
                                                    <span className="inline-block mt-2 px-2.5 py-1 rounded-md bg-violet-100 text-violet-700 text-[10px] font-bold uppercase tracking-wider">
                                                        {m.subject}
                                                    </span>
                                                )}
                                            </div>

                                            {m.training_experience && (
                                                <div className="grid grid-cols-2 gap-2">
                                                    {m.training_experience.years && (
                                                        <div className="rounded-lg bg-white border border-violet-100 p-2.5 text-center">
                                                            <p className="text-base font-bold text-violet-600">{m.training_experience.years}</p>
                                                            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Years Exp.</p>
                                                        </div>
                                                    )}
                                                    {m.training_experience.students && (
                                                        <div className="rounded-lg bg-white border border-violet-100 p-2.5 text-center">
                                                            <p className="text-base font-bold text-violet-600">{m.training_experience.students}</p>
                                                            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Students</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {Array.isArray(m.specialized_area) && m.specialized_area.length > 0 && (
                                                <div>
                                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Specialized Areas</h4>
                                                    <div className="flex flex-wrap gap-1">
                                                        {m.specialized_area.map((s, i) => (
                                                            <span key={i} className="px-2 py-0.5 rounded bg-violet-50 text-violet-600 text-[10px] font-semibold border border-violet-100">
                                                                {s}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {Array.isArray(m.education_qualification) && m.education_qualification.length > 0 && (
                                                <div>
                                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Education</h4>
                                                    <ul className="space-y-1">
                                                        {m.education_qualification.map((e, i) => (
                                                            <li key={i} className="text-[11px] text-slate-600 flex items-start gap-1.5">
                                                                <span className="text-violet-400 mt-0.5">•</span>
                                                                <span>{e}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {Array.isArray(m.work_experience) && m.work_experience.length > 0 && (
                                                <div>
                                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Work Experience</h4>
                                                    <ul className="space-y-1">
                                                        {m.work_experience.map((w, i) => (
                                                            <li key={i} className="text-[11px] text-slate-600 flex items-start gap-1.5">
                                                                <span className="text-violet-400 mt-0.5">•</span>
                                                                <span>{w}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {m.details && (
                                                <div>
                                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">About</h4>
                                                    <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-wrap">{m.details}</p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="p-8 text-center">
                                            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                                                <FiUser className="text-slate-300" size={20} />
                                            </div>
                                            <p className="text-sm font-semibold text-slate-600">Mentor not assigned</p>
                                            <p className="text-xs text-slate-400 mt-1">Mentor info will appear here once assigned to this course.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <style jsx global>{`
                          .custom-scroll::-webkit-scrollbar { width: 6px; }
                          .custom-scroll::-webkit-scrollbar-track { background: transparent; }
                          .custom-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
                          .custom-scroll::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
                        `}</style>
                    </div>
                );
            })()}

        </div>
    );
}
