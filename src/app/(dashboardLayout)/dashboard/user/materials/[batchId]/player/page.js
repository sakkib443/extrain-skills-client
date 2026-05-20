'use client';

import React, { useState, useEffect, useMemo, useRef, use } from 'react';
import Link from 'next/link';
import {
  FiArrowLeft, FiLoader, FiPlay, FiVideo, FiSkipBack,
  FiSkipForward, FiHash, FiClock, FiCalendar, FiUser,
  FiBookOpen, FiCheckCircle,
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
const getYouTubeThumbnail = (url) => {
  let id = null;
  const m1 = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (m1) id = m1[1];
  const m2 = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (m2) id = m2[1];
  const m3 = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (m3) id = m3[1];
  if (id) return `https://img.youtube.com/vi/${id}/mqdefault.jpg`;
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
const getThumbnail = (url) => {
  const t = getContentType(url);
  if (t === 'youtube') return getYouTubeThumbnail(url);
  return null;
};

const normalizeRecordings = (cls) => {
  if (Array.isArray(cls.recordings) && cls.recordings.length > 0) return cls.recordings;
  if (cls.recordingUrl) return [{ title: 'Recording', url: cls.recordingUrl }];
  return [];
};

export default function BatchRecordingsPlayer({ params }) {
  const { batchId } = use(params);
  const videoRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState(null);
  const [course, setCourse] = useState(null);
  const [mentor, setMentor] = useState(null);
  const [classes, setClasses] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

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
        const b = typeof enrollment.batchId === 'object' ? enrollment.batchId : null;
        setBatch(b);
        setCourse(typeof enrollment.courseId === 'object' ? enrollment.courseId : null);
        setMentor(b && typeof b.mentorId === 'object' ? b.mentorId : null);
      }

      const cRes = await fetch(`${API}/classes/student/schedule?batchIds=${batchId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const cData = await cRes.json();
      const all = cData.success ? cData.data || [] : [];
      all.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
      setClasses(all);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Flatten all recordings into a sequential playlist
  const playlist = useMemo(() => {
    const list = [];
    classes.forEach((cls, classIdx) => {
      const recs = normalizeRecordings(cls);
      recs.forEach((rec, recIdx) => {
        list.push({
          classId: cls._id,
          classTitle: cls.title || `Class ${classIdx + 1}`,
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
  const selectIndex = (i) => {
    setActiveIndex(i);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <FiLoader className="animate-spin text-teal-500 mx-auto mb-3" size={32} />
          <p className="text-slate-400 text-sm">Loading recordings…</p>
        </div>
      </div>
    );
  }

  if (playlist.length === 0) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <Link href={`/dashboard/user/materials/${batchId}`}
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600 transition">
          <FiArrowLeft size={14} /> Back to class folders
        </Link>
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <FiVideo className="text-slate-300" size={28} />
          </div>
          <h2 className="text-lg font-bold text-slate-700 mb-1">No recordings yet</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Your mentor hasn&apos;t uploaded any class recordings for this batch. Check back after the next class.
          </p>
        </div>
      </div>
    );
  }

  const activeType = active ? getContentType(active.url) : 'unknown';
  const embedUrl = active ? getEmbedUrl(active.url) : null;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Link href={`/dashboard/user/materials/${batchId}`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-teal-600 transition">
          <FiArrowLeft size={14} /> Back to class folders
        </Link>
        <div className="flex items-center gap-2 text-xs">
          {batch?.id && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-teal-50 text-teal-700 font-mono font-bold border border-teal-100">
              <FiHash size={10} /> {batch.id}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-bold">
            {activeIndex + 1} / {playlist.length}
          </span>
        </div>
      </div>

      {/* ── Player Card ── */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        {/* Video container */}
        <div className="bg-slate-900 w-full aspect-video relative">
          {['youtube', 'gdrive', 'vimeo'].includes(activeType) ? (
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
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-white">
              <FiPlay size={48} className="text-blue-400" />
              <audio src={active.url} controls autoPlay className="w-full max-w-md" onEnded={() => goNext()} />
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-white">
              <FiVideo size={42} className="text-slate-500" />
              <p className="font-medium">{active.title}</p>
              <a href={active.url} target="_blank" rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg bg-teal-500 text-white text-xs font-bold hover:bg-teal-600 transition">
                Open externally
              </a>
            </div>
          )}
        </div>

        {/* Info bar below video */}
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                  Class {String(active.classNumber).padStart(2, '0')}
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-xs font-semibold text-slate-500 truncate max-w-[200px]">{active.classTitle}</span>
                {active.recordingTotal > 1 && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      Part {active.recordingIndex + 1} of {active.recordingTotal}
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">{active.title}</h1>
              {active.classTopic && (
                <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{active.classTopic}</p>
              )}

              {/* Class meta */}
              <div className="flex items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 mt-3 flex-wrap">
                {active.classDate && (
                  <span className="flex items-center gap-1">
                    <FiCalendar size={11} className="text-blue-500" />
                    {new Date(active.classDate).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                )}
                {mentor?.name && (
                  <span className="flex items-center gap-1">
                    <FiUser size={11} className="text-violet-500" />
                    {mentor.name}
                  </span>
                )}
                <Link href={`/dashboard/user/materials/${batchId}/${active.classId}`}
                  className="text-teal-600 hover:text-teal-700 font-semibold transition">
                  View full class →
                </Link>
              </div>
            </div>

            {/* Prev / Next */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={goPrev}
                disabled={activeIndex === 0}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition text-xs font-bold"
              >
                <FiSkipBack size={14} />
                <span className="hidden sm:inline">Previous</span>
              </button>
              <button
                onClick={goNext}
                disabled={activeIndex === playlist.length - 1}
                className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 text-white hover:from-teal-600 hover:to-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition text-xs font-bold shadow-sm shadow-teal-500/20"
              >
                <span>Next</span>
                <FiSkipForward size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Course / Batch context strip ── */}
      <div className="bg-gradient-to-r from-teal-50/40 to-emerald-50/30 rounded-xl border border-teal-100/60 p-4 flex items-center gap-4 flex-wrap">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-sm flex-shrink-0">
          <FiBookOpen size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-teal-700 uppercase tracking-wider">Course</p>
          <p className="text-sm font-bold text-slate-800 truncate">{course?.title || 'Course'}</p>
        </div>
        {batch?.classTime && (
          <div className="hidden sm:block text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Class Time</p>
            <p className="text-xs font-bold text-slate-700">{batch.classTime}</p>
          </div>
        )}
        {batch?.classDays?.length > 0 && (
          <div className="hidden md:block text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Class Days</p>
            <p className="text-xs font-bold text-slate-700">{batch.classDays.map(d => d.slice(0, 3)).join(', ')}</p>
          </div>
        )}
      </div>

      {/* ── Up Next / Playlist ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FiVideo className="text-blue-500" size={15} />
            All Recordings
            <span className="text-xs text-slate-400 font-medium">({playlist.length})</span>
          </h2>
          <p className="text-[11px] text-slate-400">{classes.length} classes</p>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {playlist.map((item, i) => {
            const isActive = i === activeIndex;
            const isWatched = i < activeIndex;
            const thumb = getThumbnail(item.url);
            return (
              <button
                key={`${item.classId}-${item.recordingIndex}`}
                onClick={() => selectIndex(i)}
                className={`group flex items-center gap-3 p-3 rounded-xl border text-left transition ${
                  isActive
                    ? 'bg-teal-50/70 border-teal-300 shadow-sm ring-2 ring-teal-400/20'
                    : 'bg-white border-slate-200/60 hover:border-teal-300 hover:bg-teal-50/30 hover:shadow-sm'
                }`}
              >
                {/* Thumbnail */}
                <div className={`relative w-24 h-14 rounded-lg overflow-hidden flex-shrink-0 ${
                  isActive ? 'ring-2 ring-teal-400 ring-offset-1' : ''
                }`}>
                  {thumb ? (
                    <img src={thumb} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${
                      isActive ? 'from-teal-500 to-emerald-600' : 'from-slate-400 to-slate-600'
                    }`} />
                  )}
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    {isActive ? (
                      <div className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center shadow-md">
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
                      </div>
                    ) : (
                      <FiPlay size={18} className="text-white opacity-90 ml-0.5" />
                    )}
                  </div>
                  {isWatched && !isActive && (
                    <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shadow">
                      <FiCheckCircle size={11} className="text-white" />
                    </div>
                  )}
                  {/* Class number badge */}
                  <span className="absolute bottom-1 left-1 text-[9px] font-bold bg-black/60 text-white px-1.5 py-0.5 rounded">
                    {String(item.classNumber).padStart(2, '0')}
                    {item.recordingTotal > 1 && `.${item.recordingIndex + 1}`}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className={`text-[10px] font-bold uppercase tracking-wider truncate ${
                    isActive ? 'text-teal-700' : 'text-slate-400'
                  }`}>
                    {item.classTitle}
                  </p>
                  <p className={`text-sm font-semibold truncate mt-0.5 ${
                    isActive ? 'text-slate-900' : 'text-slate-700 group-hover:text-teal-700'
                  }`}>
                    {item.title}
                  </p>
                  {item.classDate && (
                    <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                      <FiCalendar size={9} />
                      {new Date(item.classDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
