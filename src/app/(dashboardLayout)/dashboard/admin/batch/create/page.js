'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FiArrowLeft, FiSave, FiLoader, FiCalendar, FiBook, FiUsers, FiHash, FiInfo,
  FiClock, FiUser, FiCheck,
} from 'react-icons/fi';
import Link from 'next/link';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const hdrs = () => ({ Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

const WEEKDAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function CreateBatchPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [form, setForm] = useState({
    id: '',
    courseId: '',
    courseName: '',
    mentorId: '',
    name: '',
    startDate: '',
    endDate: '',
    classTime: '',
    classDays: [],
    maxStudents: 50,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [courseRes, mentorRes] = await Promise.all([
        fetch(`${API}/courses`, { headers: hdrs() }).then(r => r.json()),
        fetch(`${API}/mentors`, { headers: hdrs() }).then(r => r.json()),
      ]);
      setCourses(courseRes.data || []);
      setMentors(Array.isArray(mentorRes) ? mentorRes : (mentorRes.data || []));
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  const handleCourseChange = (courseId) => {
    const course = courses.find(c => c._id === courseId);
    setForm({ ...form, courseId, courseName: course?.title || '' });
  };

  const toggleDay = (day) => {
    setForm(prev => ({
      ...prev,
      classDays: prev.classDays.includes(day)
        ? prev.classDays.filter(d => d !== day)
        : [...prev.classDays, day],
    }));
  };

  const selectedCourse = courses.find(c => c._id === form.courseId);
  const selectedMentor = mentors.find(m => m._id === form.mentorId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.courseId || !form.startDate || !form.endDate) {
      alert('Please fill all required fields (Batch ID, Course, Start & End Date)');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/batches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...hdrs() },
        body: JSON.stringify({ ...form, id: form.id.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        alert('✅ Batch created successfully!');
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
    <div className="space-y-5 max-w-5xl">
      {/* ═══ Header ═══ */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin/batch" className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
          <FiArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 outfit">Create New Batch</h1>
          <p className="text-xs text-slate-400">Set up a new batch with mentor, schedule & capacity</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* ═══ Form — Left 2 cols ═══ */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5">

          {/* ── Section 1: Course ── */}
          <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white">
                <FiBook size={13} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-700">Course Selection</h2>
                <p className="text-[10px] text-slate-400">Choose the course for this batch</p>
              </div>
            </div>
            <div className="p-5">
              {courses.length === 0 ? (
                <p className="text-sm text-slate-400 flex items-center gap-2"><FiLoader className="animate-spin" size={14} /> Loading courses...</p>
              ) : (
                <div className="grid gap-2 max-h-[220px] overflow-y-auto pr-1 custom-scroll">
                  {courses.map(course => (
                    <button key={course._id} type="button" onClick={() => handleCourseChange(course._id)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all ${
                        form.courseId === course._id
                          ? 'border-teal-400 bg-teal-50/60 ring-2 ring-teal-400/20'
                          : 'border-slate-200/60 hover:border-slate-300 hover:bg-slate-50/50'
                      }`}>
                      <div className="w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-gradient-to-br from-teal-400 to-teal-600">
                        {course.image && <img src={course.image} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold truncate ${form.courseId === course._id ? 'text-teal-700' : 'text-slate-700'}`}>
                          {course.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {course.type && <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">{course.type}</span>}
                        </div>
                      </div>
                      {form.courseId === course._id && (
                        <div className="w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center flex-shrink-0">
                          <FiCheck size={10} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Section 2: Mentor ── */}
          <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white">
                <FiUser size={13} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-700">Assign Mentor</h2>
                <p className="text-[10px] text-slate-400">Select a mentor to lead this batch</p>
              </div>
            </div>
            <div className="p-5">
              {mentors.length === 0 ? (
                <p className="text-sm text-slate-400 flex items-center gap-2"><FiLoader className="animate-spin" size={14} /> Loading mentors...</p>
              ) : (
                <select value={form.mentorId} onChange={e => setForm({ ...form, mentorId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 outline-none transition bg-white">
                  <option value="">Select Mentor (optional)</option>
                  {mentors.map(m => (
                    <option key={m._id} value={m._id}>{m.name} — {m.designation || m.subject || ''}</option>
                  ))}
                </select>
              )}
              {selectedMentor && (
                <div className="flex items-center gap-3 mt-3 p-3 bg-violet-50/50 rounded-lg border border-violet-100/60">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-violet-400 to-purple-500 flex-shrink-0">
                    {selectedMentor.image ? (
                      <img src={selectedMentor.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm">
                        {selectedMentor.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-violet-700">{selectedMentor.name}</p>
                    <p className="text-[11px] text-violet-500">{selectedMentor.designation} • {selectedMentor.subject}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Section 3: Batch Details ── */}
          <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white">
                <FiHash size={13} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-700">Batch Details</h2>
                <p className="text-[10px] text-slate-400">Name, dates & capacity</p>
              </div>
            </div>
            <div className="p-5 space-y-4">
              {/* Batch ID */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Batch ID *</label>
                <input type="text" value={form.id} onChange={e => setForm({ ...form, id: e.target.value })} required
                  placeholder="e.g., WEB-01, PYT-02, BATCH-2025-A"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 outline-none transition font-mono uppercase" />
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1"><FiInfo size={9} /> Enter a unique batch ID manually. Must be unique across all batches.</p>
              </div>

              {/* Batch Name */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Batch Name</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Web Development Batch 1 (optional)"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 outline-none transition" />
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1"><FiInfo size={9} /> Optional display name (if empty, will use "CourseName - BatchID")</p>
              </div>

              {/* Dates + Max Students */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Start Date *</label>
                  <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 outline-none transition" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">End Date *</label>
                  <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 outline-none transition" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Max Students</label>
                  <input type="number" value={form.maxStudents} onChange={e => setForm({ ...form, maxStudents: parseInt(e.target.value) || 50 })} min={1}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 outline-none transition" />
                </div>
              </div>
            </div>
          </div>

          {/* ── Section 4: Schedule ── */}
          <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white">
                <FiClock size={13} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-700">Class Schedule</h2>
                <p className="text-[10px] text-slate-400">Set class time & which days classes will run</p>
              </div>
            </div>
            <div className="p-5 space-y-4">
              {/* Class Time */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Class Time</label>
                <input type="text" value={form.classTime} onChange={e => setForm({ ...form, classTime: e.target.value })}
                  placeholder="e.g., 09:00 PM - 11:00 PM"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition" />
              </div>

              {/* Class Days */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Class Days</label>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map(day => {
                    const isSelected = form.classDays.includes(day);
                    return (
                      <button key={day} type="button" onClick={() => toggleDay(day)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border ${
                          isSelected
                            ? 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/20'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-amber-300 hover:text-amber-600'
                        }`}>
                        {isSelected && <FiCheck size={11} className="inline mr-1" />}
                        {day.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
                {form.classDays.length > 0 && (
                  <p className="text-[10px] text-amber-600 mt-2 font-medium">
                    Selected: {form.classDays.join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin/batch"
              className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition">
              Cancel
            </Link>
            <button type="submit" disabled={loading || !form.courseId || !form.id.trim()}
              className="flex items-center gap-2 px-7 py-2.5 rounded-lg bg-teal-500 text-white text-sm font-bold hover:bg-teal-600 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm shadow-teal-500/20">
              {loading ? <FiLoader className="animate-spin" size={14} /> : <FiSave size={14} />}
              {loading ? 'Creating...' : 'Create Batch'}
            </button>
          </div>
        </form>

        {/* ═══ Preview — Right col ═══ */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden sticky top-24">
            <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-700">Preview</h3>
            </div>
            <div className="p-5">
              {selectedCourse ? (
                <div className="space-y-4">
                  {/* Course Thumbnail */}
                  <div className="h-24 rounded-lg overflow-hidden bg-gradient-to-br from-teal-400 to-teal-600">
                    {selectedCourse.image && <img src={selectedCourse.image} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{selectedCourse.title}</p>
                    {selectedCourse.type && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-teal-50 text-teal-600 mt-1 inline-block">{selectedCourse.type}</span>
                    )}
                  </div>

                  {/* Mentor Preview */}
                  {selectedMentor && (
                    <div className="flex items-center gap-2 p-2.5 bg-violet-50/50 rounded-lg border border-violet-100/60">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-violet-400 to-purple-500 flex-shrink-0">
                        {selectedMentor.image ? (
                          <img src={selectedMentor.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white font-bold text-xs">
                            {selectedMentor.name?.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-violet-700">{selectedMentor.name}</p>
                        <p className="text-[10px] text-violet-500">{selectedMentor.designation}</p>
                      </div>
                    </div>
                  )}

                  {/* Details */}
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Batch ID</span>
                      <span className="font-bold text-teal-600 font-mono">{form.id.trim() || '—'}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Batch Name</span>
                      <span className="font-semibold text-slate-700">{form.name || (form.courseName && form.id ? `${form.courseName} - ${form.id}` : '—')}</span>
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
                    {form.classTime && (
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Time</span>
                        <span className="font-semibold text-amber-600">{form.classTime}</span>
                      </div>
                    )}
                    {form.classDays.length > 0 && (
                      <div className="pt-2 border-t border-slate-100">
                        <span className="text-[10px] text-slate-400">Class Days</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {form.classDays.map(d => (
                            <span key={d} className="text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                              {d.slice(0, 3)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                    <FiBook className="text-slate-300" size={18} />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">Select a course</p>
                  <p className="text-[10px] text-slate-300 mt-0.5">Preview will appear here</p>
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
