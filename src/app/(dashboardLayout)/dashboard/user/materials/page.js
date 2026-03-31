'use client';

import React, { useState, useEffect } from 'react';
import {
  FiLoader, FiFolder, FiChevronDown, FiChevronRight,
  FiVideo, FiFileText, FiDownload, FiLink, FiCalendar,
  FiClock, FiUser, FiSearch, FiFilter, FiBook,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function CourseMaterialsPage() {
  const [loading, setLoading] = useState(true);
  const [courseGroups, setCourseGroups] = useState([]);
  const [expandedCourses, setExpandedCourses] = useState({});
  const [expandedClasses, setExpandedClasses] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { loadMaterials(); }, []);

  const loadMaterials = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';

      // Get enrolled courses
      const enrollRes = await fetch(`${API}/enrollments/my-enrollments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const enrollData = await enrollRes.json();
      const enrollments = enrollData.data || [];

      // Get batch IDs
      const batchIds = enrollments
        .filter(e => e.batchId && e.status === 'active')
        .map(e => typeof e.batchId === 'object' ? e.batchId._id : e.batchId);

      if (batchIds.length === 0) {
        setCourseGroups([]);
        setLoading(false);
        return;
      }

      // Get all classes for enrolled batches
      const classRes = await fetch(`${API}/classes/student/schedule?batchIds=${batchIds.join(',')}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const classData = await classRes.json();
      const allClasses = classData.success ? classData.data || [] : [];

      // Group classes by course
      const courseMap = {};
      enrollments.forEach(enrollment => {
        const course = enrollment.courseId || {};
        if (course._id) {
          courseMap[course._id] = {
            courseId: course._id,
            courseTitle: course.title || 'Unknown Course',
            courseImage: course.image || '',
            courseType: course.type || '',
            classes: [],
          };
        }
      });

      // Assign classes to courses
      allClasses.forEach(cls => {
        const courseId = typeof cls.courseId === 'object' ? cls.courseId?._id : cls.courseId;
        const batchCourseId = typeof cls.batchId === 'object' ? cls.batchId?.courseId : null;
        const matchId = courseId || batchCourseId;

        if (matchId && courseMap[matchId]) {
          courseMap[matchId].classes.push(cls);
        } else {
          // Try to match by batch
          const enrollment = enrollments.find(e => {
            const eBatchId = typeof e.batchId === 'object' ? e.batchId._id : e.batchId;
            const clsBatchId = typeof cls.batchId === 'object' ? cls.batchId._id : cls.batchId;
            return eBatchId === clsBatchId;
          });
          if (enrollment) {
            const cId = enrollment.courseId?._id;
            if (cId && courseMap[cId]) {
              courseMap[cId].classes.push(cls);
            }
          }
        }
      });

      // Sort classes by date (newest first)
      Object.values(courseMap).forEach(group => {
        group.classes.sort((a, b) => new Date(b.date) - new Date(a.date));
      });

      const groups = Object.values(courseMap).filter(g => g.classes.length > 0);
      setCourseGroups(groups);

      // Expand first course by default
      if (groups.length > 0) {
        setExpandedCourses({ [groups[0].courseId]: true });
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

  const getFileIcon = (url) => {
    if (!url) return <FiLink size={14} />;
    const lower = url.toLowerCase();
    if (lower.includes('.pdf')) return <FiFileText size={14} className="text-red-500" />;
    if (lower.includes('.mp4') || lower.includes('video') || lower.includes('drive.google')) return <FiVideo size={14} className="text-blue-500" />;
    if (lower.includes('.doc') || lower.includes('.ppt') || lower.includes('.xls')) return <FiFileText size={14} className="text-blue-600" />;
    return <FiLink size={14} className="text-slate-500" />;
  };

  const getFileType = (url) => {
    if (!url) return 'Link';
    const lower = url.toLowerCase();
    if (lower.includes('.pdf')) return 'PDF';
    if (lower.includes('.mp4') || lower.includes('video')) return 'Video';
    if (lower.includes('.doc')) return 'DOC';
    if (lower.includes('.ppt')) return 'PPT';
    if (lower.includes('.xls')) return 'Excel';
    if (lower.includes('drive.google')) return 'Drive';
    return 'File';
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

  // Count total materials for a course
  const countMaterials = (classes) => {
    let count = 0;
    classes.forEach(cls => {
      if (cls.recordingUrl) count++;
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Course Materials</h1>
          <p className="text-slate-500 text-sm mt-1">Access recordings, PDFs and resources class-wise</p>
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

      {/* No materials */}
      {courseGroups.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-16 text-center shadow-sm">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <FiFolder className="text-slate-300" size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-700 mb-2">No Materials Available</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Course materials will appear here once your classes have recordings or documents uploaded.
          </p>
        </div>
      )}

      {/* Course Groups */}
      <div className="space-y-4">
        {courseGroups.map(group => {
          const isExpanded = expandedCourses[group.courseId];
          const filtered = filterClasses(group.classes);
          const materialCount = countMaterials(group.classes);
          const classesWithContent = group.classes.filter(c => c.recordingUrl || c.materials?.length > 0);

          return (
            <div key={group.courseId} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
              {/* Course Header - Accordion */}
              <button
                onClick={() => toggleCourse(group.courseId)}
                className="w-full flex items-center gap-4 p-4 hover:bg-slate-50/50 transition-colors text-left"
              >
                {/* Course Image */}
                <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-teal-400 to-teal-600">
                  {group.courseImage && (
                    <img src={group.courseImage} alt="" className="w-full h-full object-cover" />
                  )}
                </div>

                {/* Course Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-800 text-sm truncate">{group.courseTitle}</h3>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-400">
                    <span>{group.classes.length} classes</span>
                    <span>•</span>
                    <span>{materialCount} materials</span>
                    {group.courseType && (
                      <>
                        <span>•</span>
                        <span className="px-1.5 py-0.5 bg-teal-50 text-teal-600 rounded-md text-[10px] font-bold uppercase">
                          {group.courseType}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Expand Icon */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${isExpanded ? 'bg-teal-50 text-teal-600 rotate-0' : 'bg-slate-100 text-slate-400'}`}>
                  <FiChevronDown size={16} className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* Classes - Expanded */}
              {isExpanded && (
                <div className="border-t border-slate-100">
                  {filtered.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="text-sm text-slate-400">No classes match your search.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-50">
                      {filtered.map((cls, idx) => {
                        const hasMaterials = cls.recordingUrl || (cls.materials && cls.materials.length > 0);
                        const hasInfo = cls.meetingLink || cls.venue || cls.notes || hasMaterials;
                        const isClassExpanded = expandedClasses[cls._id];
                        const classDate = cls.date ? new Date(cls.date) : null;
                        const materialCount = (cls.recordingUrl ? 1 : 0) + (cls.materials?.length || 0);

                        return (
                          <div key={cls._id}>
                            {/* Class Row — always clickable */}
                            <button
                              onClick={() => toggleClass(cls._id)}
                              className="w-full flex items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50/80 cursor-pointer"
                            >
                              {/* Class Number */}
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${isClassExpanded ? 'bg-teal-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                                {idx + 1}
                              </div>

                              {/* Class Info */}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold truncate text-slate-700">
                                  {cls.title || `Class ${idx + 1}`}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                                  {cls.topic && <span className="truncate max-w-[200px]">{cls.topic}</span>}
                                  {classDate && (
                                    <span className="flex items-center gap-0.5 flex-shrink-0">
                                      <FiCalendar size={9} />
                                      {classDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                    </span>
                                  )}
                                  {cls.startTime && (
                                    <span className="flex items-center gap-0.5 flex-shrink-0">
                                      <FiClock size={9} />
                                      {cls.startTime}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Badge + expand */}
                              <div className="flex items-center gap-2 flex-shrink-0">
                                {materialCount > 0 && (
                                  <span className="px-2 py-0.5 bg-teal-50 text-teal-600 text-[10px] font-bold rounded-md">
                                    {materialCount} items
                                  </span>
                                )}
                                {cls.meetingLink && (
                                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-md">
                                    🔗 Link
                                  </span>
                                )}
                                <FiChevronRight
                                  size={14}
                                  className={`text-slate-300 transition-transform duration-200 ${isClassExpanded ? 'rotate-90' : ''}`}
                                />
                              </div>
                            </button>

                            {/* Expanded Content */}
                            {isClassExpanded && (
                              <div className="bg-slate-50/50 border-t border-slate-100 px-5 py-3">
                                <div className="ml-11 space-y-2">
                                  {/* Meeting Link */}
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

                                  {/* Recording */}
                                  {cls.recordingUrl && (
                                    <a
                                      href={cls.recordingUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200/60 hover:border-blue-300 hover:shadow-sm transition-all group"
                                    >
                                      <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                                        <FiVideo size={16} className="text-blue-500" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-slate-700 group-hover:text-blue-600 transition">
                                          Class Recording
                                        </p>
                                        <p className="text-[11px] text-slate-400">Video • Click to watch</p>
                                      </div>
                                      <FiDownload size={14} className="text-slate-300 group-hover:text-blue-500 transition" />
                                    </a>
                                  )}

                                  {/* Materials */}
                                  {cls.materials?.map((material, mIdx) => (
                                    <a
                                      key={mIdx}
                                      href={material.fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200/60 hover:border-teal-300 hover:shadow-sm transition-all group"
                                    >
                                      <div className="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center flex-shrink-0 border border-slate-100">
                                        {getFileIcon(material.fileUrl)}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-slate-700 group-hover:text-teal-600 transition truncate">
                                          {material.title || `Material ${mIdx + 1}`}
                                        </p>
                                        <p className="text-[11px] text-slate-400">{getFileType(material.fileUrl)} • Click to open</p>
                                      </div>
                                      <FiDownload size={14} className="text-slate-300 group-hover:text-teal-500 transition" />
                                    </a>
                                  ))}

                                  {/* Notes */}
                                  {cls.notes && (
                                    <div className="p-3 bg-white rounded-xl border border-slate-200/60">
                                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">📝 Notes / Instructions</p>
                                      <p className="text-xs text-slate-600 whitespace-pre-wrap">{cls.notes}</p>
                                    </div>
                                  )}

                                  {/* No content message */}
                                  {!cls.meetingLink && !cls.venue && !cls.recordingUrl && (!cls.materials || cls.materials.length === 0) && !cls.notes && (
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
    </div>
  );
}
