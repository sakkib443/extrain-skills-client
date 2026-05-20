'use client';

import React, { useState, useEffect } from 'react';
import {
  FiLoader, FiFolder, FiChevronDown, FiChevronRight,
  FiVideo, FiFileText, FiDownload, FiLink, FiCalendar,
  FiClock, FiUser, FiSearch, FiFilter, FiBook,
  FiX, FiMaximize2, FiMinimize2, FiPlay, FiEye,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

/* ─── URL helpers for inline embedding ─── */

// Convert Google Drive share links to embeddable preview URL
const getDriveEmbedUrl = (url) => {
  // Format: https://drive.google.com/file/d/FILE_ID/view → embed
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
  // Format: https://drive.google.com/open?id=FILE_ID
  const match2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match2) return `https://drive.google.com/file/d/${match2[1]}/preview`;
  return null;
};

// Convert YouTube links to embeddable URL
const getYouTubeEmbedUrl = (url) => {
  let videoId = null;
  // youtube.com/watch?v=ID
  const match1 = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (match1) videoId = match1[1];
  // youtu.be/ID
  const match2 = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (match2) videoId = match2[1];
  // youtube.com/embed/ID
  const match3 = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (match3) videoId = match3[1];
  if (videoId) return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`;
  return null;
};

// Determine content type from URL
const getContentType = (url) => {
  if (!url) return 'unknown';
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('drive.google.com')) return 'gdrive';
  if (lower.endsWith('.pdf') || lower.includes('.pdf?')) return 'pdf';
  if (lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.ogg')) return 'video';
  if (lower.endsWith('.mp3') || lower.endsWith('.wav')) return 'audio';
  if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.gif') || lower.endsWith('.webp') || lower.endsWith('.svg')) return 'image';
  if (lower.includes('cloudinary') && (lower.includes('/video/') || lower.includes('.mp4'))) return 'video';
  if (lower.includes('cloudinary') && lower.includes('.pdf')) return 'pdf';
  if (lower.includes('vimeo.com')) return 'vimeo';
  return 'link';
};

// Get embeddable URL for any content
const getEmbedUrl = (url) => {
  const type = getContentType(url);
  if (type === 'youtube') return getYouTubeEmbedUrl(url);
  if (type === 'gdrive') return getDriveEmbedUrl(url);
  if (type === 'vimeo') {
    const match = url.match(/vimeo\.com\/(\d+)/);
    if (match) return `https://player.vimeo.com/video/${match[1]}`;
  }
  return url;
};


