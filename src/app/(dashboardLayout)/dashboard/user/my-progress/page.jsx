'use client';

import React, { useState, useEffect } from 'react';
import {
  FiLoader, FiCheckCircle, FiClipboard, FiBook, FiFileText,
  FiAward, FiTrendingUp, FiCalendar, FiClock,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getHeaders = () => {
  const token = localStorage.getItem('token');
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
};

const FIELDS = [
  { key: 'attendance', label: 'Attendance', icon: FiCheckCircle, gradient: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50', text: 'text-emerald-600', desc: 'Classes attended out of total' },
  { key: 'assignment', label: 'Assignment', icon: FiClipboard, gradient: 'from-blue-500 to-indigo-500', bg: 'bg-blue-50', text: 'text-blue-600', desc: 'Assignments submitted' },
  { key: 'classPractice', label: 'Class Practice', icon: FiBook, gradient: 'from-violet-500 to-purple-500', bg: 'bg-violet-50', text: 'text-violet-600', desc: 'In-class practice tasks' },
  { key: 'task', label: 'Task', icon: FiFileText, gradient: 'from-amber-500 to-orange-500', bg: 'bg-amber-50', text: 'text-amber-600', desc: 'Tasks completed' },
  { key: 'finalExam', label: 'Final Exam', icon: FiAward, gradient: 'from-rose-500 to-pink-500', bg: 'bg-rose-50', text: 'text-rose-600', desc: 'Final examination score' },
];

export default function MyProgressPage() {
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState([]);
  const [progressData, setProgressData] = useState({});

  useEffect(() => { fetchProgress(); }, []);

  const fetchProgress = async () => {
    try {
      const headers = getHeaders();
      // Fetch student enrollments
      const enrollRes = await fetch(`${API}/enrollments/my-enrollments`, { headers });
      const enrollData = await enrollRes.json();
      const myEnrollments = enrollData.data || [];
      setEnrollments(myEnrollments);

      // Fetch attendance and exam data for each batch
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const progressMap = {};

      for (const enrollment of myEnrollments) {
        const batchId = typeof enrollment.batchId === 'object' ? enrollment.batchId?._id : enrollment.batchId;
        const batchName = enrollment.batchId?.name || enrollment.batchId?.courseName || enrollment.courseId?.title || 'Course';
        if (!batchId) continue;

        try {
          // Get attendance data
          const attRes = await fetch(`${API}/attendance/my-summary?batchId=${batchId}`, { headers });
          const attData = await attRes.json();

          progressMap[batchId] = {
            batchName,
            batchId,
            courseImage: enrollment.courseId?.image || '',
            status: enrollment.status,
            attendance: {
              present: attData.data?.present || 0,
              total: attData.data?.total || 0,
              pct: attData.data?.total > 0 ? Math.round((attData.data?.present / attData.data?.total) * 100) : 0,
            },
            assignment: {
              submitted: enrollment.assignmentsSubmitted || 0,
              total: enrollment.assignmentsTotal || 0,
              pct: enrollment.assignmentsTotal > 0 ? Math.round((enrollment.assignmentsSubmitted / enrollment.assignmentsTotal) * 100) : 0,
            },
            classPractice: { pct: 0, detail: '—' },
            task: { pct: 0, detail: '—' },
            finalExam: { pct: 0, detail: '—' },
          };
        } catch (e) {
          progressMap[batchId] = {
            batchName,
            batchId,
            courseImage: enrollment.courseId?.image || '',
            status: enrollment.status,
            attendance: { present: 0, total: 0, pct: 0 },
            assignment: { submitted: 0, total: 0, pct: 0 },
            classPractice: { pct: 0, detail: '—' },
            task: { pct: 0, detail: '—' },
            finalExam: { pct: 0, detail: '—' },
          };
        }
      }
      setProgressData(progressMap);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const getBarColor = (pct) => {
    if (pct >= 80) return 'bg-emerald-500';
    if (pct >= 60) return 'bg-blue-500';
    if (pct >= 40) return 'bg-amber-500';
    return 'bg-red-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <FiLoader className="animate-spin text-teal-500" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 outfit">My Progress</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track your learning journey across all enrolled courses</p>
      </div>

      {Object.keys(progressData).length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
          <FiTrendingUp className="mx-auto text-slate-300 mb-4" size={40} />
          <h3 className="text-lg font-bold text-slate-700 mb-1">No Progress Data</h3>
          <p className="text-sm text-slate-500">Enroll in a course to start tracking your progress.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.values(progressData).map((course) => {
            const allPcts = [course.attendance.pct, course.assignment.pct, course.classPractice.pct, course.task.pct, course.finalExam.pct];
            const activePcts = allPcts.filter(p => p > 0);
            const overallPct = activePcts.length > 0 ? Math.round(activePcts.reduce((a, b) => a + b, 0) / activePcts.length) : 0;

            return (
              <div key={course.batchId} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Course Header */}
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {course.courseImage ? (
                      <img src={course.courseImage} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white">
                        <FiBook size={18} />
                      </div>
                    )}
                    <div>
                      <h3 className="text-base font-bold text-slate-800">{course.batchName}</h3>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        course.status === 'active' ? 'bg-emerald-50 text-emerald-600' :
                        course.status === 'completed' ? 'bg-blue-50 text-blue-600' :
                        'bg-slate-100 text-slate-500'
                      }`}>{course.status || 'active'}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Overall Progress</p>
                    <p className={`text-2xl font-black ${overallPct >= 60 ? 'text-emerald-600' : overallPct > 0 ? 'text-amber-600' : 'text-slate-300'}`}>
                      {overallPct > 0 ? `${overallPct}%` : '—'}
                    </p>
                  </div>
                </div>

                {/* Progress Cards */}
                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {FIELDS.map((field) => {
                    const data = course[field.key];
                    const pct = data?.pct || 0;
                    const detail = field.key === 'attendance' ? `${data?.present || 0}/${data?.total || 0} classes` :
                      field.key === 'assignment' ? `${data?.submitted || 0}/${data?.total || 0} submitted` :
                      data?.detail || '—';

                    return (
                      <div key={field.key} className="bg-slate-50 rounded-xl p-4 border border-slate-100 hover:border-slate-200 transition group">
                        <div className="flex items-center gap-2 mb-3">
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${field.gradient} flex items-center justify-center text-white shadow-sm`}>
                            <field.icon size={14} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-700">{field.label}</p>
                            <p className="text-[10px] text-slate-400">{field.desc}</p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-slate-200 rounded-full h-2.5 mb-2">
                          <div className={`h-2.5 rounded-full transition-all duration-500 ${getBarColor(pct)}`}
                            style={{ width: `${Math.min(pct, 100)}%` }} />
                        </div>

                        <div className="flex items-center justify-between">
                          <span className={`text-lg font-black ${pct >= 60 ? 'text-slate-800' : pct > 0 ? 'text-amber-600' : 'text-slate-300'}`}>
                            {pct > 0 ? `${pct}%` : '—'}
                          </span>
                          <span className="text-[11px] text-slate-400">{detail}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
