'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  FiLoader, FiFolder, FiArrowLeft, FiCalendar, FiClock,
  FiUser, FiVideo, FiFileText, FiSearch, FiHash, FiBookOpen,
  FiMapPin,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function BatchClassFoldersPage({ params }) {
  const { batchId } = use(params);
  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState(null);
  const [course, setCourse] = useState(null);
  const [mentor, setMentor] = useState(null);
  const [classes, setClasses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { load(); }, [batchId]);

  const load = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';

      // Load enrollments to find this batch
      const enrollRes = await fetch(`${API}/enrollments/my-enrollments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const enrollData = await enrollRes.json();
      const enrollments = enrollData.data || [];

      const enrollment = enrollments.find(e => {
        const eBatchId = typeof e.batchId === 'object' ? e.batchId?._id : e.batchId;
        return eBatchId === batchId;
      });

      if (enrollment) {
        const b = typeof enrollment.batchId === 'object' ? enrollment.batchId : null;
        const c = typeof enrollment.courseId === 'object' ? enrollment.courseId : null;
        const m = b && typeof b.mentorId === 'object' ? b.mentorId : null;
        setBatch(b);
        setCourse(c);
        setMentor(m);
      }

      // Load classes for this batch
      const classRes = await fetch(
        `${API}/classes/student/schedule?batchIds=${batchId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const classData = await classRes.json();
      const all = classData.success ? classData.data || [] : [];
      // Order by date ascending so Class 01 → 02 → 03
      all.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
      setClasses(all);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = classes.filter(cls => {
    if (!searchTerm) return true;
    const t = searchTerm.toLowerCase();
    return (cls.title || '').toLowerCase().includes(t)
        || (cls.topic || '').toLowerCase().includes(t);
  });

  const countContents = (cls) => {
    const recs = (cls.recordings?.length || 0) + (cls.recordings?.length ? 0 : (cls.recordingUrl ? 1 : 0));
    return { recs, mats: cls.materials?.length || 0 };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <FiLoader className="animate-spin text-teal-500" size={28} />
      </div>
    );
  }

  if (!batch && !course) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/user/materials"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600">
          <FiArrowLeft size={14} /> Back to courses
        </Link>
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FiFolder className="mx-auto text-slate-300 mb-3" size={32} />
          <h3 className="text-base font-bold text-slate-700">Batch not found</h3>
          <p className="text-sm text-slate-500 mt-1">You may not be enrolled in this batch.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Link href="/dashboard/user/materials"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600 transition">
        <FiArrowLeft size={14} /> All Courses
      </Link>

      {/* Course/Batch Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        <div className="relative h-40">
          {course?.image ? (
            <img src={course.image} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-teal-400 to-teal-600" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/95 text-teal-700 text-[11px] font-mono font-bold">
                <FiHash size={10} /> {batch?.id}
              </span>
              {course?.type && (
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/20 backdrop-blur-sm tracking-wider">
                  {course.type}
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold drop-shadow-md">{course?.title || 'Course'}</h1>
          </div>
        </div>

        {/* Schedule + Mentor strip */}
        <div className="px-5 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 bg-slate-50/40 border-t border-slate-100">
          {batch?.classDays?.length > 0 && (
            <span className="flex items-center gap-1.5">
              <FiCalendar size={12} className="text-blue-500" />
              {batch.classDays.map(d => d.slice(0, 3)).join(', ')}
            </span>
          )}
          {batch?.classTime && (
            <span className="flex items-center gap-1.5">
              <FiClock size={12} className="text-amber-500" />
              {batch.classTime}
            </span>
          )}
          {mentor?.name && (
            <span className="flex items-center gap-1.5">
              <FiUser size={12} className="text-violet-500" />
              {mentor.name}
            </span>
          )}
          {batch?.startDate && (
            <span className="flex items-center gap-1.5">
              <FiBookOpen size={12} className="text-emerald-500" />
              {new Date(batch.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              {batch?.endDate && ` → ${new Date(batch.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`}
            </span>
          )}
        </div>
      </div>

      {/* Search + count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <FiFolder className="text-teal-500" size={18} />
          Class Folders <span className="text-sm text-slate-400 font-medium">({classes.length})</span>
        </h2>
        {classes.length > 0 && (
          <div className="relative">
            <FiSearch className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search classes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-xl border border-slate-200/60 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none w-64 bg-white shadow-sm"
            />
          </div>
        )}
      </div>

      {/* Empty state */}
      {classes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-16 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
            <FiFolder className="text-slate-300" size={24} />
          </div>
          <h3 className="text-base font-bold text-slate-700">No class folders yet</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Your mentor will create class folders here. Check back after your next class.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-sm text-slate-500">No class matches your search.</p>
        </div>
      ) : (
        /* Class Folder Grid — 3-4 per row */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((cls, idx) => {
            const classDate = cls.date ? new Date(cls.date) : null;
            const isCompleted = cls.status === 'completed';
            const isOngoing = cls.status === 'ongoing';
            const { recs, mats } = countContents(cls);

            return (
              <Link
                key={cls._id}
                href={`/dashboard/user/materials/${batchId}/${cls._id}`}
                className="group relative bg-white rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-teal-300 transition-all duration-300 overflow-hidden"
              >
                {/* Top color band */}
                <div className={`h-2 ${
                  isCompleted ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                  : isOngoing ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                  : 'bg-gradient-to-r from-blue-400 to-indigo-500'
                }`} />

                <div className="p-4">
                  {/* Folder icon + number */}
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md ${
                      isCompleted ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                      : isOngoing ? 'bg-gradient-to-br from-amber-500 to-orange-600'
                      : 'bg-gradient-to-br from-blue-500 to-indigo-600'
                    }`}>
                      <FiFolder size={22} className="absolute opacity-20" />
                      <span className="relative">{String(idx + 1).padStart(2, '0')}</span>
                    </div>
                    {cls.status && (
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${
                        isCompleted ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                        : isOngoing ? 'bg-amber-50 text-amber-600 border-amber-200'
                        : 'bg-blue-50 text-blue-600 border-blue-200'
                      }`}>
                        {cls.status}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-800 text-sm leading-snug line-clamp-2 group-hover:text-teal-700 transition mb-1 min-h-[2.5rem]">
                    {cls.title || `Class ${idx + 1}`}
                  </h3>

                  {/* Topic */}
                  {cls.topic && (
                    <p className="text-[11px] text-slate-500 line-clamp-2 mb-3 min-h-[2rem]">{cls.topic}</p>
                  )}

                  {/* Date + time */}
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-3">
                    {classDate && (
                      <span className="flex items-center gap-1">
                        <FiCalendar size={10} className="text-blue-500" />
                        {classDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                      </span>
                    )}
                    {cls.startTime && (
                      <span className="flex items-center gap-1">
                        <FiClock size={10} className="text-amber-500" />
                        {cls.startTime}
                      </span>
                    )}
                  </div>

                  {/* Content badges */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-3 border-t border-slate-100">
                    {recs > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                        <FiVideo size={10} /> {recs > 1 ? `${recs} videos` : '1 video'}
                      </span>
                    )}
                    {mats > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        <FiFileText size={10} /> {mats > 1 ? `${mats} files` : '1 file'}
                      </span>
                    )}
                    {cls.meetingLink && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 text-[10px] font-bold">
                        meet
                      </span>
                    )}
                    {cls.venue && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                        <FiMapPin size={9} /> venue
                      </span>
                    )}
                    {recs === 0 && mats === 0 && !cls.meetingLink && !cls.venue && (
                      <span className="text-[10px] text-slate-400 italic">No content yet</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
