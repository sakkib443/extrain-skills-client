'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  FiChevronDown, FiChevronUp, FiChevronLeft, FiChevronRight,
  FiVideo, FiFileText, FiPlay, FiLock, FiCheck, FiCheckCircle,
  FiDownload, FiLoader, FiArrowLeft, FiMenu, FiX,
  FiBook, FiClock, FiLayers,
} from 'react-icons/fi';
import { MdOutlineQuiz, MdOutlineAssignment } from 'react-icons/md';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';

export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const videoRef = useRef(null);
  const progressTimer = useRef(null);

  // ── States ─────────────────────────────────────────────────
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [allLessons, setAllLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [expandedModules, setExpandedModules] = useState({});
  const [lessonProgress, setLessonProgress] = useState({});
  const [overallProgress, setOverallProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);

  // ── Load User ──────────────────────────────────────────────
  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    } catch { }
  }, []);

  // ── Fetch Course + Modules + Lessons + Progress ────────────
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const token = getToken();

        // Check access first
        const accessRes = await fetch(`${API}/enrollments/check-access/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const accessData = await accessRes.json();
        if (!accessData.success || !accessData.data?.hasAccess) {
          router.push(`/courses/${courseId}`);
          return;
        }

        // Fetch course, modules, lessons in parallel
        const [courseRes, modRes] = await Promise.all([
          fetch(`${API}/courses/${courseId}`),
          fetch(`${API}/modules/course/${courseId}`),
        ]);
        const courseData = await courseRes.json();
        const modData = await modRes.json();

        const courseInfo = courseData.data || courseData;
        const mods = modData.data || [];
        setCourse(courseInfo);
        setModules(mods);

        // Fetch lessons for all modules
        const lessonPromises = mods.map(async (mod) => {
          const res = await fetch(`${API}/lessons/module/${mod._id}`);
          const data = await res.json();
          return (data.data || []).map(l => ({ ...l, moduleTitle: mod.title, moduleId: mod._id }));
        });
        const lessonResults = await Promise.all(lessonPromises);
        const flatLessons = lessonResults.flat();
        setAllLessons(flatLessons);

        // Expand all modules by default
        const expanded = {};
        mods.forEach(m => { expanded[m._id] = true; });
        setExpandedModules(expanded);

        // Fetch progress
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (storedUser._id) {
          const progRes = await fetch(`${API}/lessons/progress/${courseId}/${storedUser._id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const progData = await progRes.json();
          if (progData.success && progData.data) {
            const progMap = {};
            (progData.data.progress || []).forEach(p => {
              progMap[p.lessonId] = p;
            });
            setLessonProgress(progMap);
            setOverallProgress(progData.data.overallPercent || 0);
          }
        }

        // Set initial lesson
        const lessonParam = searchParams.get('lesson');
        if (lessonParam && flatLessons.length > 0) {
          const found = flatLessons.find(l => l._id === lessonParam);
          if (found) setCurrentLesson(found);
          else setCurrentLesson(flatLessons[0]);
        } else if (flatLessons.length > 0) {
          // Find first incomplete lesson or first lesson
          const storedProgress = {};
          const firstIncomplete = flatLessons.find(l => !storedProgress[l._id]?.isCompleted);
          setCurrentLesson(firstIncomplete || flatLessons[0]);
        }
      } catch (err) {
        console.error('Failed to load course:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [courseId, router, searchParams]);

  // ── Video Progress Tracking ────────────────────────────────
  const saveProgress = useCallback(async () => {
    if (!videoRef.current || !currentLesson || currentLesson.type !== 'video') return;

    const video = videoRef.current;
    if (!video.duration || video.duration === 0) return;

    const watchedPercent = Math.round((video.currentTime / video.duration) * 100);
    const lastPosition = Math.round(video.currentTime);

    try {
      const token = getToken();
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');

      await fetch(`${API}/lessons/${currentLesson._id}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          courseId,
          studentId: storedUser._id,
          watchedPercent,
          lastPosition,
        }),
      });

      // Update local progress
      setLessonProgress(prev => ({
        ...prev,
        [currentLesson._id]: {
          ...prev[currentLesson._id],
          watchedPercent,
          lastPosition,
          isCompleted: watchedPercent >= 90,
        },
      }));

      if (watchedPercent >= 90) {
        // Refresh overall progress
        const progRes = await fetch(`${API}/lessons/progress/${courseId}/${storedUser._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const progData = await progRes.json();
        if (progData.success) {
          setOverallProgress(progData.data.overallPercent || 0);
        }
      }
    } catch { }
  }, [currentLesson, courseId]);

  // Auto-save progress every 15 seconds
  useEffect(() => {
    if (currentLesson?.type === 'video') {
      progressTimer.current = setInterval(saveProgress, 15000);
      return () => clearInterval(progressTimer.current);
    }
  }, [currentLesson, saveProgress]);

  // Save on pause/end
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handlePause = () => saveProgress();
    const handleEnded = () => saveProgress();
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);
    return () => {
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [saveProgress]);

  // ── Resume from last position ──────────────────────────────
  useEffect(() => {
    if (!currentLesson || !videoRef.current) return;
    const progress = lessonProgress[currentLesson._id];
    if (progress?.lastPosition && progress.lastPosition > 0 && !progress.isCompleted) {
      videoRef.current.currentTime = progress.lastPosition;
    }
  }, [currentLesson, lessonProgress]);

  // ── Navigation ─────────────────────────────────────────────
  const currentIndex = allLessons.findIndex(l => l._id === currentLesson?._id);

  const goToLesson = (lesson) => {
    saveProgress(); // Save current progress first
    setCurrentLesson(lesson);
    window.scrollTo(0, 0);
  };

  const goNext = () => {
    if (currentIndex < allLessons.length - 1) goToLesson(allLessons[currentIndex + 1]);
  };
  const goPrev = () => {
    if (currentIndex > 0) goToLesson(allLessons[currentIndex - 1]);
  };

  const getLessonIcon = (type) => {
    switch (type) {
      case 'video': return <FiVideo className="text-blue-500" size={14} />;
      case 'text': return <FiFileText className="text-green-500" size={14} />;
      case 'quiz': return <MdOutlineQuiz className="text-purple-500" size={14} />;
      case 'assignment': return <MdOutlineAssignment className="text-orange-500" size={14} />;
      default: return <FiPlay className="text-slate-400" size={14} />;
    }
  };

  // ── Loading ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <FiLoader className="animate-spin text-[#41bfb8]" size={40} />
        <p className="ml-3 text-slate-400 font-medium">Loading course...</p>
      </div>
    );
  }

  if (!course || allLessons.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <FiBook size={50} className="text-slate-600 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Lessons Available</h2>
        <p className="text-slate-400 mb-6">This course doesn&apos;t have any lessons yet.</p>
        <Link href="/dashboard/user/courses" className="px-6 py-3 bg-[#41bfb8] rounded-xl font-bold hover:bg-[#38a89d] transition">
          Back to Courses
        </Link>
      </div>
    );
  }

  const groupedByModule = modules.map(mod => ({
    ...mod,
    lessons: allLessons.filter(l => l.moduleId === mod._id),
  }));

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* ── Top Bar ────────────────────────────────────────────── */}
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center gap-4 z-30 flex-shrink-0">
        <Link href="/dashboard/user/courses" className="text-slate-400 hover:text-white transition p-1">
          <FiArrowLeft size={20} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-white font-bold text-sm truncate">{course.title}</h1>
          <div className="flex items-center gap-3 mt-0.5">
            <div className="flex-1 max-w-[200px] h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#41bfb8] to-[#38a89d] rounded-full transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            <span className="text-xs text-slate-400 font-medium">{overallProgress}% complete</span>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden text-slate-400 hover:text-white transition p-2"
        >
          {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </header>

      {/* ── Main Content ────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Video / Content Area */}
        <main className={`flex-1 flex flex-col overflow-y-auto transition-all ${sidebarOpen ? 'lg:mr-0' : ''}`}>
          {/* Video Player */}
          {currentLesson?.type === 'video' && currentLesson.videoUrl ? (
            <div className="bg-black aspect-video w-full flex-shrink-0 relative">
              <video
                ref={videoRef}
                key={currentLesson._id}
                src={currentLesson.videoUrl}
                controls
                className="w-full h-full"
                autoPlay
              />
            </div>
          ) : currentLesson?.type === 'text' ? (
            <div className="bg-slate-800 p-8 lg:p-12 flex-shrink-0">
              <div className="max-w-3xl mx-auto">
                <div className="prose prose-invert max-w-none">
                  <div className="text-slate-300 text-lg leading-relaxed whitespace-pre-wrap">
                    {currentLesson.textContent || 'No content available for this lesson.'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800 p-12 flex-shrink-0 text-center">
              <div className="w-20 h-20 bg-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                {getLessonIcon(currentLesson?.type)}
              </div>
              <h3 className="text-white text-xl font-bold mb-2">{currentLesson?.title}</h3>
              <p className="text-slate-400">{currentLesson?.type === 'quiz' ? 'Quiz coming soon' : 'Assignment coming soon'}</p>
            </div>
          )}

          {/* Lesson Info Bar */}
          <div className="bg-slate-800 border-t border-slate-700 px-6 py-4 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#41bfb8] font-bold uppercase mb-1">
                  {currentLesson?.moduleTitle}
                </p>
                <h2 className="text-white text-lg font-bold">{currentLesson?.title}</h2>
                {currentLesson?.description && (
                  <p className="text-slate-400 text-sm mt-1 max-w-3xl">{currentLesson.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={goPrev}
                  disabled={currentIndex === 0}
                  className="p-2.5 bg-slate-700 text-slate-300 rounded-xl hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                  <FiChevronLeft size={18} />
                </button>
                <button
                  onClick={goNext}
                  disabled={currentIndex === allLessons.length - 1}
                  className="p-2.5 bg-[#41bfb8] text-white rounded-xl hover:bg-[#38a89d] disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                  <FiChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Materials Section */}
          {currentLesson?.materials?.length > 0 && (
            <div className="bg-slate-800/50 border-t border-slate-700 px-6 py-4 flex-shrink-0">
              <h3 className="text-white text-sm font-bold mb-3 flex items-center gap-2">
                <FiDownload className="text-[#41bfb8]" /> Downloads
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {currentLesson.materials.map((mat, idx) => (
                  <a
                    key={idx}
                    href={mat.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 px-4 py-3 bg-slate-700/50 rounded-xl hover:bg-slate-700 transition group"
                  >
                    <FiFileText className="text-slate-400 group-hover:text-[#41bfb8] transition" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-300 truncate">{mat.title}</p>
                      <p className="text-[10px] text-slate-500 uppercase">{mat.fileType}</p>
                    </div>
                    <FiDownload className="text-slate-500 group-hover:text-[#41bfb8] transition" size={14} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* ── Sidebar (Lesson Navigation) ───────────────────────── */}
        <aside className={`${sidebarOpen ? 'w-80 lg:w-96' : 'w-0'} bg-slate-800 border-l border-slate-700 flex-shrink-0 overflow-hidden transition-all duration-300 flex flex-col fixed lg:relative right-0 top-0 h-full lg:h-auto z-20 lg:z-auto`}>
          {/* Sidebar Header */}
          <div className="px-5 py-4 border-b border-slate-700 flex-shrink-0">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-bold text-sm">Course Content</h3>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>
            {/* Overall Progress */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#41bfb8] to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
              <span className="text-xs text-slate-400 font-bold">{overallProgress}%</span>
            </div>
          </div>

          {/* Module/Lesson List */}
          <div className="flex-1 overflow-y-auto">
            {groupedByModule.map((mod, modIdx) => (
              <div key={mod._id}>
                {/* Module Header */}
                <button
                  onClick={() => setExpandedModules(prev => ({ ...prev, [mod._id]: !prev[mod._id] }))}
                  className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-slate-700/50 transition text-left border-b border-slate-700/50"
                >
                  <span className="text-[10px] font-bold text-slate-500 uppercase w-5">
                    {String(modIdx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-300 text-xs font-bold truncate">{mod.title}</p>
                    <p className="text-[10px] text-slate-500">{mod.lessons.length} lessons</p>
                  </div>
                  {expandedModules[mod._id] ? (
                    <FiChevronUp className="text-slate-500" size={14} />
                  ) : (
                    <FiChevronDown className="text-slate-500" size={14} />
                  )}
                </button>

                {/* Lessons */}
                {expandedModules[mod._id] && (
                  <div className="bg-slate-800/50">
                    {mod.lessons.map((lesson, lesIdx) => {
                      const isActive = currentLesson?._id === lesson._id;
                      const progress = lessonProgress[lesson._id];
                      const isCompleted = progress?.isCompleted;

                      return (
                        <button
                          key={lesson._id}
                          onClick={() => goToLesson(lesson)}
                          className={`w-full flex items-center gap-3 px-5 py-3 text-left transition-all ${isActive
                            ? 'bg-[#41bfb8]/10 border-l-2 border-[#41bfb8]'
                            : 'hover:bg-slate-700/30 border-l-2 border-transparent'
                            }`}
                        >
                          {/* Completion / Number */}
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold ${isCompleted
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : isActive
                              ? 'bg-[#41bfb8]/20 text-[#41bfb8]'
                              : 'bg-slate-700 text-slate-500'
                            }`}>
                            {isCompleted ? <FiCheck size={12} /> : lesIdx + 1}
                          </div>

                          {/* Icon */}
                          {getLessonIcon(lesson.type)}

                          {/* Title */}
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs truncate ${isActive ? 'text-white font-bold' : isCompleted ? 'text-slate-400' : 'text-slate-300'
                              }`}>
                              {lesson.title}
                            </p>
                            {lesson.videoDuration && (
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {Math.round(lesson.videoDuration / 60)} min
                              </p>
                            )}
                          </div>

                          {/* Progress indicator */}
                          {progress && !isCompleted && progress.watchedPercent > 0 && (
                            <div className="w-8 h-1 bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#41bfb8] rounded-full"
                                style={{ width: `${progress.watchedPercent}%` }}
                              />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
