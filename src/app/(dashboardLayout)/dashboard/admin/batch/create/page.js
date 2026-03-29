'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FiArrowLeft, FiSave, FiLoader, FiCalendar, FiBook, FiUsers, FiHash, FiInfo,
} from 'react-icons/fi';
import Link from 'next/link';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function CreateBatchPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    courseId: '',
    courseName: '',
    name: '',
    startDate: '',
    endDate: '',
    maxStudents: 50,
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCourses(data.data || []);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const handleCourseChange = (courseId) => {
    const course = courses.find(c => c._id === courseId);
    setForm({
      ...form,
      courseId,
      courseName: course?.title || '',
    });
  };

  const selectedCourse = courses.find(c => c._id === form.courseId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.courseId || !form.startDate || !form.endDate) {
      alert('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/batches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        alert('Batch created successfully!');
        router.push('/dashboard/admin/batch');
      } else {
        alert(data.message || 'Error creating batch');
      }
    } catch (err) {
      alert('Error creating batch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/batch" className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition">
          <FiArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create New Batch</h1>
          <p className="text-sm text-slate-500 mt-0.5">Set up a new batch for student enrollment</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form — Left */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          {/* Section 1: Course Selection */}
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <FiBook size={15} className="text-teal-500" />
                Course Selection
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">Choose the course for this batch</p>
            </div>
            <div className="p-6">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Course *</label>
              <div className="space-y-3">
                {courses.length === 0 ? (
                  <p className="text-sm text-slate-400 flex items-center gap-2"><FiLoader className="animate-spin" size={14} /> Loading courses...</p>
                ) : (
                  <div className="grid gap-2 max-h-[280px] overflow-y-auto pr-1 custom-scroll">
                    {courses.map(course => (
                      <button
                        key={course._id}
                        type="button"
                        onClick={() => handleCourseChange(course._id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-150 ${
                          form.courseId === course._id
                            ? 'border-teal-400 bg-teal-50/60 ring-2 ring-teal-400/20'
                            : 'border-slate-200/60 hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gradient-to-br from-teal-400 to-teal-600">
                          {course.image && <img src={course.image} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${form.courseId === course._id ? 'text-teal-700' : 'text-slate-700'}`}>
                            {course.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {course.type && (
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">{course.type}</span>
                            )}
                            {course.durationMonth && (
                              <span className="text-[10px] text-slate-400">{course.durationMonth} months</span>
                            )}
                          </div>
                        </div>
                        {form.courseId === course._id && (
                          <div className="w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center flex-shrink-0">
                            <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Batch Details */}
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <FiHash size={15} className="text-teal-500" />
                Batch Details
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">Configure batch name, dates and capacity</p>
            </div>
            <div className="p-6 space-y-5">
              {/* Batch Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Batch Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Web Development Batch 1 (auto-generated if empty)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none transition"
                />
                <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1"><FiInfo size={10} /> Leave empty to auto-generate from course name</p>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Start Date *
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    End Date *
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={form.endDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none transition"
                    />
                  </div>
                </div>
              </div>

              {/* Max Students */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Max Students</label>
                <input
                  type="number"
                  value={form.maxStudents}
                  onChange={(e) => setForm({ ...form, maxStudents: parseInt(e.target.value) || 50 })}
                  min={1}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none transition"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/admin/batch"
              className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || !form.courseId}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-teal-500 text-white text-sm font-bold hover:bg-teal-600 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm shadow-teal-500/20"
            >
              {loading ? <FiLoader className="animate-spin" size={15} /> : <FiSave size={15} />}
              {loading ? 'Creating...' : 'Create Batch'}
            </button>
          </div>
        </form>

        {/* Preview Card — Right */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden sticky top-24">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-700">Preview</h3>
            </div>
            <div className="p-5">
              {selectedCourse ? (
                <div className="space-y-4">
                  {/* Course Thumbnail */}
                  <div className="h-28 rounded-xl overflow-hidden bg-gradient-to-br from-teal-400 to-teal-600">
                    {selectedCourse.image && <img src={selectedCourse.image} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{selectedCourse.title}</p>
                    {selectedCourse.type && (
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-teal-50 text-teal-600 mt-1 inline-block">{selectedCourse.type}</span>
                    )}
                  </div>
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Batch Name</span>
                      <span className="font-semibold text-slate-700">{form.name || 'Auto-generated'}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Start</span>
                      <span className="font-semibold text-slate-700">{form.startDate || '—'}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">End</span>
                      <span className="font-semibold text-slate-700">{form.endDate || '—'}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Capacity</span>
                      <span className="font-semibold text-slate-700">{form.maxStudents} students</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                    <FiBook className="text-slate-300" size={20} />
                  </div>
                  <p className="text-sm text-slate-400 font-medium">Select a course</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">Preview will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scroll::-webkit-scrollbar { width: 4px; }
        .custom-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scroll::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}
