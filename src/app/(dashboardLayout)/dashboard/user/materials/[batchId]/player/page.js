'use client';

import React, { useState, useEffect, useMemo, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FiArrowLeft, FiLoader, FiPlay, FiVideo, FiChevronDown,
  FiSkipBack, FiSkipForward, FiMenu, FiX, FiCheck, FiHash,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

/* ─── URL helpers ─── */
const getDriveEmbedUrl = (url) => {
  const m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
  const m2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m2) return `https://drive.google.com/file/d/${m2[1]}/preview`;
  return null;
};
const getYouTubeEmbedUrl = (url) => {
  let id = null;
  const m1 = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (m1) id = m1[1];
  const m2 = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (m2) id = m2[1];
  const m3 = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (m3) id = m3[1];
  if (id) return `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&autoplay=1`;
  return null;
};
const getContentType = (url) => {
  if (!url) return 'unknown';
  const l = url.toLowerCase();
  if (l.includes('youtube.com') || l.includes('youtu.be')) return 'youtube';
  if (l.includes('drive.google.com')) return 'gdrive';
  if (l.endsWith('.mp4') || l.endsWith('.webm') || l.endsWith('.ogg')) return 'video';
  if (l.endsWith('.mp3') || l.endsWith('.wav')) return 'audio';
  if (l.includes('cloudinary') && (l.includes('/video/') || l.includes('.mp4'))) return 'video';
  if (l.includes('vimeo.com')) return 'vimeo';
  return 'link';
};
const getEmbedUrl = (url) => {
  const t = getContentType(url);
  if (t === 'youtube') return getYouTubeEmbedUrl(url);
  if (t === 'gdrive') return getDriveEmbedUrl(url);
  if (t === 'vimeo') {
    const m = url.match(/vimeo\.com\/(\d+)/);
    if (m) return `https://player.vimeo.com/video/${m[1]}?autoplay=1`;
  }
  return url;
};

const normalizeRecordings = (cls) => {
  if (Array.isArray(cls.recordings) && cls.recordings.length > 0) return cls.recordings;
  if (cls.recordingUrl) return [{ title: 'Recording', url: cls.recordingUrl }];
  return [];
};