export default function CourseMaterialsPage() {
  const [loading, setLoading] = useState(true);
  const [courseGroups, setCourseGroups] = useState([]);
  const [expandedCourses, setExpandedCourses] = useState({});
  const [expandedClasses, setExpandedClasses] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  // Inline viewer state
  const [viewer, setViewer] = useState(null); // { url, title, type }
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => { loadMaterials(); }, []);

  const loadMaterials = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';

      // Get enrolled batches
      const enrollRes = await fetch(`${API}/enrollments/my-enrollments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const enrollData = await enrollRes.json();
      const enrollments = enrollData.data || [];

      // Only active enrollments with a batch
      const activeEnrollments = enrollments.filter(e =>
        e.batchId && (e.status === 'active' || e.status === 'completed')
      );

      // Build a batch-keyed group from enrollments — always show every enrolled batch,
      // even before mentor publishes any class material.
      const batchGroups = {};
      activeEnrollments.forEach(enr => {
        const b = typeof enr.batchId === 'object' ? enr.batchId : null;
        const c = typeof enr.courseId === 'object' ? enr.courseId : null;
        const bId = b?._id || (typeof enr.batchId === 'string' ? enr.batchId : null);
        if (!bId) return;
        const mentor = b && typeof b.mentorId === 'object' ? b.mentorId : null;
        batchGroups[bId] = {
          batchObjectId: bId,
          batchCode: b?.id || '—',
          batchName: b?.name || '',
          courseId: c?._id || '',
          courseTitle: c?.title || 'Course',
          courseImage: c?.image || '',
          courseType: c?.type || '',
          classDays: b?.classDays || [],
          classTime: b?.classTime || '',
          startDate: b?.startDate,
          endDate: b?.endDate,
          mentorName: mentor?.name || '',
          mentorImage: mentor?.image || '',
          classes: [],
        };
      });

      const batchIds = Object.keys(batchGroups);

      if (batchIds.length > 0) {
        // Fetch class materials for these batches
        const classRes = await fetch(
          `${API}/classes/student/schedule?batchIds=${batchIds.join(',')}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const classData = await classRes.json();
        const allClasses = classData.success ? classData.data || [] : [];

        // Bucket classes into their batch group
        allClasses.forEach(cls => {
          const cBatchId = typeof cls.batchId === 'object' ? cls.batchId?._id : cls.batchId;
          if (cBatchId && batchGroups[cBatchId]) {
            batchGroups[cBatchId].classes.push(cls);
          }
        });

        // Sort classes by date (newest first)
        Object.values(batchGroups).forEach(group => {
          group.classes.sort((a, b) => new Date(b.date) - new Date(a.date));
        });
      }

      const groups = Object.values(batchGroups);
      setCourseGroups(groups);

      // Expand first batch by default
      if (groups.length > 0) {
        setExpandedCourses({ [groups[0].batchObjectId]: true });
      }
    } catch (err) {
      console.error('Error loading materials:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCourse = (courseId) => {
    setExpandedCourses(prev => ({ ...prev, [courseId]: !prev[courseId] }));
  };

  const toggleClass = (classId) => {
    setExpandedClasses(prev => ({ ...prev, [classId]: !prev[classId] }));
  };

  // Open inline viewer — NO new tab!
  const openViewer = (url, title) => {
    const type = getContentType(url);
    setViewer({ url, title, type });
    setIsFullscreen(false);
  };

  const closeViewer = () => {
    setViewer(null);
    setIsFullscreen(false);
  };

  const getFileIcon = (url) => {
    if (!url) return <FiLink size={14} />;
    const type = getContentType(url);
    if (type === 'pdf') return <FiFileText size={14} className="text-red-500" />;
    if (['youtube','gdrive','video','vimeo'].includes(type)) return <FiVideo size={14} className="text-blue-500" />;
    if (type === 'image') return <FiEye size={14} className="text-emerald-500" />;
    if (type === 'audio') return <FiPlay size={14} className="text-purple-500" />;
    return <FiFileText size={14} className="text-slate-500" />;
  };

  const getFileType = (url) => {
    if (!url) return 'Link';
    const type = getContentType(url);
    const typeMap = { youtube: 'YouTube Video', gdrive: 'Google Drive', pdf: 'PDF', video: 'Video', vimeo: 'Vimeo Video', image: 'Image', audio: 'Audio', link: 'Link' };
    return typeMap[type] || 'File';
  };

  const getActionLabel = (url) => {
    const type = getContentType(url);
    if (['youtube','gdrive','video','vimeo'].includes(type)) return '▶ Watch';
    if (type === 'pdf') return '📄 View';
    if (type === 'image') return '🖼️ View';
    if (type === 'audio') return '🎵 Listen';
    return '👁️ Preview';
  };

  // Filter classes based on search
  const filterClasses = (classes) => {
    if (!searchTerm) return classes;
    const term = searchTerm.toLowerCase();
    return classes.filter(cls =>
      cls.title?.toLowerCase().includes(term) ||
      cls.topic?.toLowerCase().includes(term) ||
      cls.materials?.some(m => m.title?.toLowerCase().includes(term))
    );
  };

  // Normalize recordings (back-compat with legacy single recordingUrl)
  const getRecordings = (cls) => {
    if (Array.isArray(cls?.recordings) && cls.recordings.length > 0) return cls.recordings;
    if (cls?.recordingUrl) return [{ title: 'Recording', url: cls.recordingUrl }];
    return [];
  };

  // Count total materials for a course
  const countMaterials = (classes) => {
    let count = 0;
    classes.forEach(cls => {
      count += getRecordings(cls).length;
      if (cls.materials?.length) count += cls.materials.length;
    });
    return count;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <FiLoader className="animate-spin text-teal-500 mx-auto mb-3" size={28} />
          <p className="text-sm text-slate-400">Loading course materials...</p>
        </div>
      </div>
    );
  }

  /* ═══ Inline Viewer Component ═══ */
  const renderViewer = () => {
    if (!viewer) return null;

    const { url, title, type } = viewer;
    const embedUrl = getEmbedUrl(url);

    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        onClick={(e) => { if (e.target === e.currentTarget) closeViewer(); }}>
        <div className={`bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${
          isFullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-5xl max-h-[90vh]'
        }`}>
          {/* Viewer Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-white flex-shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                ['youtube','gdrive','video','vimeo'].includes(type)
                  ? 'bg-blue-50' : type === 'pdf' ? 'bg-red-50' : 'bg-slate-50'
              }`}>
                {['youtube','gdrive','video','vimeo'].includes(type)
                  ? <FiVideo size={16} className="text-blue-500" />
                  : type === 'pdf' ? <FiFileText size={16} className="text-red-500" />
                  : type === 'image' ? <FiEye size={16} className="text-emerald-500" />
                  : <FiFileText size={16} className="text-slate-500" />
                }
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-800 truncate">{title}</h3>
                <p className="text-[11px] text-slate-400">{getFileType(url)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Download link — only for non-embeddable */}
              <a href={url} download target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition"
                onClick={(e) => e.stopPropagation()}>
                <FiDownload size={13} /> Download
              </a>
              {/* Fullscreen toggle */}
              <button onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-400 hover:text-slate-600">
                {isFullscreen ? <FiMinimize2 size={16} /> : <FiMaximize2 size={16} />}
              </button>
              {/* Close */}
              <button onClick={closeViewer}
                className="p-2 hover:bg-rose-50 rounded-lg transition text-slate-400 hover:text-rose-500">
                <FiX size={18} />
              </button>
            </div>
          </div>

          {/* Viewer Content */}
          <div className="flex-1 bg-slate-900 relative overflow-hidden" style={{ minHeight: isFullscreen ? 'calc(100vh - 60px)' : '65vh' }}>
            {/* YouTube / Vimeo / Google Drive — iframe */}
            {['youtube', 'gdrive', 'vimeo'].includes(type) && (
              <iframe
                src={embedUrl}
                className="w-full h-full absolute inset-0"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                title={title}
              />
            )}

            {/* Direct Video (mp4, webm) */}
            {type === 'video' && (
              <video
                src={url}
                controls
                autoPlay
                className="w-full h-full absolute inset-0 object-contain bg-black"
                title={title}
              >
                Your browser does not support the video tag.
              </video>
            )}

            {/* PDF — iframe viewer */}
            {type === 'pdf' && (
              <iframe
                src={url}
                className="w-full h-full absolute inset-0 bg-white"
                frameBorder="0"
                title={title}
              />
            )}

            {/* Image */}
            {type === 'image' && (
              <div className="w-full h-full flex items-center justify-center p-4">
                <img src={url} alt={title} className="max-w-full max-h-full object-contain rounded-lg" />
              </div>
            )}

            {/* Audio */}
            {type === 'audio' && (
              <div className="w-full h-full flex flex-col items-center justify-center gap-6 p-8">
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-xl">
                  <FiPlay size={40} className="text-white ml-1" />
                </div>
                <p className="text-white/80 text-sm font-medium">{title}</p>
                <audio src={url} controls autoPlay className="w-full max-w-lg">
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}

            {/* Unknown / Link — iframe attempt with fallback message  */}
            {type === 'link' && (
              <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8">
                <div className="w-20 h-20 rounded-2xl bg-slate-700 flex items-center justify-center">
                  <FiLink size={32} className="text-slate-400" />
                </div>
                <p className="text-white/90 text-base font-bold">{title}</p>
                <p className="text-white/50 text-sm text-center max-w-md">
                  This content type may not support inline preview. You can try viewing it below or download it.
                </p>
                <iframe
                  src={url}
                  className="w-full flex-1 rounded-xl border border-slate-700 mt-2"
                  frameBorder="0"
                  title={title}
                  sandbox="allow-same-origin allow-scripts allow-popups"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Course Materials</h1>
          <p className="text-slate-500 text-sm mt-1">Access recordings, PDFs and resources — everything plays right here</p>
        </div>
        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Search materials..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl border border-slate-200/60 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none w-64 bg-white shadow-sm"
          />
        </div>
      </div>

      {/* No batches at all */}
      {courseGroups.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-16 text-center shadow-sm">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <FiFolder className="text-slate-300" size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-700 mb-2">No Batch Assigned Yet</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Once you are enrolled in a batch, your class materials and recordings will appear here.
          </p>
        </div>
      )}

      {/* Batch Groups */}
      <div className="space-y-4">
        {courseGroups.map(group => {
          const isExpanded = expandedCourses[group.batchObjectId];
          const filtered = filterClasses(group.classes);
          const materialCount = countMaterials(group.classes);

          return (
            <div key={group.batchObjectId} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
              {/* Batch Header - Accordion */}
              <button
                onClick={() => toggleCourse(group.batchObjectId)}
                className="w-full flex items-start gap-4 p-4 hover:bg-slate-50/50 transition-colors text-left"
              >
                {/* Course Image */}
                <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-teal-400 to-teal-600">
                  {group.courseImage && (
                    <img src={group.courseImage} alt="" className="w-full h-full object-cover" />
                  )}
                </div>

                {/* Batch + Course Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 text-[11px] font-mono font-bold border border-teal-100">
                      {group.batchCode}
                    </span>
                    {group.courseType && (
                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded-md text-[10px] font-bold uppercase">
                        {group.courseType}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm truncate mt-1">{group.courseTitle}</h3>
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500 flex-wrap">
                    {group.classDays?.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <FiCalendar size={10} className="text-blue-500" />
                        {group.classDays.map(d => d.slice(0, 3)).join(', ')}
                      </span>
                    )}
                    {group.classTime && (
                      <span className="inline-flex items-center gap-1">
                        <FiClock size={10} className="text-amber-500" />
                        {group.classTime}
                      </span>
                    )}
                    {group.mentorName && (
                      <span className="inline-flex items-center gap-1">
                        <FiUser size={10} className="text-violet-500" />
                        {group.mentorName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                    <span>{group.classes.length} {group.classes.length === 1 ? 'class' : 'classes'}</span>
                    <span>•</span>
                    <span>{materialCount} materials</span>
                  </div>
                </div>

                {/* Expand Icon */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 mt-1 ${isExpanded ? 'bg-teal-50 text-teal-600 rotate-0' : 'bg-slate-100 text-slate-400'}`}>
                  <FiChevronDown size={16} className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* Classes - Expanded */}
              {isExpanded && (
                <div className="border-t border-slate-100">
                  {group.classes.length === 0 ? (
                    <div className="p-10 text-center">
                      <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
                        <FiFolder className="text-slate-300" size={20} />
                      </div>
                      <p className="text-sm font-semibold text-slate-600">No class materials yet</p>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                        Your mentor will publish class recordings &amp; documents here after each class. Check back later.
                      </p>
                    </div>
                  ) : filtered.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="text-sm text-slate-400">No classes match your search.</p>
                    </div>
                  ) : (
                    <div className="p-4 space-y-2.5 bg-slate-50/40">
                      {filtered.map((cls, idx) => {
                        const recs = getRecordings(cls);
                        const hasMaterials = recs.length > 0 || (cls.materials && cls.materials.length > 0);
                        const hasInfo = cls.meetingLink || cls.venue || cls.notes || hasMaterials;
                        const isClassExpanded = expandedClasses[cls._id];
                        const classDate = cls.date ? new Date(cls.date) : null;
                        const materialCount = recs.length + (cls.materials?.length || 0);
                        const isCompleted = cls.status === 'completed';
                        const isOngoing = cls.status === 'ongoing';

                        return (
                          <div key={cls._id} className="bg-white rounded-xl border border-slate-200/60 overflow-hidden hover:shadow-md hover:border-teal-200 transition-all">
                            {/* Class Folder Header — like teacher's view */}
                            <button
                              onClick={() => toggleClass(cls._id)}
                              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50/60 transition cursor-pointer"
                            >
                              {/* Gradient number badge */}
                              <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0 ${
                                isCompleted ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                                : isOngoing ? 'bg-gradient-to-br from-amber-500 to-orange-600'
                                : 'bg-gradient-to-br from-blue-500 to-indigo-600'
                              }`}>
                                {String(idx + 1).padStart(2, '0')}
                              </div>

                              {/* Title + topic */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="text-sm font-bold text-slate-800 truncate">{cls.title || `Class ${idx + 1}`}</h3>
                                  {cls.status && (
                                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                      isCompleted ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                      : isOngoing ? 'bg-amber-50 text-amber-600 border border-amber-200'
                                      : 'bg-blue-50 text-blue-600 border border-blue-200'
                                    }`}>
                                      {cls.status}
                                    </span>
                                  )}
                                </div>
                                {cls.topic && (
                                  <p className="text-xs text-slate-500 truncate mt-0.5">{cls.topic}</p>
                                )}
                              </div>

                              {/* Right: date/time + badges + chevron */}
                              <div className="flex items-center gap-3 flex-shrink-0">
                                <div className="text-right hidden sm:block">
                                  <p className="text-xs font-semibold text-slate-600">
                                    {classDate ? classDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'}
                                  </p>
                                  <p className="text-[10px] text-slate-400">{cls.startTime || ''}{cls.endTime ? ` - ${cls.endTime}` : ''}</p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {cls.meetingLink && <FiLink size={12} className="text-blue-500" title="Has meeting link" />}
                                  {recs.length > 0 && (
                                    <span className="inline-flex items-center gap-0.5 text-violet-500" title={`${recs.length} recording${recs.length > 1 ? 's' : ''}`}>
                                      <FiVideo size={12} />
                                      {recs.length > 1 && <span className="text-[10px] font-bold">{recs.length}</span>}
                                    </span>
                                  )}
                                  {cls.materials?.length > 0 && (
                                    <span className="text-[10px] font-bold bg-teal-50 text-teal-600 px-1.5 py-0.5 rounded">
                                      {cls.materials.length}
                                    </span>
                                  )}
                                </div>
                                <FiChevronDown
                                  size={16}
                                  className={`text-slate-400 transition-transform duration-200 ${isClassExpanded ? 'rotate-180' : ''}`}
                                />
                              </div>
                            </button>

                            {/* Expanded Content */}
                            {isClassExpanded && (
                              <div className="border-t border-slate-100 px-4 py-3.5 bg-slate-50/40">
                                {/* Meta row */}
                                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mb-3">
                                  {classDate && (
                                    <span className="flex items-center gap-1">
                                      <FiCalendar size={11} className="text-blue-500" />
                                      {classDate.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
                                    </span>
                                  )}
                                  {(cls.startTime || cls.endTime) && (
                                    <span className="flex items-center gap-1">
                                      <FiClock size={11} className="text-amber-500" />
                                      {cls.startTime}{cls.endTime ? ` - ${cls.endTime}` : ''}
                                    </span>
                                  )}
                                  {cls.type && (
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                      cls.type === 'live' ? 'bg-red-50 text-red-600 border border-red-200'
                                      : cls.type === 'offline' ? 'bg-slate-100 text-slate-600 border border-slate-200'
                                      : 'bg-violet-50 text-violet-600 border border-violet-200'
                                    }`}>
                                      {cls.type === 'live' ? '🔴 Live' : cls.type === 'offline' ? '📍 Offline' : '📹 Recorded'}
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-2">
                                  {/* Meeting Link — this one stays external since it's a live meeting */}
                                  {cls.meetingLink && (
                                    <a
                                      href={cls.meetingLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-3 p-3 bg-white rounded-xl border border-blue-200/60 hover:border-blue-400 hover:shadow-sm transition-all group"
                                    >
                                      <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                                        <FiLink size={16} className="text-blue-500" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-slate-700 group-hover:text-blue-600 transition">
                                          {cls.meetingPlatform === 'zoom' ? 'Zoom' : cls.meetingPlatform === 'meet' ? 'Google Meet' : cls.meetingPlatform === 'teams' ? 'MS Teams' : 'Meeting'} Link
                                        </p>
                                        <p className="text-[11px] text-slate-400">Click to join class</p>
                                      </div>
                                      <FiLink size={14} className="text-slate-300 group-hover:text-blue-500 transition" />
                                    </a>
                                  )}

                                  {/* Venue */}
                                  {cls.venue && (
                                    <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200/60">
                                      <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
                                        📍
                                      </div>
                                      <div>
                                        <p className="text-sm font-semibold text-slate-700">Venue</p>
                                        <p className="text-xs text-slate-500">{cls.venue}</p>
                                      </div>
                                    </div>
                                  )}

                                  {/* ══════ Recordings — multiple ══════ */}
                                  {recs.map((rec, rIdx) => (
                                    <button
                                      key={`rec-${rIdx}`}
                                      onClick={() => openViewer(rec.url, `${cls.title || 'Class'} — ${rec.title || `Recording ${rIdx + 1}`}`)}
                                      className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border border-blue-200/60 hover:border-blue-400 hover:shadow-md transition-all group cursor-pointer text-left"
                                    >
                                      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                                        <FiPlay size={16} className="text-white ml-0.5" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-slate-700 group-hover:text-blue-600 transition truncate">
                                          {rec.title || `Class Recording ${rIdx + 1}`}
                                        </p>
                                        <p className="text-[11px] text-slate-400">{getFileType(rec.url)} • এখানেই দেখুন</p>
                                      </div>
                                      <span className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg group-hover:bg-blue-100 transition flex items-center gap-1">
                                        <FiPlay size={11} /> Watch
                                      </span>
                                    </button>
                                  ))}

                                  {/* ══════ Materials — INLINE VIEWER (no new tab) ══════ */}
                                  {cls.materials?.map((material, mIdx) => {
                                    const mType = getContentType(material.fileUrl);
                                    const isViewable = ['youtube','gdrive','video','pdf','image','audio','vimeo'].includes(mType);
                                    return (
                                      <button
                                        key={mIdx}
                                        onClick={() => openViewer(material.fileUrl, material.title || `Material ${mIdx + 1}`)}
                                        className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200/60 hover:border-teal-300 hover:shadow-md transition-all group cursor-pointer text-left"
                                      >
                                        <div className="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center flex-shrink-0 border border-slate-100 group-hover:bg-teal-50 group-hover:border-teal-200 transition">
                                          {getFileIcon(material.fileUrl)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-semibold text-slate-700 group-hover:text-teal-600 transition truncate">
                                            {material.title || `Material ${mIdx + 1}`}
                                          </p>
                                          <p className="text-[11px] text-slate-400">{getFileType(material.fileUrl)} • এখানেই দেখুন</p>
                                        </div>
                                        <span className="px-3 py-1.5 bg-slate-50 text-slate-500 text-xs font-bold rounded-lg group-hover:bg-teal-50 group-hover:text-teal-600 transition flex items-center gap-1 flex-shrink-0">
                                          {getActionLabel(material.fileUrl)}
                                        </span>
                                      </button>
                                    );
                                  })}

                                  {/* Notes */}
                                  {cls.notes && (
                                    <div className="p-3 bg-white rounded-xl border border-slate-200/60">
                                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">📝 Notes / Instructions</p>
                                      <p className="text-xs text-slate-600 whitespace-pre-wrap">{cls.notes}</p>
                                    </div>
                                  )}

                                  {/* No content message */}
                                  {!cls.meetingLink && !cls.venue && recs.length === 0 && (!cls.materials || cls.materials.length === 0) && !cls.notes && (
                                    <p className="text-xs text-slate-400 italic py-2">No materials or links added for this class yet.</p>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ═══ INLINE VIEWER MODAL ═══ */}
      {renderViewer()}
    </div>
  );
}
