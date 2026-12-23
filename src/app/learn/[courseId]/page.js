'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import YouTubePlayer from '@/components/learn/YouTubePlayer';
import ProtectedVideo from "@/components/learn/ProtectedVideo";
import {
    FiChevronDown, FiChevronUp, FiChevronLeft, FiChevronRight,
    FiVideo, FiFileText, FiPlay, FiCheck, FiCheckCircle,
    FiDownload, FiArrowLeft, FiX,
    FiBook, FiClock, FiList, FiLock, FiSun, FiMoon,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';

// The signed-in student's id: from the saved user, or from inside the sign-in token
const getStudentId = () => {
    try {
        const saved = JSON.parse(localStorage.getItem('user') || '{}');
        if (saved._id) return saved._id;
        return JSON.parse(atob(getToken().split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))._id || '';
    } catch { return ''; }
};

const minutes = (seconds) => (seconds ? `${Math.max(1, Math.round(seconds / 60))} min` : '');

// A lesson's description: paragraphs, and lines that start with a tick become a checklist
function Description({ text }) {
    const lines = String(text || '').split('\n').map((l) => l.trim());
    const blocks = [];
    lines.forEach((line) => {
        if (!line) return;
        const tick = /^(✅|✔️|☑️)\s*/.test(line);
        const last = blocks[blocks.length - 1];
        if (tick) {
            const item = line.replace(/^(✅|✔️|☑️)\s*/, '');
            if (last?.type === 'list') last.items.push(item);
            else blocks.push({ type: 'list', items: [item] });
        } else blocks.push({ type: 'p', text: line });
    });
    return (
        <div className="space-y-3 text-[15px] leading-7 text-slate-600">
            {blocks.map((b, i) =>
                b.type === 'list' ? (
                    <ul key={i} className="space-y-2 rounded-lg bg-slate-50 p-4 ring-1 ring-inset ring-slate-200">
                        {b.items.map((item, j) => (
                            <li key={j} className="flex items-start gap-2.5">
                                <FiCheckCircle className="mt-1.5 flex-shrink-0 text-emerald-600" size={15} aria-hidden="true" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p key={i}>{b.text}</p>
                )
            )}
        </div>
    );
}

// Round progress meter
function Ring({ percent, size = 38 }) {
    const r = (size - 6) / 2;
    const c = 2 * Math.PI * r;
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3.5" />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#5eead4" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(percent / 100) * c} ${c}`} className="transition-all duration-700" />
        </svg>
    );
}

function getYouTubeId(url) {
    if (!url) return null;
    let videoId = null;
    try {
        const u = new URL(url);
        if (u.hostname.includes('youtube.com')) videoId = u.searchParams.get('v');
        else if (u.hostname.includes('youtu.be')) videoId = u.pathname.replace('/', '');
    } catch { }
    return videoId || null;
}
const getYouTubeEmbedUrl = (url) => (getYouTubeId(url) ? 'youtube' : null);

export default function CoursePlayerPage() {
    const { courseId } = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const videoRef = useRef(null);
    const progressTimer = useRef(null);

    const [course, setCourse] = useState(null);
    const [modules, setModules] = useState([]);
    const [allLessons, setAllLessons] = useState([]);
    const [currentLesson, setCurrentLesson] = useState(null);
    const [expandedModules, setExpandedModules] = useState({});
    const [lessonProgress, setLessonProgress] = useState({});
    const [overallProgress, setOverallProgress] = useState(0);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [dark, setDark] = useState(true); // dark unless the student chose light
    useEffect(() => { setDark(localStorage.getItem('learnTheme') !== 'light'); }, []);
    const toggleTheme = () => setDark(d => { localStorage.setItem('learnTheme', d ? 'light' : 'dark'); return !d; });
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            try {
                const token = getToken();
                const accessRes = await fetch(`${API}/enrollments/check-access/${courseId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const accessData = await accessRes.json();
                if (!accessData.success || !accessData.data?.hasAccess) {
                    router.push(`/courses/${courseId}`);
                    return;
                }

                const [courseRes, modRes] = await Promise.all([
                    fetch(`${API}/courses/${courseId}`),
                    fetch(`${API}/modules/course/${courseId}`),
                ]);
                const courseData = await courseRes.json();
                const modData = await modRes.json();
                setCourse(courseData.data || courseData);
                const mods = modData.data || [];
                setModules(mods);

                const lessonPromises = mods.map(async (mod) => {
                    const res = await fetch(`${API}/lessons/module/${mod._id}`, { headers: { Authorization: `Bearer ${getToken()}` } });
                    const data = await res.json();
                    return (data.data || []).map(l => ({ ...l, moduleTitle: mod.title, moduleId: mod._id }));
                });
                const flatLessons = (await Promise.all(lessonPromises)).flat();
                setAllLessons(flatLessons);

                const expanded = {};
                mods.forEach(m => { expanded[m._id] = true; });
                setExpandedModules(expanded);

                const studentId = getStudentId();
                const progMapAll = {};
                if (studentId) {
                    const progRes = await fetch(`${API}/lessons/progress/${courseId}/${studentId}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const progData = await progRes.json();
                    if (progData.success && progData.data) {
                        const progMap = {};
                        (progData.data.progress || []).forEach(p => { progMap[p.lessonId] = p; progMapAll[p.lessonId] = p; });
                        setLessonProgress(progMap);
                        setOverallProgress(progData.data.overallPercent || 0);
                    }
                }

                // Lessons open one after another, so start at the first one not finished yet
                const done = (id) => !!progMapAll[id]?.isCompleted;
                const firstOpen = flatLessons.find(l => !done(l._id)) || flatLessons[flatLessons.length - 1];
                const lessonParam = searchParams.get('lesson');
                const asked = flatLessons.findIndex(l => l._id === lessonParam);
                const askedIsOpen = asked === 0 || (asked > 0 && done(flatLessons[asked - 1]._id)) || (asked >= 0 && done(flatLessons[asked]._id));
                if (flatLessons.length > 0) setCurrentLesson(askedIsOpen ? flatLessons[asked] : firstOpen);
            } catch (err) { console.error(err); }
            finally { setLoading(false); }
        };
        fetchAll();
    }, [courseId, router, searchParams]);

    const saveProgress = useCallback(async () => {
        if (!videoRef.current || !currentLesson || currentLesson.type !== 'video') return;
        const video = videoRef.current;
        if (!video.duration) return;
        const watchedPercent = Math.round((video.currentTime / video.duration) * 100);
        const lastPosition = Math.round(video.currentTime);
        try {
            const token = getToken();
            const studentId = getStudentId();
            await fetch(`${API}/lessons/${currentLesson._id}/progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ courseId, studentId, watchedPercent, lastPosition }),
            });
            setLessonProgress(prev => ({
                ...prev,
                [currentLesson._id]: { ...prev[currentLesson._id], watchedPercent, lastPosition, isCompleted: watchedPercent >= 90 },
            }));
            if (watchedPercent >= 90) {
                const progRes = await fetch(`${API}/lessons/progress/${courseId}/${studentId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const progData = await progRes.json();
                if (progData.success) setOverallProgress(progData.data.overallPercent || 0);
            }
        } catch { }
    }, [currentLesson, courseId]);

    useEffect(() => {
        if (currentLesson?.type === 'video' && !getYouTubeEmbedUrl(currentLesson.videoUrl)) {
            progressTimer.current = setInterval(saveProgress, 15000);
            return () => clearInterval(progressTimer.current);
        }
    }, [currentLesson, saveProgress]);

    useEffect(() => {
        const v = videoRef.current;
        if (!v) return;
        const h = () => saveProgress();
        v.addEventListener('pause', h); v.addEventListener('ended', h);
        return () => { v.removeEventListener('pause', h); v.removeEventListener('ended', h); };
    }, [saveProgress]);

    useEffect(() => {
        if (!currentLesson || !videoRef.current) return;
        const p = lessonProgress[currentLesson._id];
        if (p?.lastPosition && p.lastPosition > 0 && !p.isCompleted) videoRef.current.currentTime = p.lastPosition;
    }, [currentLesson, lessonProgress]);

    const currentIndex = allLessons.findIndex(l => l._id === currentLesson?._id);
    // A lesson opens when the one before it is finished (or it is finished itself)
    const isOpen = (index) => index <= 0 || !!lessonProgress[allLessons[index]?._id]?.isCompleted || !!lessonProgress[allLessons[index - 1]?._id]?.isCompleted;
    const goToLesson = (lesson) => {
        if (!isOpen(allLessons.findIndex(l => l._id === lesson._id))) return;
        saveProgress();
        setCurrentLesson(lesson);
    };
    const goNext = () => { if (currentIndex < allLessons.length - 1) goToLesson(allLessons[currentIndex + 1]); };
    const goPrev = () => { if (currentIndex > 0) goToLesson(allLessons[currentIndex - 1]); };
    const completedCount = Object.values(lessonProgress).filter(p => p.isCompleted).length;

    /* ─── Loading ─── */
    if (loading) {
        return (
            <div className="min-h-screen bg-[#f5f6f8] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative w-11 h-11">
                        <div className="absolute inset-0 border-[3px] border-slate-200 rounded-full" />
                        <div className="absolute inset-0 border-[3px] border-transparent border-t-teal-500 rounded-full animate-spin" />
                    </div>
                    <p className="text-slate-400 text-sm font-medium">Loading course...</p>
                </div>
            </div>
        );
    }

    if (!course || allLessons.length === 0) {
        return (
            <div className="min-h-screen bg-[#f5f6f8] flex flex-col items-center justify-center">
                <FiBook size={44} className="text-slate-300 mb-4" />
                <h2 className="text-xl font-bold text-slate-800 mb-2">No Lessons Available</h2>
                <p className="text-slate-400 mb-6">This course doesn&apos;t have any lessons yet.</p>
                <Link href="/dashboard/user/courses" className="px-5 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-bold hover:bg-teal-700 transition">
                    Back to Courses
                </Link>
            </div>
        );
    }

    const groupedByModule = modules.map(mod => ({
        ...mod,
        lessons: allLessons.filter(l => l.moduleId === mod._id),
    }));
    const youtubeId = getYouTubeId(currentLesson?.videoUrl);
    const nextLesson = allLessons[currentIndex + 1];
    const isDone = !!lessonProgress[currentLesson?._id]?.isCompleted;
    const finished = allLessons.length > 0 && completedCount >= allLessons.length;
    const nextOpen = currentIndex >= 0 && isOpen(currentIndex + 1);
    // Videos report their own progress; other lessons are marked by hand
    const manualComplete = !(currentLesson?.type === 'video' && (youtubeId || currentLesson?.videoUrl));

    // What the player reports while a YouTube video plays: saved for the lesson it belongs to
    const saveWatched = async (lesson, watchedPercent, lastPosition) => {
        const studentId = getStudentId();
        if (!studentId) return;
        try {
            await fetch(`${API}/lessons/${lesson._id}/progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
                body: JSON.stringify({ courseId, studentId, watchedPercent, lastPosition }),
            });
            setLessonProgress(prev => ({
                ...prev,
                [lesson._id]: { ...prev[lesson._id], watchedPercent, lastPosition, isCompleted: prev[lesson._id]?.isCompleted || watchedPercent >= 90 },
            }));
            if (watchedPercent >= 90) {
                const progRes = await fetch(`${API}/lessons/progress/${courseId}/${studentId}`, { headers: { Authorization: `Bearer ${getToken()}` } });
                const progData = await progRes.json();
                if (progData.success) setOverallProgress(progData.data.overallPercent || 0);
            }
        } catch { }
    };

    // The student can also mark a lesson as done by hand
    const markComplete = async () => {
        if (!currentLesson || isDone) return;
        const studentId = getStudentId();
        try {
            await fetch(`${API}/lessons/${currentLesson._id}/progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
                body: JSON.stringify({ courseId, studentId, watchedPercent: 100, lastPosition: 0 }),
            });
            setLessonProgress(prev => ({ ...prev, [currentLesson._id]: { ...prev[currentLesson._id], watchedPercent: 100, isCompleted: true } }));
            const progRes = await fetch(`${API}/lessons/progress/${courseId}/${studentId}`, { headers: { Authorization: `Bearer ${getToken()}` } });
            const progData = await progRes.json();
            if (progData.success) setOverallProgress(progData.data.overallPercent || 0);
        } catch { }
    };

    return (
        <div className={`min-h-screen bg-[#f6f7f9] ${dark ? 'learn-dark' : ''}`}>
            {/* ═══════ Top bar ═══════ */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
                <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-4 px-4 lg:px-6">
                    <Link href="/dashboard/user/courses" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">
                        <FiArrowLeft size={18} />
                        <span className="hidden sm:inline">My Courses</span>
                    </Link>
                    <div className="h-6 w-px bg-slate-200" />
                    <h1 className="min-w-0 flex-1 truncate text-[15px] font-semibold text-slate-900">{course.title}</h1>

                    <div className="hidden w-56 sm:block">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-500">{completedCount} of {allLessons.length} lessons</span>
                            <span className="font-semibold tabular-nums text-slate-900">{overallProgress}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-emerald-500 transition-all duration-700" style={{ width: `${overallProgress}%` }} />
                        </div>
                    </div>

                    <button
                        onClick={toggleTheme}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
                        title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                        aria-label="Toggle dark mode"
                    >
                        {dark ? <FiSun size={17} /> : <FiMoon size={17} />}
                    </button>
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        title={sidebarOpen ? 'Hide content' : 'Show content'}
                    >
                        <FiList size={17} />
                        <span className="hidden md:inline">{sidebarOpen ? 'Hide content' : 'Course content'}</span>
                    </button>
                </div>
            </header>

            {/* ═══════ Main ═══════ */}
            <div className="mx-auto flex max-w-[1500px] gap-6 px-4 py-6 lg:px-6">
                <main className="min-w-0 flex-1">
                    {/* Player */}
                    <div className="overflow-hidden rounded-xl bg-black shadow-sm ring-1 ring-slate-900/10">
                        {currentLesson?.type === 'video' && youtubeId ? (
                            <YouTubePlayer
                                key={currentLesson._id}
                                videoId={youtubeId}
                                title={currentLesson.title}
                                startAt={lessonProgress[currentLesson._id]?.isCompleted ? 0 : lessonProgress[currentLesson._id]?.lastPosition || 0}
                                onProgress={(percent, position) => saveWatched(currentLesson, percent, position)}
                                onNext={nextLesson && nextOpen ? goNext : undefined}
                                allowSkip={isDone}
                            />
                        ) : currentLesson?.type === 'video' && currentLesson.videoUrl ? (
                            <div className="aspect-video w-full">
                                <ProtectedVideo ref={videoRef} key={currentLesson._id} url={currentLesson.videoUrl} className="h-full w-full" autoPlay />
                            </div>
                        ) : currentLesson?.type === 'text' ? (
                            <div className="min-h-[40vh] bg-white p-8 lg:p-12">
                                <div className="mx-auto max-w-3xl whitespace-pre-wrap text-base leading-relaxed text-slate-700">
                                    {currentLesson.textContent || 'No content available.'}
                                </div>
                            </div>
                        ) : (
                            <div className="flex min-h-[40vh] flex-col items-center justify-center bg-white p-12">
                                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                                    <FiFileText className="text-slate-400" size={24} />
                                </div>
                                <h3 className="mb-1 text-lg font-bold text-slate-800">{currentLesson?.title}</h3>
                                <p className="text-sm text-slate-400">{currentLesson?.type === 'quiz' ? 'Quiz' : 'Assignment'}: coming soon</p>
                            </div>
                        )}
                    </div>

                    {/* Lesson card */}
                    <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="px-5 pb-5 pt-6 lg:px-8">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    {currentLesson?.moduleTitle}
                                </span>
                                <span className="text-slate-300">/</span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                    <FiPlay size={11} /> Lesson {currentIndex + 1} of {allLessons.length}
                                </span>
                                {currentLesson?.videoDuration > 0 && (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                        <FiClock size={11} /> {minutes(currentLesson.videoDuration)}
                                    </span>
                                )}
                            </div>

                            <h2 className="mt-2 text-xl font-bold leading-snug text-slate-900 sm:text-[22px]">{currentLesson?.title}</h2>

                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                {(manualComplete || isDone) && <button
                                    onClick={markComplete}
                                    disabled={isDone}
                                    className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${isDone
                                        ? 'cursor-default bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                                        : 'learn-mark bg-slate-900 text-white hover:bg-slate-700'}`}
                                >
                                    <FiCheckCircle size={17} /> {isDone ? 'Lesson completed' : 'Mark as complete'}
                                </button>}
                                {!manualComplete && !isDone && (
                                    <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-600">
                                        <FiLock size={15} /> Watch this lesson to unlock the next
                                    </span>
                                )}
                                <div className="ml-auto flex items-center gap-2">
                                    <button
                                        onClick={goPrev}
                                        disabled={currentIndex === 0}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <FiChevronLeft size={17} /> <span className="hidden sm:inline">Previous</span>
                                    </button>
                                    <button
                                        onClick={goNext}
                                        disabled={currentIndex === allLessons.length - 1 || !nextOpen}
                                        title={nextOpen ? undefined : 'Finish this lesson to unlock the next one'}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <span className="hidden sm:inline">Next lesson</span> <FiChevronRight size={17} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="border-t border-slate-100 px-5 lg:px-8">
                            <div className="flex gap-1">
                                {['Overview', 'Materials'].map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab.toLowerCase())}
                                        className={`-mb-px border-b-2 px-4 py-3.5 text-sm font-semibold transition ${activeTab === tab.toLowerCase()
                                            ? 'border-slate-900 text-slate-900'
                                            : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-slate-100 px-5 py-6 lg:px-8">
                            {activeTab === 'overview' && (
                                <div className="max-w-3xl">
                                    <h3 className="mb-3 text-base font-bold text-slate-900">About this lesson</h3>
                                    {currentLesson?.description
                                        ? <Description text={currentLesson.description} />
                                        : <p className="text-sm text-slate-400">No description available for this lesson.</p>}
                                </div>
                            )}
                            {activeTab === 'materials' && (
                                <div>
                                    {currentLesson?.materials?.length > 0 ? (
                                        <div className="grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                                            {currentLesson.materials.map((mat, idx) => (
                                                <a
                                                    key={idx}
                                                    href={mat.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="group flex items-center gap-3 rounded-xl border border-slate-200/70 bg-slate-50 p-4 transition hover:bg-slate-100"
                                                >
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white transition group-hover:border-teal-200">
                                                        <FiFileText className="text-slate-400 group-hover:text-teal-500" size={16} />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-medium text-slate-700">{mat.title}</p>
                                                        <p className="text-xs uppercase text-slate-400">{mat.fileType}</p>
                                                    </div>
                                                    <FiDownload className="text-slate-300 group-hover:text-teal-500" size={14} />
                                                </a>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-slate-400">No materials available for this lesson.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Up next / finished */}
                    {finished ? (
                        <div className="mt-5 flex items-center gap-4 rounded-xl bg-emerald-600 p-5 text-white">
                            <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white/20"><FiCheckCircle size={24} /></span>
                            <div>
                                <p className="text-base font-bold">You finished every lesson. Well done!</p>
                                <p className="text-sm text-white/85">You can watch any lesson again, any time.</p>
                            </div>
                        </div>
                    ) : nextLesson && (
                        <button onClick={goNext} disabled={!nextOpen} className={`group mt-5 flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${nextOpen ? 'border-slate-200 bg-white hover:border-slate-400' : 'cursor-not-allowed border-slate-200/70 bg-slate-50'}`}>
                            <span className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl transition ${nextOpen ? 'bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white' : 'bg-slate-200 text-slate-400'}`}>{nextOpen ? <FiPlay size={20} /> : <FiLock size={19} />}</span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">{nextOpen ? 'Up next' : 'Locked'}</span>
                                <span className={`block truncate text-[15px] font-bold ${nextOpen ? 'text-slate-800' : 'text-slate-500'}`}>{nextLesson.title}</span>
                                <span className="text-xs text-slate-500">{nextOpen ? minutes(nextLesson.videoDuration) : 'Finish this lesson to unlock it'}</span>
                            </span>
                            {nextOpen && <FiChevronRight className="flex-shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-slate-700" size={22} />}
                        </button>
                    )}
                </main>

                {/* ═══════ Sidebar ═══════ */}
                <aside className={`${sidebarOpen ? 'w-[370px] max-w-[92vw]' : 'w-0 lg:hidden'} fixed right-0 top-0 z-40 flex h-full flex-shrink-0 flex-col overflow-hidden bg-white shadow-2xl transition-all duration-300 lg:sticky lg:top-[88px] lg:z-20 lg:h-[calc(100vh-112px)] lg:rounded-xl lg:border lg:border-slate-200 lg:shadow-none`}>
                    <div className="flex-shrink-0 border-b border-slate-100 px-5 py-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900">Course content</h3>
                            <button onClick={() => setSidebarOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden" aria-label="Close">
                                <FiX size={17} />
                            </button>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[13px] text-slate-500">
                            <span>{modules.length} modules · {allLessons.length} lessons</span>
                            <span className="font-semibold text-slate-900">{overallProgress}% done</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${overallProgress}%` }} />
                        </div>
                    </div>

                    <div className="course-sidebar-scroll flex-1 overflow-y-auto">
                        {groupedByModule.map((mod, modIdx) => {
                            const modLessons = mod.lessons || [];
                            const modCompleted = modLessons.filter(l => lessonProgress[l._id]?.isCompleted).length;
                            const open = !!expandedModules[mod._id];

                            return (
                                <div key={mod._id} className="border-b border-slate-100 last:border-b-0">
                                    <button
                                        onClick={() => setExpandedModules(prev => ({ ...prev, [mod._id]: !prev[mod._id] }))}
                                        className="group flex w-full items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3.5 text-left transition hover:bg-slate-100"
                                        aria-expanded={open}
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">Module {modIdx + 1}</span>
                                            <span className="block truncate text-[15px] font-semibold text-slate-900">{mod.title?.replace(/Module \d+:\s*/, '')}</span>
                                            <span className="text-xs text-slate-500">{modCompleted}/{modLessons.length} completed</span>
                                        </span>
                                        {open ? <FiChevronUp className="text-slate-400" size={16} /> : <FiChevronDown className="text-slate-400" size={16} />}
                                    </button>

                                    {open && (
                                        <ul>
                                            {modLessons.map((lesson, lesIdx) => {
                                                const isActive = currentLesson?._id === lesson._id;
                                                const progress = lessonProgress[lesson._id];
                                                const isCompleted = progress?.isCompleted;
                                                const locked = !isOpen(allLessons.findIndex(l => l._id === lesson._id));

                                                return (
                                                    <li key={lesson._id}>
                                                        <button
                                                            onClick={() => { goToLesson(lesson); if (!locked && window.innerWidth < 1024) setSidebarOpen(false); }}
                                                            disabled={locked}
                                                            title={locked ? 'Finish the lesson before this one to unlock it' : undefined}
                                                            className={`group flex w-full items-start gap-3 border-l-[3px] px-5 py-3.5 text-left transition ${locked ? 'cursor-not-allowed border-transparent opacity-55' : isActive ? 'border-[#EA580C] bg-slate-50' : 'border-transparent hover:bg-slate-50'}`}
                                                        >
                                                            <span className={`mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition ${isCompleted
                                                                ? 'bg-emerald-500 text-white'
                                                                : isActive
                                                                    ? 'bg-[#EA580C] text-white'
                                                                    : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'}`}>
                                                                {isCompleted ? <FiCheck size={13} /> : locked ? <FiLock size={11} /> : isActive ? <FiPlay size={10} /> : lesIdx + 1}
                                                            </span>
                                                            <span className="min-w-0 flex-1">
                                                                <span className={`line-clamp-2 text-sm leading-snug ${isActive ? 'font-semibold text-slate-900' : 'font-medium text-slate-700'}`}>{lesson.title}</span>
                                                                <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                                                                    <FiVideo size={11} /> {minutes(lesson.videoDuration) || 'Video'}{locked && <span className="ml-1 font-semibold text-slate-500">· Locked</span>}
                                                                </span>
                                                            </span>
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </aside>

                {sidebarOpen && (
                    <div className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
                )}
            </div>

            <style jsx global>{`
                .course-sidebar-scroll::-webkit-scrollbar { width: 5px; }
                .course-sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
                .course-sidebar-scroll::-webkit-scrollbar-thumb { background: #dbe2ea; border-radius: 10px; }
                .course-sidebar-scroll::-webkit-scrollbar-thumb:hover { background: #c3ccd7; }
            `}</style>
        </div>
    );
}