export default function BatchRecordingsPlayer({ params }) {
  const { batchId } = use(params);
  const router = useRouter();
  const videoRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState(null);
  const [course, setCourse] = useState(null);
  const [classes, setClasses] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedClasses, setExpandedClasses] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { load(); }, [batchId]);

  const load = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';

      const enrollRes = await fetch(`${API}/enrollments/my-enrollments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const enrollData = await enrollRes.json();
      const enrollment = (enrollData.data || []).find(e => {
        const id = typeof e.batchId === 'object' ? e.batchId?._id : e.batchId;
        return id === batchId;
      });
      if (enrollment) {
        setBatch(typeof enrollment.batchId === 'object' ? enrollment.batchId : null);
        setCourse(typeof enrollment.courseId === 'object' ? enrollment.courseId : null);
      }

      const cRes = await fetch(`${API}/classes/student/schedule?batchIds=${batchId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const cData = await cRes.json();
      const all = cData.success ? cData.data || [] : [];
      all.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
      setClasses(all);

      // Expand all classes by default
      const exp = {};
      all.forEach(c => { exp[c._id] = true; });
      setExpandedClasses(exp);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Flatten all recordings across all classes into a sequential playlist
  const playlist = useMemo(() => {
    const list = [];
    classes.forEach((cls, classIdx) => {
      const recs = normalizeRecordings(cls);
      recs.forEach((rec, recIdx) => {
        list.push({
          classId: cls._id,
          classTitle: cls.title,
          classTopic: cls.topic,
          classDate: cls.date,
          classNumber: classIdx + 1,
          recordingIndex: recIdx,
          recordingTotal: recs.length,
          title: rec.title || `Recording ${recIdx + 1}`,
          url: rec.url,
        });
      });
    });
    return list;
  }, [classes]);

  const active = playlist[activeIndex] || null;

  const goPrev = () => activeIndex > 0 && setActiveIndex(activeIndex - 1);
  const goNext = () => activeIndex < playlist.length - 1 && setActiveIndex(activeIndex + 1);
  const selectByUrl = (url) => {
    const i = playlist.findIndex(p => p.url === url);
    if (i >= 0) setActiveIndex(i);
    if (window.innerWidth < 1024) setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleClass = (id) => setExpandedClasses(p => ({ ...p, [id]: !p[id] }));

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <FiLoader className="animate-spin text-[#41bfb8] mx-auto mb-3" size={36} />
          <p className="text-slate-400 text-sm">Loading recordings…</p>
        </div>
      </div>
    );
  }

  if (playlist.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col">
        <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center gap-3">
          <Link href={`/dashboard/user/materials/${batchId}`} className="text-slate-400 hover:text-white transition p-1">
            <FiArrowLeft size={20} />
          </Link>
          <h1 className="text-white font-bold text-sm">All Class Recordings</h1>
        </header>
        <div className="flex-1 flex items-center justify-center p-8 text-center">
          <div>
            <FiVideo className="text-slate-600 mx-auto mb-3" size={42} />
            <h2 className="text-white text-lg font-bold mb-1">No recordings yet</h2>
            <p className="text-slate-400 text-sm max-w-sm">Your mentor will publish class recordings here. Check back after each class.</p>
          </div>
        </div>
      </div>
    );
  }

  const activeType = active ? getContentType(active.url) : 'unknown';
  const embedUrl = active ? getEmbedUrl(active.url) : null;

  return (
    <div className="bg-slate-900 rounded-2xl overflow-hidden flex flex-col" style={{ minHeight: 'calc(100vh - 120px)' }}>
      {/* Top bar */}
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center gap-3 flex-shrink-0 z-30">
        <Link
          href={`/dashboard/user/materials/${batchId}`}
          className="text-slate-400 hover:text-white transition p-1"
        >
          <FiArrowLeft size={20} />
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {batch?.id && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-400 text-[10px] font-mono font-bold border border-teal-500/30">
                <FiHash size={9} /> {batch.id}
              </span>
            )}
            <h1 className="text-white font-bold text-sm truncate">{course?.title || 'Class Recordings'}</h1>
          </div>
          <p className="text-slate-400 text-[11px] mt-0.5">
            {playlist.length} recording{playlist.length > 1 ? 's' : ''} from {classes.length} class{classes.length > 1 ? 'es' : ''}
          </p>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden text-slate-400 hover:text-white transition p-2"
        >
          {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </header>

      {/* Main */}
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden relative">
        {/* Player area */}
        <div className={`flex-1 flex flex-col overflow-y-auto transition-all ${sidebarOpen ? 'hidden lg:flex' : 'flex'}`}>
          {/* Video Player */}
          <div className="bg-black w-full aspect-video relative">
            {!active ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-slate-500">Select a recording to play</p>
              </div>
            ) : ['youtube', 'gdrive', 'vimeo'].includes(activeType) ? (
              <iframe
                key={active.url}
                src={embedUrl}
                className="w-full h-full absolute inset-0"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                title={active.title}
              />
            ) : activeType === 'video' ? (
              <video
                ref={videoRef}
                key={active.url}
                src={active.url}
                className="w-full h-full"
                controls
                autoPlay
                onEnded={() => goNext()}
              />
            ) : activeType === 'audio' ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8">
                <FiPlay size={48} className="text-blue-400" />
                <audio src={active.url} controls autoPlay className="w-full max-w-md" onEnded={() => goNext()} />
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8">
                <FiVideo className="text-slate-600" size={42} />
                <p className="text-slate-300 font-medium">{active.title}</p>
                <a href={active.url} target="_blank" rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-[#41bfb8] text-white text-xs font-bold hover:bg-[#38a89d] transition">
                  Open externally
                </a>
              </div>
            )}
          </div>

          {/* Info + navigation */}
          {active && (
            <div className="p-6 bg-slate-800 border-t border-slate-700">
              <div className="max-w-4xl">
                <div className="flex items-start justify-between gap-4 mb-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-[#41bfb8] text-xs font-bold uppercase">
                        Class {String(active.classNumber).padStart(2, '0')} • {active.classTitle}
                      </span>
                      {active.recordingTotal > 1 && (
                        <span className="text-[10px] font-bold uppercase bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">
                          Part {active.recordingIndex + 1} of {active.recordingTotal}
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-white">{active.title}</h2>
                    {active.classTopic && (
                      <p className="text-slate-400 text-sm mt-1">{active.classTopic}</p>
                    )}
                  </div>

                  {/* Prev / next */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={goPrev}
                      disabled={activeIndex === 0}
                      className="p-2.5 rounded-xl bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                      <FiSkipBack size={16} />
                    </button>
                    <button
                      onClick={goNext}
                      disabled={activeIndex === playlist.length - 1}
                      className="p-2.5 rounded-xl bg-[#41bfb8] text-white hover:bg-[#38a89d] disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center gap-1.5"
                    >
                      <span className="text-xs font-bold hidden sm:inline">Next</span>
                      <FiSkipForward size={16} />
                    </button>
                  </div>
                </div>

                {/* Class meta */}
                <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap mt-3">
                  {active.classDate && (
                    <span>{new Date(active.classDate).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-300 font-bold">
                    Recording {activeIndex + 1} / {playlist.length}
                  </span>
                  <Link
                    href={`/dashboard/user/materials/${batchId}/${active.classId}`}
                    className="text-[#41bfb8] hover:text-[#5dd4cd] transition font-semibold"
                  >
                    View full class →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar — class list with recordings */}
        <aside className={`bg-slate-800 lg:border-l border-slate-700 overflow-y-auto transition-all w-full lg:w-[380px] flex-shrink-0 ${
          sidebarOpen ? 'flex flex-col' : 'hidden lg:flex lg:flex-col'
        }`}
        style={{ maxHeight: 'calc(100vh - 120px)' }}
        >
          <div className="p-4 border-b border-slate-700 sticky top-0 bg-slate-800 z-10">
            <h3 className="text-white font-bold text-sm">Course Content</h3>
            <p className="text-slate-400 text-[11px] mt-0.5">{classes.length} classes • {playlist.length} recordings</p>
          </div>

          <div className="p-2 space-y-1.5">
            {classes.map((cls, idx) => {
              const recs = normalizeRecordings(cls);
              const isExpanded = expandedClasses[cls._id];
              return (
                <div key={cls._id} className="bg-slate-900/40 rounded-lg overflow-hidden border border-slate-700/40">
                  {/* Class header */}
                  <button
                    onClick={() => toggleClass(cls._id)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-slate-700/30 transition"
                  >
                    <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-bold truncate">{cls.title || `Class ${idx + 1}`}</p>
                      <p className="text-slate-400 text-[10px] mt-0.5">
                        {recs.length > 0 ? `${recs.length} recording${recs.length > 1 ? 's' : ''}` : 'No recording'}
                      </p>
                    </div>
                    <FiChevronDown size={14} className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Recording list */}
                  {isExpanded && recs.length > 0 && (
                    <div className="border-t border-slate-700/40 pl-2 pr-1.5 py-1.5 space-y-0.5">
                      {recs.map((r, rIdx) => {
                        const isActive = active && active.url === r.url && active.classId === cls._id;
                        return (
                          <button
                            key={`${cls._id}-${rIdx}`}
                            onClick={() => selectByUrl(r.url)}
                            className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-left text-xs transition group ${
                              isActive
                                ? 'bg-[#41bfb8]/15 text-[#41bfb8] border border-[#41bfb8]/40'
                                : 'text-slate-300 hover:bg-slate-700/50 hover:text-white border border-transparent'
                            }`}
                          >
                            <div className={`w-6 h-6 rounded flex items-center justify-center flex-shrink-0 ${
                              isActive ? 'bg-[#41bfb8] text-white' : 'bg-slate-700 text-slate-400 group-hover:bg-slate-600'
                            }`}>
                              {isActive ? <FiPlay size={10} className="ml-0.5" /> : <FiVideo size={10} />}
                            </div>
                            <span className="flex-1 truncate font-medium">{r.title || `Recording ${rIdx + 1}`}</span>
                            {recs.length > 1 && (
                              <span className="text-[9px] text-slate-500 font-mono flex-shrink-0">
                                {rIdx + 1}/{recs.length}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {isExpanded && recs.length === 0 && (
                    <div className="border-t border-slate-700/40 px-3 py-2">
                      <p className="text-[10px] text-slate-500 italic">No recordings uploaded yet</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
