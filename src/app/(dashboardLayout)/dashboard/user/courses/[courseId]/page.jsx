'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FiArrowLeft, FiChevronDown, FiChevronRight, FiPlay, FiPause,
  FiLock, FiUnlock, FiCheck, FiVideo, FiFileText, FiEdit2,
  FiDownload, FiLoader, FiMenu, FiX, FiSkipForward, FiSkipBack,
  FiMaximize, FiMinimize, FiBookOpen, FiClock, FiCheckCircle,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

const getToken = () => {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('token') || '';
};

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});

// ═════════════════════════════════════════════════════════════
// 🎬 COURSE PLAYER PAGE
// ═════════════════════════════════════════════════════════════
export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const router = useRouter();

  // ── State ──────────────────────────────────────────────────
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [allLessons, setAllLessons] = useState({}); // { moduleId: lessons[] }
  const [flatLessons, setFlatLessons] = useState([]); // all lessons in order
  const [activeLesson, setActiveLesson] = useState(null);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [progress, setProgress] = useState([]); // lesson progress array
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedModules, setExpandedModules] = useState({});
  const [overallProgress, setOverallProgress] = useState(0);
  const videoRef = useRef(null);

  // ── Fetch course data ─────────────────────────────────────
  useEffect(() => {
    if (!courseId) return;
    const fetchAll = async () => {
      try {
        setLoading(true);

        // Fetch course info
        const courseRes = await fetch(`${API}/courses/${courseId}`);
        const courseData = await courseRes.json();
        setCourse(courseData.data || courseData);

        // Fetch modules
        const modRes = await fetch(`${API}/modules/course/${courseId}`);
        const modData = await modRes.json();
        const mods = modData.data || [];
        setModules(mods);

        // Expand first module by default
        if (mods.length > 0) {
          setExpandedModules({ [mods[0]._id]: true });
        }

        // Fetch lessons for all modules
        const lessonsMap = {};
        const flat = [];
        for (const mod of mods) {
          const lesRes = await fetch(`${API}/lessons/module/${mod._id}`);
          const lesData = await lesRes.json();
          const lessons = (lesData.data || []).filter(l => !l.isDeleted);
          lessonsMap[mod._id] = lessons;
          lessons.forEach(l => flat.push({ ...l, moduleName: mod.title, moduleOrder: mod.order }));
        }
        setAllLessons(lessonsMap);
        setFlatLessons(flat);

        // Set first lesson as active
        if (flat.length > 0) {
          setActiveLesson(flat[0]);
          setActiveLessonIndex(0);
        }

        // Fetch student progress
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.id) {
          try {
            const progRes = await fetch(`${API}/lessons/progress/${courseId}/${user.id}`, {
              headers: authHeaders(),
            });
            const progData = await progRes.json();
            if (progData.data) {
              setProgress(progData.data.progress || []);
              setOverallProgress(progData.data.overallPercent || 0);
            }
          } catch (e) {
            console.log('Progress fetch skipped');
          }
        }
      } catch (err) {
        console.error('Failed to load course:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [courseId]);

  // ── Select lesson ─────────────────────────────────────────
  const selectLesson = (lesson, index) => {
    setActiveLesson(lesson);
    setActiveLessonIndex(index);
    // Expand the module containing this lesson
    setExpandedModules(prev => ({ ...prev, [lesson.moduleId]: true }));
    // Scroll video to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Next / Previous ────────────────────────────────────────
  const goNext = () => {
    if (activeLessonIndex < flatLessons.length - 1) {
      selectLesson(flatLessons[activeLessonIndex + 1], activeLessonIndex + 1);
    }
  };

  const goPrev = () => {
    if (activeLessonIndex > 0) {
      selectLesson(flatLessons[activeLessonIndex - 1], activeLessonIndex - 1);
    }
  };

  // ── Update progress ────────────────────────────────────────
  const updateProgress = async (watchedPercent) => {
    if (!activeLesson) return;
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) return;

    try {
      await fetch(`${API}/lessons/${activeLesson._id}/progress`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          studentId: user.id,
          courseId,
          watchedPercent,
          lastPosition: videoRef.current?.currentTime || 0,
        }),
      });

      // Update local progress
      setProgress(prev => {
        const existing = prev.findIndex(p => p.lessonId === activeLesson._id);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = { ...updated[existing], watchedPercent, isCompleted: watchedPercent >= 90 };
          return updated;
        }
        return [...prev, { lessonId: activeLesson._id, watchedPercent, isCompleted: watchedPercent >= 90 }];
      });
    } catch (e) {
      console.error('Progress update failed');
    }
  };

  // ── Video time update (auto progress) ──────────────────────
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const percent = Math.round((video.currentTime / video.duration) * 100);
    // Update at 25%, 50%, 75%, 90%
    if (percent === 25 || percent === 50 || percent === 75 || percent >= 90) {
      updateProgress(percent);
    }
  };

  // ── Check if lesson completed ──────────────────────────────
  const isLessonCompleted = (lessonId) => {
    return progress.some(p => p.lessonId === lessonId && p.isCompleted);
  };

  // ── Toggle module expand ───────────────────────────────────
  const toggleModule = (moduleId) => {
    setExpandedModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  // ── Lesson type icon ───────────────────────────────────────
  const getLessonIcon = (type) => {
    switch (type) {
      case 'video': return <FiVideo size={14} />;
      case 'text': return <FiFileText size={14} />;
      case 'quiz': return <FiCheck size={14} />;
      case 'assignment': return <FiEdit2 size={14} />;
      default: return <FiPlay size={14} />;
    }
  };

  // ── Loading ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <FiLoader className="animate-spin text-[#41bfb8] mx-auto mb-4" size={40} />
          <p className="text-slate-400 font-medium">Loading course player...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 text-lg mb-4">Course not found</p>
          <Link href="/dashboard/user/courses" className="text-[#41bfb8] hover:underline">← Back to courses</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* ── Top Bar ──────────────────────────────────────────── */}
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center gap-4 flex-shrink-0 z-30">
        <button
          onClick={() => router.back()}
          className="text-slate-400 hover:text-white transition p-1"
        >
          <FiArrowLeft size={20} />
        </button>

        <div className="flex-1 min-w-0">
          <h1 className="text-white font-bold text-sm truncate">{course.title}</h1>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-slate-400 text-xs">{flatLessons.length} lessons</span>
            <div className="flex items-center gap-1.5">
              <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#41bfb8] to-[#38a89d] rounded-full transition-all duration-500"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
              <span className="text-[#41bfb8] text-xs font-bold">{overallProgress}%</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden text-slate-400 hover:text-white transition p-2"
        >
          {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </header>

      {/* ── Main Content ─────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Video / Content Area ────────────────────────────── */}
        <div className={`flex-1 flex flex-col overflow-y-auto transition-all ${sidebarOpen ? 'lg:mr-[380px]' : ''}`}>
          {/* Video Player */}
          {activeLesson?.type === 'video' && activeLesson?.videoUrl ? (
            <div className="bg-black w-full aspect-video relative group">
              <video
                ref={videoRef}
                key={activeLesson._id}
                src={activeLesson.videoUrl}
                className="w-full h-full"
                controls
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => updateProgress(100)}
              />
            </div>
          ) : activeLesson?.type === 'video' && !activeLesson?.videoUrl ? (
            <div className="bg-slate-800 w-full aspect-video flex items-center justify-center">
              <div className="text-center">
                <FiVideo className="text-slate-600 mx-auto mb-3" size={50} />
                <p className="text-slate-400 font-medium">Video coming soon</p>
                <p className="text-slate-500 text-sm mt-1">This lesson&apos;s video hasn&apos;t been uploaded yet</p>
              </div>
            </div>
          ) : activeLesson?.type === 'text' ? (
            <div className="bg-slate-800 w-full min-h-[300px] p-8">
              <div className="max-w-3xl mx-auto prose prose-invert">
                <div className="bg-slate-700/50 rounded-2xl p-8 border border-slate-600">
                  <div className="flex items-center gap-2 mb-4">
                    <FiFileText className="text-green-400" size={20} />
                    <span className="text-green-400 text-xs font-bold uppercase">Text Lesson</span>
                  </div>
                  <div className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {activeLesson.textContent || 'No content yet.'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800 w-full aspect-video flex items-center justify-center">
              <p className="text-slate-500">Select a lesson to start learning</p>
            </div>
          )}

          {/* Lesson Info */}
          {activeLesson && (
            <div className="p-6 bg-slate-800 border-t border-slate-700">
              <div className="max-w-4xl">
                {/* Title & Nav */}
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[#41bfb8] text-xs font-bold uppercase">{activeLesson.moduleName}</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400 text-xs uppercase">{activeLesson.type}</span>
                      {activeLesson.isFree && (
                        <span className="bg-green-500/20 text-green-400 text-[10px] font-bold px-2 py-0.5 rounded-full">FREE</span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-white">{activeLesson.title}</h2>
                    {activeLesson.titleBn && (
                      <p className="text-slate-400 text-sm mt-0.5">{activeLesson.titleBn}</p>
                    )}
                  </div>

                  {/* Nav Buttons */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={goPrev}
                      disabled={activeLessonIndex === 0}
                      className="p-2.5 rounded-xl bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                      <FiSkipBack size={16} />
                    </button>
                    <button
                      onClick={goNext}
                      disabled={activeLessonIndex === flatLessons.length - 1}
                      className="p-2.5 rounded-xl bg-[#41bfb8] text-white hover:bg-[#38a89d] disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center gap-1.5"
                    >
                      <span className="text-xs font-bold hidden sm:inline">Next</span>
                      <FiSkipForward size={16} />
                    </button>
                  </div>
                </div>

                {/* Description */}
                {activeLesson.description && (
                  <p className="text-slate-400 text-sm leading-relaxed mb-4">{activeLesson.description}</p>
                )}

                {/* Materials */}
                {activeLesson.materials?.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-slate-300 text-xs font-bold uppercase mb-2 flex items-center gap-1.5">
                      <FiDownload size={14} /> Lesson Materials
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {activeLesson.materials.map((mat, idx) => (
                        <a
                          key={idx}
                          href={mat.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs text-slate-300 hover:text-white transition"
                        >
                          <FiDownload size={12} />
                          <span>{mat.title}</span>
                          <span className="text-slate-500 uppercase">{mat.fileType}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Sidebar (Course Content) ────────────────────────── */}
        <aside
          className={`fixed right-0 top-[57px] bottom-0 w-[380px] bg-slate-800 border-l border-slate-700 flex flex-col z-20 transition-transform
            ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}
            max-lg:w-full`}
        >
          {/* Sidebar Header */}
          <div className="px-5 py-4 border-b border-slate-700 flex-shrink-0">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                <FiBookOpen className="text-[#41bfb8]" />
                Course Content
              </h3>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-slate-400 hover:text-white p-1"
              >
                <FiX size={18} />
              </button>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#41bfb8] to-[#38a89d] rounded-full transition-all"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
              <span className="text-xs text-slate-400">{overallProgress}% complete</span>
            </div>
          </div>

          {/* Modules List */}
          <div className="flex-1 overflow-y-auto">
            {modules.map((mod, modIdx) => {
              const lessons = allLessons[mod._id] || [];
              const completedInModule = lessons.filter(l => isLessonCompleted(l._id)).length;

              return (
                <div key={mod._id} className="border-b border-slate-700/50">
                  {/* Module Header */}
                  <button
                    onClick={() => toggleModule(mod._id)}
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-slate-700/50 transition text-left"
                  >
                    <div className="w-7 h-7 bg-slate-700 rounded-lg flex items-center justify-center text-xs font-bold text-[#41bfb8] flex-shrink-0">
                      {modIdx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{mod.title}</p>
                      <p className="text-slate-500 text-[11px]">
                        {completedInModule}/{lessons.length} lessons
                      </p>
                    </div>
                    {expandedModules[mod._id]
                      ? <FiChevronDown className="text-slate-500 flex-shrink-0" size={16} />
                      : <FiChevronRight className="text-slate-500 flex-shrink-0" size={16} />
                    }
                  </button>

                  {/* Lessons */}
                  {expandedModules[mod._id] && (
                    <div className="bg-slate-900/30">
                      {lessons.map((lesson) => {
                        const globalIdx = flatLessons.findIndex(l => l._id === lesson._id);
                        const isActive = activeLesson?._id === lesson._id;
                        const completed = isLessonCompleted(lesson._id);

                        return (
                          <button
                            key={lesson._id}
                            onClick={() => selectLesson({ ...lesson, moduleName: mod.title }, globalIdx)}
                            className={`w-full flex items-center gap-3 px-5 py-2.5 text-left transition
                              ${isActive
                                ? 'bg-[#41bfb8]/10 border-l-2 border-[#41bfb8]'
                                : 'hover:bg-slate-700/30 border-l-2 border-transparent'
                              }`}
                          >
                            {/* Status */}
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${completed
                              ? 'bg-green-500/20 text-green-400'
                              : isActive
                                ? 'bg-[#41bfb8]/20 text-[#41bfb8]'
                                : 'bg-slate-700 text-slate-500'
                              }`}>
                              {completed
                                ? <FiCheckCircle size={12} />
                                : isActive
                                  ? <FiPlay size={10} />
                                  : getLessonIcon(lesson.type)
                              }
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs truncate ${isActive ? 'text-[#41bfb8] font-semibold' : completed ? 'text-slate-400' : 'text-slate-300'}`}>
                                {lesson.title}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-slate-500 uppercase">{lesson.type}</span>
                                {lesson.videoDuration && (
                                  <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                                    <FiClock size={8} /> {Math.round(lesson.videoDuration / 60)}m
                                  </span>
                                )}
                                {lesson.isFree && (
                                  <span className="text-[9px] font-bold text-green-500">FREE</span>
                                )}
                              </div>
                            </div>

                            {/* Lock */}
                            {lesson.isLocked && !lesson.isFree && (
                              <FiLock className="text-slate-600 flex-shrink-0" size={12} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {modules.length === 0 && (
              <div className="p-8 text-center">
                <FiBookOpen className="text-slate-600 mx-auto mb-3" size={30} />
                <p className="text-slate-500 text-sm">No content available yet</p>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 lg:hidden z-10" onClick={() => setSidebarOpen(false)} />
        )}
      </div>
    </div>
  );
}
